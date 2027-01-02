import { useNavigate } from "react-router";

function ChatButton({ order }) {
  const navigate = useNavigate();
  return (
    <button
      className="btn btn-small"
      onClick={() => navigate(`/chat/${order.id}`, { state: { order } })}
    >
      💬 Chat
    </button>
  );
}

export default ChatButton;