import { describe, expect, it } from "vitest";
import {
  calculateDeliveryQuote,
  calculateHaversineMeters,
  OutOfRangeError,
} from "./pricing.js";

describe("calculateDeliveryQuote", () => {
  it("matches the worked example from the specification", () => {
    const result = calculateDeliveryQuote({
      cartValue: 12000,
      distanceMeters: 1100,
      orderTime: "22:30",
    });

    expect(result).toEqual({
      cartValue: 12000,
      distanceMeters: 1100,
      smallOrderSurcharge: 3000,
      deliveryFee: 3500,
      nightFee: 350,
      total: 18850,
    });
  });

  it("charges base delivery fee at exactly 500 m and adds one step at 501 m", () => {
    const at500 = calculateDeliveryQuote({
      cartValue: 20000,
      distanceMeters: 500,
      orderTime: "12:00",
    });
    expect(at500.deliveryFee).toBe(2000);

    const at501 = calculateDeliveryQuote({
      cartValue: 20000,
      distanceMeters: 501,
      orderTime: "12:00",
    });
    expect(at501.deliveryFee).toBe(2500);

    const at750 = calculateDeliveryQuote({
      cartValue: 20000,
      distanceMeters: 750,
      orderTime: "12:00",
    });
    expect(at750.deliveryFee).toBe(2500);
  });

  it("allows 3,000 m and rejects 3,001 m as out of delivery range", () => {
    const at3000 = calculateDeliveryQuote({
      cartValue: 20000,
      distanceMeters: 3000,
      orderTime: "12:00",
    });
    // 2500 m beyond 500 m = 10 steps => 2000 + 10 * 500 = 7000
    expect(at3000.deliveryFee).toBe(7000);

    expect(() =>
      calculateDeliveryQuote({
        cartValue: 20000,
        distanceMeters: 3001,
        orderTime: "12:00",
      })
    ).toThrowError(OutOfRangeError);

    expect(() =>
      calculateDeliveryQuote({
        cartValue: 20000,
        distanceMeters: 3001,
        orderTime: "12:00",
      })
    ).toThrow("Out of delivery range");
  });

  it("waives both delivery fee and night fee at the ₹500 (50,000 paise) threshold", () => {
    const justBelow = calculateDeliveryQuote({
      cartValue: 49999,
      distanceMeters: 1500,
      orderTime: "23:00",
    });
    expect(justBelow.deliveryFee).toBe(4000);
    expect(justBelow.nightFee).toBe(400);
    expect(justBelow.smallOrderSurcharge).toBe(0);

    const atThreshold = calculateDeliveryQuote({
      cartValue: 50000,
      distanceMeters: 1500,
      orderTime: "23:00",
    });
    expect(atThreshold.deliveryFee).toBe(0);
    expect(atThreshold.nightFee).toBe(0);
    expect(atThreshold.smallOrderSurcharge).toBe(0);
    expect(atThreshold.total).toBe(50000);
  });

  it("applies night fee inclusively from 22:00 to 05:59 and not at 21:59 or 06:00", () => {
    const at2159 = calculateDeliveryQuote({
      cartValue: 20000,
      distanceMeters: 500,
      orderTime: "21:59",
    });
    expect(at2159.nightFee).toBe(0);

    const at2200 = calculateDeliveryQuote({
      cartValue: 20000,
      distanceMeters: 500,
      orderTime: "22:00",
    });
    expect(at2200.nightFee).toBe(200);

    const at0559 = calculateDeliveryQuote({
      cartValue: 20000,
      distanceMeters: 500,
      orderTime: "05:59",
    });
    expect(at0559.nightFee).toBe(200);

    const at0600 = calculateDeliveryQuote({
      cartValue: 20000,
      distanceMeters: 500,
      orderTime: "06:00",
    });
    expect(at0600.nightFee).toBe(0);
  });

  it("applies small order surcharge only below ₹150 (15,000 paise)", () => {
    const below = calculateDeliveryQuote({
      cartValue: 14999,
      distanceMeters: 0,
      orderTime: "14:00",
    });
    expect(below.smallOrderSurcharge).toBe(1);

    const at150 = calculateDeliveryQuote({
      cartValue: 15000,
      distanceMeters: 0,
      orderTime: "14:00",
    });
    expect(at150.smallOrderSurcharge).toBe(0);
  });

  it("computes Haversine distance accurately in meters", () => {
    // Same point should be 0 m
    expect(calculateHaversineMeters(12.9716, 77.5946, 12.9716, 77.5946)).toBe(0);
    // North Canteen to Lake Cafe (~1185 m)
    const dist = calculateHaversineMeters(12.9716, 77.5946, 12.9801, 77.6012);
    expect(dist).toBeGreaterThan(1000);
    expect(dist).toBeLessThan(1500);
  });
});

