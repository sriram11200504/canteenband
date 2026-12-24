import cors from "cors";
import express from "express";
import { z } from "zod";
import { CANTEENS, QuoteStore } from "./data.js";
import {
  calculateDeliveryQuote,
  calculateHaversineMeters,
  OutOfRangeError,
} from "./pricing.js";

const quoteRequestSchema = z.object({
  canteenSlug: z.string().trim().min(1, "canteenSlug is required"),
  cartValue: z
    .number({ invalid_type_error: "cartValue must be a number" })
    .int("cartValue must be an integer in paise")
    .min(0, "cartValue must be non-negative"),
  userLat: z
    .number({ invalid_type_error: "userLat must be a number" })
    .finite("userLat must be a finite number")
    .min(-90, "userLat must be between -90 and 90")
    .max(90, "userLat must be between -90 and 90"),
  userLon: z
    .number({ invalid_type_error: "userLon must be a number" })
    .finite("userLon must be a finite number")
    .min(-180, "userLon must be between -180 and 180")
    .max(180, "userLon must be between -180 and 180"),
  orderTime: z
    .string()
    .regex(/^([01]\d|2[0-3]):[0-5]\d$/, "orderTime must be in 24-hour HH:MM format"),
});

export function createApp(store = new QuoteStore()) {
  const app = express();
  app.use(cors());
  app.use(express.json());

  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok" });
  });

  app.get("/api/canteens", (_req, res) => {
    res.json(CANTEENS);
  });

  app.post("/api/quotes", (req, res) => {
    const parsed = quoteRequestSchema.safeParse(req.body);
    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0];
      const field = firstIssue.path.join(".");
      const message = field ? `${field}: ${firstIssue.message}` : firstIssue.message;
      res.status(400).json({ error: message });
      return;
    }

    const { canteenSlug, cartValue, userLat, userLon, orderTime } = parsed.data;
    const canteen = CANTEENS.find((c) => c.slug === canteenSlug);
    if (!canteen) {
      res.status(404).json({ error: `Unknown canteen: ${canteenSlug}` });
      return;
    }

    const distanceMeters = calculateHaversineMeters(
      canteen.latitude,
      canteen.longitude,
      userLat,
      userLon
    );

    try {
      const breakdown = calculateDeliveryQuote({
        cartValue,
        distanceMeters,
        orderTime,
      });

      const saved = store.add({
        canteenSlug: canteen.slug,
        ...breakdown,
      });

      res.status(201).json(saved);
    } catch (err) {
      if (err instanceof OutOfRangeError) {
        res.status(400).json({ error: err.message });
        return;
      }
      throw err;
    }
  });

  app.get("/api/quotes", (req, res) => {
    const canteen =
      typeof req.query.canteen === "string" && req.query.canteen.trim() !== ""
        ? req.query.canteen.trim()
        : undefined;

    res.json(store.getRecent(canteen, 20));
  });

  return app;
}

