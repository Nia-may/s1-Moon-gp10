// Feature: Promotions · owner 2418784
// Allows vendors to create, activate, deactivate and delete promotion codes

import { useState, useEffect } from "react";
import {
  createPromo,
  subscribeToPromos,
  setPromoActive,
  deletePromo,
} from "./promoService.js";
import { usePromoData } from "./usePromoData.js";

function PromoManager({ shopId, ownerUid }) {
  const [promos, setPromos] = useState([]);
  const [code, setCode] = useState("");
  const [discountPercent, setDiscountPercent] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [fromCache, setFromCache] = useState(false);
  const { discountPresets, vendorGuidelines } = usePromoData();

  useEffect(() => {
    function handleOnline() {
      setIsOnline(true);
    }

    function handleOffline() {
      setIsOnline(false);
    }

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  useEffect(() => {
    return subscribeToPromos(
      shopId,
      setPromos,
      (err) => setError(err.message),
      setFromCache,
    );
  }, [shopId]);
  //Firestore reports a change in cache status, React state will update automatically.

  async function handleCreate(e) {
    e.preventDefault();
    setError("");
    setMessage("");

    if (!navigator.onLine) {
      setError("You must be online to create a promotion.");
      return;
    }

    if (promos.some((promo) => promo.code === code.trim().toUpperCase())) {
      setError("This promotion code already exists.");
      return;
    }

    setLoading(true);

    try {
      await createPromo(shopId, ownerUid, {
        code,
        discountPercent,
      });

      setCode("");
      setDiscountPercent("");
      setMessage("Promotion created successfully.");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleToggle(promo) {
    setError("");
    setMessage("");

    if (!navigator.onLine) {
      setError("You must be online to update a promotion.");
      return;
    }

    try {
      await setPromoActive(promo.id, !promo.active);
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDelete(promoId) {
    setError("");
    setMessage("");

    if (!navigator.onLine) {
      setError("You must be online to delete a promotion.");
      return;
    }

    if (!window.confirm("Delete this promotion?")) return;

    try {
      await deletePromo(promoId);
      setMessage("Promotion deleted successfully.");
    } catch (err) {
      setError(err.message);
    }
  }
//Even when the browser is online, Firestore may initially return cached data while waiting for the server response

  return (
    <section className="card promo-manager">
      <h3>Manage Promotions</h3>
      {!isOnline && (
        <p className="promo-offline" role="status">
          You are currently offline. Previously loaded promotions may not be
          updated. Connect to the internet to manage promotions.
        </p>
      )}

      <form className="form" onSubmit={handleCreate}>
        <div className="promo-form-grid">
          <div className="promo-field">
            <label htmlFor="vendorPromoCode">Promotion Code</label>

            <input
              id="vendorPromoCode"
              type="text"
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              placeholder="e.g. SAVE10"
              maxLength={20}
              required
            />
          </div>

          <div className="promo-field">
            <label htmlFor="vendorDiscount">Discount (%)</label>

            <input
              id="vendorDiscount"
              type="number"
              value={discountPercent}
              onChange={(e) => setDiscountPercent(e.target.value)}
              min="1"
              max="100"
              placeholder="10"
              required
            />

            {/* Discount presets from cached JSON */}
            {discountPresets.length > 0 && (
              <div className="discount-presets">
                <small>Quick select discount</small>

                <div className="preset-buttons">
                  {discountPresets.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      className={`preset-button ${
                        Number(discountPercent) === preset ? "selected" : ""
                      }`}
                      onClick={() => setDiscountPercent(String(preset))}
                    >
                      {preset}%
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Vendor guidelines from cached JSON */}
        {vendorGuidelines.length > 0 && (
          <details className="promo-guidelines">
            <summary>Promotion Guidelines</summary>{" "}
            {/*summary provide clickable heading*/}
            <ul>
              {vendorGuidelines.map((guideline) => (
                <li key={guideline}>{guideline}</li>
              ))}
            </ul>
          </details>
        )}

        <button type="submit" className="btn" disabled={loading || !isOnline}>
          {loading ? "Creating..." : "Create Promotion"}
        </button>
      </form>

      {error && (
        <p className="field-error" role="alert">
          {error}
        </p>
      )}

      {message && (
        <p className="promo-success" role="status">
          {message}
        </p>
      )}

      <div className="promo-list">
        <h4>Existing Promotions ({promos.length})</h4>

        {/* Indicate when promotions are retrieved from Firestore cache */}
        {fromCache && (
          <p className="promo-cache-note" role="status">
            Saved copy from your last visit.
          </p>
        )}

        {promos.length === 0 && (
          <p className="muted">No promotions available.</p>
        )}

        {promos.map((promo) => (
          <div key={promo.id} className="vendor-promo-item">
            <div className="vendor-promo-info">
              <strong>{promo.code}</strong>
              <span>{promo.discountPercent}% discount</span>
            </div>

            <span
              className={`promo-status ${promo.active ? "active" : "inactive"}`}
            >
              {promo.active ? "Active" : "Inactive"}
            </span>

            <div className="vendor-promo-actions">
              <button
                type="button"
                className="promo-toggle-btn"
                onClick={() => handleToggle(promo)}
                disabled={loading || !isOnline}
              >
                {promo.active ? "Deactivate" : "Activate"}
              </button>

              <button
                type="button"
                className="promo-delete-btn"
                onClick={() => handleDelete(promo.id)}
                disabled={loading || !isOnline}
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export default PromoManager;
