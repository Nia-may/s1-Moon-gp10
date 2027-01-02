import { useEffect, useRef, useState } from "react";
import { useParams, useLocation, Link } from "react-router";
import { doc, getDoc } from "firebase/firestore";
import { db } from "../../firebase.js";
import { useAuth } from "../../hooks/useAuth.js";
import {
  ensureChat,
  subscribeToMessages,
  subscribeToChat,
  sendMessage,
} from "./chatService.js";

function ChatPage() {
  const { orderId } = useParams();
  const location = useLocation();
  const { user, loading: authLoading } = useAuth();

  const [order, setOrder] = useState(location.state?.order ?? null);
  const [chat, setChat] = useState(null);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [error, setError] = useState(null);
  const [sending, setSending] = useState(false);
  const bottomRef = useRef(null);

  // Fallback: if we arrived without order state (refresh / direct link), fetch it.
  useEffect(() => {
    if (order || !orderId) return;
    let cancelled = false;
    getDoc(doc(db, "orders", orderId))
      .then((snap) => {
        if (!cancelled && snap.exists()) {
          setOrder({ id: snap.id, ...snap.data() });
        } else if (!cancelled) {
          setError("Order not found.");
        }
      })
      .catch((e) => !cancelled && setError(e.message));
    return () => {
      cancelled = true;
    };
  }, [order, orderId]);

  // Once we have the order, ensure the chat exists and subscribe.
  useEffect(() => {
    if (!order || !user) return;
    let stopChat, stopMessages;
    let cancelled = false;

    const isParticipant =
      user.uid === order.studentUid || user.uid === order.vendorOwnerUid;
    if (!isParticipant) {
      setError("You don't have access to this conversation.");
      return;
    }

    (async () => {
      try {
        await ensureChat(order);
        if (cancelled) return;
        stopChat = subscribeToChat(order.id, setChat, (e) => setError(e.message));
        stopMessages = subscribeToMessages(
          order.id,
          setMessages,
          (e) => setError(e.message)
        );
      } catch (e) {
        setError(e.message);
      }
    })();

    return () => {
      cancelled = true;
      stopChat?.();
      stopMessages?.();
    };
  }, [order, user]);

  // Auto-scroll to newest message.
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length]);

  async function handleSend(e) {
    e.preventDefault();
    if (!text.trim() || !order || !user || sending) return;
    setSending(true);
    try {
      await sendMessage(order, user.uid, text);
      setText("");
    } catch (err) {
      setError(err.message);
    } finally {
      setSending(false);
    }
  }

  function formatTime(ts) {
    if (!ts) return "";
    const d = ts.toDate ? ts.toDate() : new Date(ts);
    const now = new Date();
    const sameDay = d.toDateString() === now.toDateString();
    const time = d.toLocaleTimeString("en-MY", {
      hour: "2-digit",
      minute: "2-digit",
    });
    if (sameDay) return time;
    const date = d.toLocaleDateString("en-MY", {
      day: "2-digit",
      month: "short",
    });
    return `${date}, ${time}`;
  }

  if (authLoading) return <p>Loading...</p>;
  if (!user) return <p>Please log in to chat.</p>;
  if (error) return <p>Error: {error}</p>;
  if (!order) return <p>Loading chat...</p>;

  const isStudent = user.uid === order.studentUid;
  const otherName = isStudent ? order.vendorName : order.studentName;

  return (
    <div className="card chat-page">
      <div className="chat-header">
        <Link to={isStudent ? "/orders" : "/dashboard"} className="chat-back">
          ← Back
        </Link>
        <h2>Chat with {otherName || "the other party"}</h2>
      </div>
      <p className="muted chat-subtitle">
        Order #{order.id.slice(0, 6)} ·{" "}
        {order.items?.map((i) => `${i.qty}× ${i.name}`).join(", ")}
      </p>

      <ul className="chat-list">
        {messages.length === 0 && (
          <li className="muted">No messages yet. Say hi 👋</li>
        )}
        {messages.map((m) => {
          const mine = m.senderId === user.uid;
          return (
            <li
              key={m.id}
              className={`chat-row ${mine ? "chat-row--mine" : ""}`}
            >
              <div className="chat-bubble-wrap">
                <span className="chat-bubble">{m.text}</span>
                <span className="chat-time">{formatTime(m.createdAt)}</span>
              </div>
            </li>
          );
        })}
        <li ref={bottomRef} />
      </ul>

      <form onSubmit={handleSend} className="chat-form">
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Type a message..."
          disabled={sending}
        />
        <button className="btn" type="submit" disabled={sending || !text.trim()}>
          {sending ? "..." : "Send"}
        </button>
      </form>
    </div>
  );
}

export default ChatPage;