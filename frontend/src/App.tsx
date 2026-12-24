import { useCallback, useEffect, useState } from "react";
import { createQuote, fetchCanteens, fetchRecentQuotes } from "./api";
import { QuoteBreakdown } from "./components/QuoteBreakdown";
import { QuoteForm } from "./components/QuoteForm";
import { RecentQuotes } from "./components/RecentQuotes";
import type { Canteen, CreateQuotePayload, Quote } from "./types";

export function App() {
  const [canteens, setCanteens] = useState<Canteen[]>([]);
  const [loadingCanteens, setLoadingCanteens] = useState(true);
  const [canteensError, setCanteensError] = useState<string | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [latestQuote, setLatestQuote] = useState<Quote | null>(null);

  const [quotes, setQuotes] = useState<Quote[]>([]);
  const [loadingQuotes, setLoadingQuotes] = useState(true);
  const [quotesError, setQuotesError] = useState<string | null>(null);
  const [filterSlug, setFilterSlug] = useState("");

  useEffect(() => {
    let active = true;
    fetchCanteens()
      .then((data) => {
        if (active) setCanteens(data);
      })
      .catch((err: Error) => {
        if (active) setCanteensError(err.message);
      })
      .finally(() => {
        if (active) setLoadingCanteens(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const loadQuotes = useCallback(async (slug: string) => {
    setLoadingQuotes(true);
    setQuotesError(null);
    try {
      const data = await fetchRecentQuotes(slug || undefined);
      setQuotes(data);
    } catch (err) {
      setQuotesError(err instanceof Error ? err.message : "Failed to load quotes");
    } finally {
      setLoadingQuotes(false);
    }
  }, []);

  useEffect(() => {
    loadQuotes(filterSlug);
  }, [filterSlug, loadQuotes]);

  async function handleCreateQuote(payload: CreateQuotePayload) {
    setSubmitting(true);
    setSubmitError(null);
    try {
      const quote = await createQuote(payload);
      setLatestQuote(quote);
      await loadQuotes(filterSlug);
    } catch (err) {
      setLatestQuote(null);
      setSubmitError(err instanceof Error ? err.message : "Failed to calculate quote");
    } finally {
      setSubmitting(false);
    }
  }

  const latestCanteenName =
    canteens.find((c) => c.slug === latestQuote?.canteenSlug)?.name ??
    latestQuote?.canteenSlug ??
    "";

  return (
    <main className="container">
      <header className="page-header">
        <h1>Campus Canteen Delivery Quote</h1>
        <p className="muted">Check delivery fees before placing your order.</p>
      </header>

      {canteensError && (
        <p className="error-msg">Could not load canteens: {canteensError}</p>
      )}

      <QuoteForm
        canteens={canteens}
        loadingCanteens={loadingCanteens}
        submitting={submitting}
        onSubmit={handleCreateQuote}
      />

      {submitError && (
        <div className="card error-card" role="alert">
          {submitError}
        </div>
      )}

      {latestQuote && (
        <QuoteBreakdown quote={latestQuote} canteenName={latestCanteenName} />
      )}

      <RecentQuotes
        quotes={quotes}
        canteens={canteens}
        filterSlug={filterSlug}
        loading={loadingQuotes}
        error={quotesError}
        onFilterChange={setFilterSlug}
      />
    </main>
  );
}

export default App;
