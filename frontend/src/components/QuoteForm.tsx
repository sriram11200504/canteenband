import { useState, type FormEvent } from "react";
import type { Canteen, CreateQuotePayload } from "../types";

interface QuoteFormProps {
  canteens: Canteen[];
  loadingCanteens: boolean;
  submitting: boolean;
  onSubmit: (payload: CreateQuotePayload) => Promise<void>;
}

function getCurrentTimeHHMM(): string {
  const now = new Date();
  const hours = String(now.getHours()).padStart(2, "0");
  const minutes = String(now.getMinutes()).padStart(2, "0");
  return `${hours}:${minutes}`;
}

export function QuoteForm({
  canteens,
  loadingCanteens,
  submitting,
  onSubmit,
}: QuoteFormProps) {
  const [canteenSlug, setCanteenSlug] = useState("");
  const [cartRupees, setCartRupees] = useState("");
  const [lat, setLat] = useState("");
  const [lon, setLon] = useState("");
  const [orderTime, setOrderTime] = useState(getCurrentTimeHHMM);
  const [locating, setLocating] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);

  const selectedCanteen = canteenSlug || (canteens[0]?.slug ?? "");

  function handleUseMyLocation() {
    if (!navigator.geolocation) {
      setValidationError("Geolocation is not supported by your browser.");
      return;
    }

    setValidationError(null);
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLat(pos.coords.latitude.toFixed(5));
        setLon(pos.coords.longitude.toFixed(5));
        setLocating(false);
      },
      (err) => {
        setValidationError(`Could not get location: ${err.message}`);
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setValidationError(null);

    if (!selectedCanteen) {
      setValidationError("Please select a canteen.");
      return;
    }

    const trimmedCart = cartRupees.trim();
    if (!trimmedCart || !/^\d+(\.\d{1,2})?$/.test(trimmedCart)) {
      setValidationError(
        "Enter a valid cart value in rupees (e.g. 120 or 120.50)."
      );
      return;
    }
    const cartValue = Math.round(Number(trimmedCart) * 100);

    const parsedLat = Number(lat);
    if (lat.trim() === "" || Number.isNaN(parsedLat) || parsedLat < -90 || parsedLat > 90) {
      setValidationError("Latitude must be a number between -90 and 90.");
      return;
    }

    const parsedLon = Number(lon);
    if (lon.trim() === "" || Number.isNaN(parsedLon) || parsedLon < -180 || parsedLon > 180) {
      setValidationError("Longitude must be a number between -180 and 180.");
      return;
    }

    if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(orderTime)) {
      setValidationError("Order time must be in 24-hour HH:MM format.");
      return;
    }

    await onSubmit({
      canteenSlug: selectedCanteen,
      cartValue,
      userLat: parsedLat,
      userLon: parsedLon,
      orderTime,
    });
  }

  return (
    <form className="card form-card" onSubmit={handleSubmit} noValidate>
      <h2>Get Delivery Quote</h2>

      <div className="field">
        <label htmlFor="canteen">Canteen</label>
        <select
          id="canteen"
          value={selectedCanteen}
          onChange={(e) => setCanteenSlug(e.target.value)}
          disabled={loadingCanteens || canteens.length === 0}
        >
          {canteens.length === 0 ? (
            <option value="">Loading canteens...</option>
          ) : (
            canteens.map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.name}
              </option>
            ))
          )}
        </select>
      </div>

      <div className="field">
        <label htmlFor="cartValue">Cart Value (₹)</label>
        <input
          id="cartValue"
          type="text"
          inputMode="decimal"
          placeholder="e.g. 120 or 120.50"
          value={cartRupees}
          onChange={(e) => setCartRupees(e.target.value)}
        />
      </div>

      <div className="row-fields">
        <div className="field">
          <label htmlFor="latitude">Latitude</label>
          <input
            id="latitude"
            type="text"
            inputMode="decimal"
            placeholder="e.g. 12.97160"
            value={lat}
            onChange={(e) => setLat(e.target.value)}
          />
        </div>

        <div className="field">
          <label htmlFor="longitude">Longitude</label>
          <input
            id="longitude"
            type="text"
            inputMode="decimal"
            placeholder="e.g. 77.59460"
            value={lon}
            onChange={(e) => setLon(e.target.value)}
          />
        </div>
      </div>

      <div className="actions-row">
        <button
          type="button"
          className="secondary-btn"
          onClick={handleUseMyLocation}
          disabled={locating}
        >
          {locating ? "Locating..." : "Use my location"}
        </button>
      </div>

      <div className="field">
        <label htmlFor="orderTime">Order Time (24h)</label>
        <input
          id="orderTime"
          type="time"
          value={orderTime}
          onChange={(e) => setOrderTime(e.target.value)}
        />
      </div>

      {validationError && <p className="error-msg">{validationError}</p>}

      <button
        type="submit"
        className="primary-btn"
        disabled={submitting || loadingCanteens}
      >
        {submitting ? "Calculating..." : "Calculate Quote"}
      </button>
    </form>
  );
}
