import type { Canteen, CreateQuotePayload, Quote } from "./types";

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? "";

async function handleJson<T>(res: Response): Promise<T> {
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    const message =
      data && typeof data.error === "string"
        ? data.error
        : `Request failed with status ${res.status}`;
    throw new Error(message);
  }
  return data as T;
}

export async function fetchCanteens(): Promise<Canteen[]> {
  const res = await fetch(`${API_BASE}/api/canteens`);
  return handleJson<Canteen[]>(res);
}

export async function createQuote(payload: CreateQuotePayload): Promise<Quote> {
  const res = await fetch(`${API_BASE}/api/quotes`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return handleJson<Quote>(res);
}

export async function fetchRecentQuotes(canteenSlug?: string): Promise<Quote[]> {
  const query = canteenSlug ? `?canteen=${encodeURIComponent(canteenSlug)}` : "";
  const res = await fetch(`${API_BASE}/api/quotes${query}`);
  return handleJson<Quote[]>(res);
}

export function formatRupees(paise: number): string {
  return `₹${(paise / 100).toFixed(2)}`;
}
