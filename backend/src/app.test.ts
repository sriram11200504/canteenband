import request from "supertest";
import { beforeEach, describe, expect, it } from "vitest";
import { createApp } from "./app.js";
import { QuoteStore } from "./data.js";

describe("Campus Canteen Delivery Quote API", () => {
  let store: QuoteStore;
  let app: ReturnType<typeof createApp>;

  beforeEach(() => {
    store = new QuoteStore();
    app = createApp(store);
  });

  it("GET /api/canteens returns the 3 seeded canteens", async () => {
    const res = await request(app).get("/api/canteens");
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(3);
    expect(res.body.map((c: { slug: string }) => c.slug)).toEqual([
      "north-canteen",
      "lake-cafe",
      "night-owl",
    ]);
  });

  it("POST /api/quotes calculates, saves, and returns 201", async () => {
    const res = await request(app).post("/api/quotes").send({
      canteenSlug: "north-canteen",
      cartValue: 12000,
      userLat: 12.9716,
      userLon: 77.5946,
      orderTime: "22:30",
    });

    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({
      id: "q_1",
      canteenSlug: "north-canteen",
      cartValue: 12000,
      distanceMeters: 0,
      smallOrderSurcharge: 3000,
      deliveryFee: 2000,
      nightFee: 200,
      total: 17200,
    });
  });

  it("returns 400 for invalid inputs and 404 for unknown canteen", async () => {
    const badCart = await request(app).post("/api/quotes").send({
      canteenSlug: "north-canteen",
      cartValue: 120.5,
      userLat: 12.9716,
      userLon: 77.5946,
      orderTime: "12:00",
    });
    expect(badCart.status).toBe(400);
    expect(badCart.body.error).toBeDefined();

    const badTime = await request(app).post("/api/quotes").send({
      canteenSlug: "north-canteen",
      cartValue: 12000,
      userLat: 12.9716,
      userLon: 77.5946,
      orderTime: "25:00",
    });
    expect(badTime.status).toBe(400);

    const unknownCanteen = await request(app).post("/api/quotes").send({
      canteenSlug: "unknown-canteen",
      cartValue: 12000,
      userLat: 12.9716,
      userLon: 77.5946,
      orderTime: "12:00",
    });
    expect(unknownCanteen.status).toBe(404);
  });

  it("returns 400 Out of delivery range when user is > 3000 m away", async () => {
    const res = await request(app).post("/api/quotes").send({
      canteenSlug: "north-canteen",
      cartValue: 20000,
      userLat: 13.05,
      userLon: 77.65,
      orderTime: "12:00",
    });

    expect(res.status).toBe(400);
    expect(res.body.error).toBe("Out of delivery range");
  });

  it("GET /api/quotes returns newest first, max 20, and supports canteen filter", async () => {
    for (let i = 0; i < 22; i++) {
      await request(app)
        .post("/api/quotes")
        .send({
          canteenSlug: i % 2 === 0 ? "north-canteen" : "lake-cafe",
          cartValue: 20000,
          userLat: i % 2 === 0 ? 12.9716 : 12.9801,
          userLon: i % 2 === 0 ? 77.5946 : 77.6012,
          orderTime: "12:00",
        });
    }

    const allRes = await request(app).get("/api/quotes");
    expect(allRes.status).toBe(200);
    expect(allRes.body).toHaveLength(20);
    expect(allRes.body[0].id).toBe("q_22");
    expect(allRes.body[19].id).toBe("q_3");

    const filteredRes = await request(app).get("/api/quotes?canteen=lake-cafe");
    expect(filteredRes.status).toBe(200);
    expect(filteredRes.body.every((q: { canteenSlug: string }) => q.canteenSlug === "lake-cafe")).toBe(true);
    expect(filteredRes.body[0].id).toBe("q_22");
  });
});

