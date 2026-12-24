import type { PricingBreakdown, PricingInput } from "./types.js";

const EARTH_RADIUS_METERS = 6_371_000;
const MAX_DELIVERY_DISTANCE_METERS = 3_000;
const SMALL_ORDER_THRESHOLD_PAISE = 15_000;
const FREE_DELIVERY_THRESHOLD_PAISE = 50_000;
const BASE_DELIVERY_DISTANCE_METERS = 500;
const BASE_DELIVERY_FEE_PAISE = 2_000;
const STEP_DISTANCE_METERS = 250;
const STEP_FEE_PAISE = 500;

export class OutOfRangeError extends Error {
  constructor(message = "Out of delivery range") {
    super(message);
    this.name = "OutOfRangeError";
  }
}

/**
 * Calculates the straight-line distance in meters between two coordinates
 * using the Haversine formula, rounded to the nearest meter.
 */
export function calculateHaversineMeters(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const toRadians = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRadians(lat2 - lat1);
  const dLon = toRadians(lon2 - lon1);

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRadians(lat1)) *
      Math.cos(toRadians(lat2)) *
      Math.sin(dLon / 2) ** 2;

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(EARTH_RADIUS_METERS * c);
}

/**
 * Checks whether a 24-hour "HH:MM" time string falls in the night window
 * (22:00 through 05:59 inclusive).
 */
export function isNightOrderTime(orderTime: string): boolean {
  const [hoursStr, minutesStr] = orderTime.split(":");
  const hours = Number(hoursStr);
  const minutes = Number(minutesStr);
  const totalMinutes = hours * 60 + minutes;
  return totalMinutes >= 22 * 60 || totalMinutes < 6 * 60;
}

/**
 * Pure pricing function that computes delivery quote breakdown in paise.
 * Throws OutOfRangeError if distance exceeds 3,000 meters.
 */
export function calculateDeliveryQuote(input: PricingInput): PricingBreakdown {
  const { cartValue, distanceMeters, orderTime } = input;

  if (distanceMeters > MAX_DELIVERY_DISTANCE_METERS) {
    throw new OutOfRangeError("Out of delivery range");
  }

  const smallOrderSurcharge =
    cartValue < SMALL_ORDER_THRESHOLD_PAISE
      ? SMALL_ORDER_THRESHOLD_PAISE - cartValue
      : 0;

  let deliveryFee = 0;
  let nightFee = 0;

  if (cartValue < FREE_DELIVERY_THRESHOLD_PAISE) {
    const extraMeters = Math.max(0, distanceMeters - BASE_DELIVERY_DISTANCE_METERS);
    const extraSteps = Math.ceil(extraMeters / STEP_DISTANCE_METERS);
    deliveryFee = BASE_DELIVERY_FEE_PAISE + extraSteps * STEP_FEE_PAISE;

    if (isNightOrderTime(orderTime)) {
      nightFee = Math.ceil(deliveryFee / 10);
    }
  }

  const total = cartValue + smallOrderSurcharge + deliveryFee + nightFee;

  return {
    cartValue,
    distanceMeters,
    smallOrderSurcharge,
    deliveryFee,
    nightFee,
    total,
  };
}

