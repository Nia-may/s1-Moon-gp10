import { Link } from "react-router";
import { useMyOrders } from "../hooks/useMyOrders.js";
import OrderActions from "../components/OrdersActions.jsx";
import OrderStatus from "../components/OrderStatus.jsx";
import ReviewForm from "../features/rateReview/ReviewForm.jsx";
import OkuSet from "../features/oku/OkuSet.jsx";
import { useOkuSet } from "../features/oku/useOkuSet.js";
import ReorderButton from "../features/oku/ReorderBtn.jsx";
import ChatButton from "../features/chat/ChatButton.jsx";

function OrdersPage() {
  const { enabled: okuEnabled } = useOkuSet();
  const { orders, loading, error } = useMyOrders();
  //receive this three values from useMy orders()

  if (loading) return <p>Loading orders...</p>;
  if (error) return <p>Error: {error}</p>;

  const activeOrders = orders.filter((order) => order.status !== "Cancelled");
  //want to filter that only order that not cancel shown to the order page

  if (activeOrders.length === 0) {
    return (
      <>
        <h2>My orders</h2>
        <p>No orders yet.</p>
        <Link to="/">Browse vendors</Link>
      </>
    );
  }

  return (
    <>
      <h2>My orders</h2>
      <OkuSet />

      <ul className="order-list">
        {activeOrders.map((order) => (
          <li key={order.id} className="card">
            <p className="cart-name">
              {order.vendorName} · pickup {order.pickupTime}
            </p>
            <p className="muted">
              {(order.items || []).map((i) => `${i.qty}× ${i.name}`).join(",")}
            </p>
            <p className="muted">
              Placed{" "}
              {order.createdAt
                ? order.createdAt.toDate().toLocaleString("en-MY")
                : "just now"}
            </p>
            <p className="price">RM {order.total.toFixed(2)}</p>
            <OrderStatus status={order.status} />
            <ChatButton order={order} />
            {order.status === "Received" && <OrderActions order={order} />}

            {/* SHOW REVIEW FORM ONLY WHEN COLLECTED */}
            {order.status === "Collected" && (
              <div
                style={{
                  marginTop: "1rem",
                  borderTop: "1px solid #ccc",
                  paddingTop: "1rem",
                }}
              >
                <h4>Order collected! Leave a review for {order.vendorName}</h4>
                
                {(order.items || []).map((item) => (
                  <ReviewForm
                    key={item.itemId}
                    vendorId={order.vendorId}
                    itemId={item.itemId}
                    itemName={item.name}
                  />
                ))}

                <ReorderButton order={order} />
              </div>
            )}
          </li>
        ))}
      </ul>
    </>
  );
}

export default OrdersPage;
