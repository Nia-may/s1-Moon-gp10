import { useMemo } from "react";
import { useSubscription } from "../../hooks/useSubscription.js";
import { subscribeToVendorOrders } from "../../services/orders.js";
import {
  calculateBestSellers,
  calculateBusyHours,
  calculateSummary,
} from "./insightsUtils.js";
import "./vendorInsights.css";

function VendorInsights({ ownerUid }) {
  const {
    data: orders,
    loading,
    error,
  } = useSubscription(subscribeToVendorOrders, [ownerUid], []);

  const summary = useMemo(() => calculateSummary(orders), [orders]);
  const bestSellers = useMemo(() => calculateBestSellers(orders, 5), [orders]);
  const busyHours = useMemo(() => calculateBusyHours(orders), [orders]);

  const peakHour = useMemo(() => {
    const sorted = [...busyHours].sort((a, b) => b.count - a.count);
    return sorted[0]?.count > 0 ? sorted[0] : null;
  }, [busyHours]);

  const maxHourCount = useMemo(
    () => Math.max(1, ...busyHours.map((h) => h.count)),
    [busyHours],
  );

  const maxSellerQty = useMemo(
    () => Math.max(1, ...bestSellers.map((item) => item.qty)),
    [bestSellers],
  );

  if (!ownerUid) return null;
  if (loading)
    return (
      <div className="card">
        <p className="muted">Loading insights...</p>
      </div>
    );
  if (error)
    return (
      <div className="card">
        <p className="error">Could not load insights.</p>
      </div>
    );

  return (
    <div className="card insights-card">
      <h3>Shop Insights</h3>

      {/* Summary for KPIs */}
      <div className="insights-summary">
        <div className="insights-stat">
          <span className="insights-stat-label">Total Orders</span>
          <strong className="insights-stat-value">{summary.totalOrders}</strong>
        </div>
        <div className="insights-stat">
          <span className="insights-stat-label">Items Sold</span>
          <strong className="insights-stat-value">
            {summary.totalItemsSold}
          </strong>
        </div>
        <div className="insights-stat">
          <span className="insights-stat-label">Revenue</span>
          <strong className="insights-stat-value">
            RM {summary.totalRevenue.toFixed(2)}
          </strong>
        </div>
        <div className="insights-stat">
          <span className="insights-stat-label">Peak Hour</span>
          <strong className="insights-stat-value">
            {peakHour ? `${peakHour.label} (${peakHour.count})` : "—"}
          </strong>
        </div>
      </div>

      {/* Best Sellers */}
      <div className="insights-section">
        <h4>Best Sellers</h4>
        {bestSellers.length === 0 ? (
          <p className="muted">No orders yet.</p>
        ) : (
          <ul className="insights-bars">
            {bestSellers.map((item) => (
              <li key={item.key} className="insights-bar-row">
                <div className="insights-bar-meta">
                  <span>{item.name}</span>
                  <span className="muted">
                    {item.qty} sold · RM {item.revenue.toFixed(2)}
                  </span>
                </div>
                <div className="insights-bar-track">
                  <div
                    className="insights-bar-fill"
                    style={{ width: `${(item.qty / maxSellerQty) * 100}%` }}
                  />
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Busy Hours */}
      <div className="insights-section">
        <h4>Busy Hours</h4>
        {!peakHour ? (
          <p className="muted">Not enough order timestamps yet.</p>
        ) : (
          <div className="insights-hours-grid" aria-label="Orders by hour">
            {busyHours
              .filter((h) => h.count > 0 || (h.hour >= 8 && h.hour <= 22))
              .map((h) => (
                <div
                  key={h.hour}
                  className="insights-hour-col"
                  title={`${h.label}: ${h.count} order(s)`}
                >
                  <div className="insights-hour-bar-wrap">
                    <div
                      className={`insights-hour-bar ${
                        peakHour.hour === h.hour ? "is-peak" : ""
                      }`}
                      style={{ height: `${(h.count / maxHourCount) * 100}%` }}
                    />
                  </div>
                  <span className="insights-hour-label">
                    {h.hour % 2 === 0 ? h.label.replace(" ", "") : ""}
                  </span>
                </div>
              ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default VendorInsights;
