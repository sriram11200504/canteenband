import type { Canteen, Quote } from "./types.js";

export const CANTEENS: Canteen[] = [
  {
    slug: "north-canteen",
    name: "North Canteen",
    latitude: 12.9716,
    longitude: 77.5946,
  },
  {
    slug: "lake-cafe",
    name: "Lake Cafe",
    latitude: 12.9801,
    longitude: 77.6012,
  },
  {
    slug: "night-owl",
    name: "Night Owl Kitchen",
    latitude: 12.9655,
    longitude: 77.588,
  },
];

export class QuoteStore {
  private quotes: Quote[] = [];
  private counter = 0;

  add(quoteData: Omit<Quote, "id">): Quote {
    this.counter += 1;
    const quote: Quote = {
      id: `q_${this.counter}`,
      ...quoteData,
    };
    this.quotes.push(quote);
    return quote;
  }

  getRecent(canteenSlug?: string, limit = 20): Quote[] {
    const filtered = canteenSlug
      ? this.quotes.filter((q) => q.canteenSlug === canteenSlug)
      : this.quotes;
    return filtered.slice(-limit).reverse();
  }

  clear(): void {
    this.quotes = [];
    this.counter = 0;
  }
}

