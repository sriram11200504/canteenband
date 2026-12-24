import { formatRupees } from "../api";
import type { Quote } from "../types";

interface QuoteBreakdownProps {
  quote: Quote;
  canteenName: string;
}

export function QuoteBreakdown({ quote, canteenName }: QuoteBreakdownProps) {
  return (
    <section className="card breakdown-card" aria-live="polite">
      <h2>Price Breakdown</h2>
      <p className="muted">
        {canteenName} • {quote.distanceMeters} m away
      </p>

      <dl className="breakdown-list">
        <div className="breakdown-row">
          <dt>Cart Value</dt>
          <dd>{formatRupees(quote.cartValue)}</dd>
        </div>
        <div className="breakdown-row">
          <dt>Small Order Surcharge</dt>
          <dd>{formatRupees(quote.smallOrderSurcharge)}</dd>
        </div>
        <div className="breakdown-row">
          <dt>Delivery Fee</dt>
          <dd>{formatRupees(quote.deliveryFee)}</dd>
        </div>
        <div className="breakdown-row">
          <dt>Night Fee</dt>
          <dd>{formatRupees(quote.nightFee)}</dd>
        </div>
        <div className="breakdown-row total-row">
          <dt>Total</dt>
          <dd>{formatRupees(quote.total)}</dd>
        </div>
      </dl>
    </section>
  );
}
