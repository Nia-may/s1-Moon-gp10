// Feature: Promotions · owner 2418784
// Allows students to apply and remove promotion codes during checkout
import { useState, useEffect } from "react";
import { findPromo } from "./promoService.js";
import { usePromoData } from "./usePromoData.js";

// Student promotion code input
function PromoInput({ cart, promos, setPromos }) {
  const [shopId, setShopId] = useState("");
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const { studentGuidelines } = usePromoData();

  useEffect(() => {
    function handleOnline() {
      setIsOnline(true);
      setError("");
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

  const shops = [
    ...new Map(
      cart.map(({ item }) => [
        item.vendorId,
        {
          id: item.vendorId,
          name: item.vendorName,
        },
      ]),
    ).values(),
  ];

  async function handleApply() {
    setError("");

    if (!shopId || !code.trim()) {
      setError("Select a shop and enter a promotion code.");
      return;
    }

    if (!navigator.onLine) {
      setError("You must be online to validate a promotion.");
      return;
    }

    setLoading(true);

    try {
      const promo = await findPromo(shopId, code);

      if (!promo) {
        setError("Invalid or inactive promotion code.");
        return;
      }

      setPromos((prev) => ({
        ...prev,
        [shopId]: promo,
      }));

      setCode("");
    } catch (err) {
      setError(`Could not validate promotion: ${err.message}`);
    } finally {
      setLoading(false);
    }
  }

  function handleRemove(id) {
    setPromos((prev) => {
      const updated = { ...prev };
      delete updated[id];
      return updated;
    });

    setError("");
  }

  return (
    <section className="form">
      <h3>Promotion Codes</h3>

      {/* Student guidelines from cached JSON */}
      {studentGuidelines.length > 0 && ( 
        <details className="promo-guidelines"> {/*	details creates a collapsible content section.*/}
          <summary>Promotion Guidelines</summary> {/*summary provide clickable heading*/}
          {/*. length > 0: Hides the section if the JSON data is unavailable. */}

          <ul> {/*	. map() displays guidelines retrieved from JSON. */}
            {studentGuidelines.map((guideline) => ( 
              <li key={guideline}>{guideline}</li>
            ))}
          </ul>
        </details>
      )}

      <label htmlFor="promoShop">Select shop</label>

      <select
        id="promoShop"
        value={shopId}
        onChange={(e) => setShopId(e.target.value)}
      >
        <option value="">Select a shop</option>

        {shops.map((shop) => (
          <option key={shop.id} value={shop.id}>
            {shop.name}
          </option>
        ))}
      </select>

      <label htmlFor="promoCode">Promotion code</label>

      {!isOnline && (
        <p className="promo-offline" role="status">
          You are currently offline. Connect to the internet to apply a
          promotion.
        </p>
      )}

      <div className="promo-input-row">
        <input
          id="promoCode"
          value={code}
          placeholder="e.g. SAVE10"
          onChange={(e) => setCode(e.target.value.toUpperCase())}
        />

        <button
          type="button"
          className="promo-apply-btn"
          onClick={handleApply}
          disabled={loading || !isOnline}
        >
          {loading ? "Checking..." : "Apply"}
        </button>
      </div>

      {error && (
        <p className="field-error" role="alert">
          {error}
        </p>
      )}

      {shops.map((shop) => {
        const promo = promos[shop.id];

        if (!promo) return null;

        return (
          <div className="applied-promo" key={shop.id}>
            <div>
              <strong>{promo.code}</strong>
              <p>
                {shop.name} · {promo.discountPercent}% off
              </p>
            </div>

            <button
              type="button"
              className="promo-remove-btn"
              onClick={() => handleRemove(shop.id)}
              aria-label={`Remove ${promo.code}`}
            >
              ×
            </button>
          </div>
        );
      })}
    </section>
  );
}

export default PromoInput;
