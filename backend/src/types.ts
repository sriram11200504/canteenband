export interface Canteen {
  slug: string;
  name: string;
  latitude: number;
  longitude: number;
}

export interface Quote {
  id: string;
  canteenSlug: string;
  cartValue: number;
  distanceMeters: number;
  smallOrderSurcharge: number;
  deliveryFee: number;
  nightFee: number;
  total: number;
}

export interface PricingInput {
  cartValue: number;
  distanceMeters: number;
  orderTime: string;
}

export interface PricingBreakdown {
  cartValue: number;
  distanceMeters: number;
  smallOrderSurcharge: number;
  deliveryFee: number;
  nightFee: number;
  total: number;
}

