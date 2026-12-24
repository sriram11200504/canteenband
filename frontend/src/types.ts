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

export interface CreateQuotePayload {
  canteenSlug: string;
  cartValue: number;
  userLat: number;
  userLon: number;
  orderTime: string;
}
