import { formatRupees } from "../api";
import type { Canteen, Quote } from "../types";

interface RecentQuotesProps {
  quotes: Quote[];
  canteens: Canteen[];
  filterSlug: string;
  loading: boolean;
  error: string | null;
  onFilterChange: (slug: string) => void;
}

export function RecentQuotes({
  quotes,
  canteens,
  filterSlug,
  loading,
  error,
  onFilterChange,
}: RecentQuotesProps) {
  const canteenNameBySlug = new Map(canteens.map((c) => [c.slug, c.name]));

  return (
    <section className="card">
      <div className="list-header">
        <h2>Recent Quotes</h2>
        <select
          aria-label="Filter recent quotes by canteen"
          value={filterSlug}
          onChange={(e) => onFilterChange(e.target.value)}
        >
          <option value="">All canteens</option>
          {canteens.map((c) => (
            <option key={c.slug} value={c.slug}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      {loading && <p className="muted">Loading recent quotes...</p>}
      {error && <p className="error-msg">{error}</p>}

      {!loading && !error && quotes.length === 0 && (
        <p className="muted">No quotes yet. Submit the form above to get started.</p>
      )}

      {!loading && !error && quotes.length > 0 && (
        <ul className="quotes-list">
          {quotes.map((q) => (
            <li key={q.id} className="quote-item">
              <div className="quote-item-top">
                <strong>{canteenNameBySlug.get(q.canteenSlug) ?? q.canteenSlug}</strong>
                <strong>{formatRupees(q.total)}</strong>
              </div>
              <div className="quote-item-meta">
                <span>Cart: {formatRupees(q.cartValue)}</span>
                <span>Dist: {q.distanceMeters} m</span>
                <span>
                  Fees: {formatRupees(q.smallOrderSurcharge + q.deliveryFee + q.nightFee)}
                </span>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
