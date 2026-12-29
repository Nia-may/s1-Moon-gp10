import {
  collection,
  doc,
  onSnapshot,
  query,
  orderBy,
  addDoc,
  setDoc,
  updateDoc,
  serverTimestamp,
  getDoc,
} from "firebase/firestore";
import { db } from "../../firebase.js";

export function chatIdFor(orderId) {
  return `chat_${orderId}`;
}

export async function ensureChat(order) {
  if (!order?.id) throw new Error("ensureChat: order.id is required");
  if (!order.studentUid || !order.vendorOwnerUid) {
    throw new Error("This order cannot be chatted about (missing participant).");
  }

  const ref = doc(db, "chats", chatIdFor(order.id));
  const snap = await getDoc(ref);

  if (!snap.exists()) {
    await setDoc(ref, {
      orderId: order.id,
      participants: [order.studentUid, order.vendorOwnerUid],
      studentUid: order.studentUid,
      vendorOwnerUid: order.vendorOwnerUid,
      studentName: order.studentName ?? "",
      vendorName: order.vendorName ?? "",
      lastMessage: "",
      lastMessageAt: serverTimestamp(),
      createdAt: serverTimestamp(),
    });
  }
  return ref;
}

export function subscribeToMessages(orderId, onData, onError) {
  const q = query(
    collection(db, "chats", chatIdFor(orderId), "messages"),
    orderBy("createdAt", "asc")
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const msgs = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
      onData(msgs);
    },
    onError
  );
}

export function subscribeToChat(orderId, onData, onError) {
  const ref = doc(db, "chats", chatIdFor(orderId));
  return onSnapshot(
    ref,
    (snap) => onData(snap.exists() ? { id: snap.id, ...snap.data() } : null),
    onError
  );
}

export async function sendMessage(order, senderUid, text) {
  const clean = text.trim();
  if (!clean) return;
  if (!order?.id) throw new Error("sendMessage: order.id is required");

  await ensureChat(order);

  const chatRef = doc(db, "chats", chatIdFor(order.id));
  await addDoc(collection(chatRef, "messages"), {
    senderId: senderUid,
    text: clean,
    createdAt: serverTimestamp(),
  });

  await updateDoc(chatRef, {
    lastMessage: clean,
    lastMessageAt: serverTimestamp(),
  });
}