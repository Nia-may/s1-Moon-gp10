// Feature: Promotions · owner 2418784
// Handles promotion management and validation through Firestore

import {
  collection,
  doc,
  setDoc,
  query,
  where,
  onSnapshot,
  getDocsFromServer,
  updateDoc,
  deleteDoc,
  serverTimestamp,
} from "firebase/firestore";

import { db } from "../../firebase.js";

//offline work
function withTimeout(promise, ms = 5000) {
  let timer;

  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => {
      reject(
        new Error(
          "Unable to connect to the server. Check your internet connection.",
        ),
      );
    }, ms);
  });

  return Promise.race([promise, timeout]).finally(() => clearTimeout(timer));
}

// Create a promotion
export async function createPromo(shopId, ownerUid, promo) {
  const code = promo.code.trim().toUpperCase();
  const discountPercent = Number(promo.discountPercent);

  if (!/^[A-Z0-9]{3,20}$/.test(code)) {
    throw new Error("Enter a valid promo code.");
  }

  if (
    !Number.isFinite(discountPercent) ||
    discountPercent < 1 ||
    discountPercent > 100
  ) {
    throw new Error("Discount must be between 1 and 100%.");
  }

  const promoId = `${shopId}_${code}`;

  return setDoc(doc(db, "promos", promoId), {
    shopId,
    ownerUid,
    code,
    discountPercent,
    active: true,
    createdAt: serverTimestamp(),
  });
}

// Retrieve promotions belonging to a shop
export function subscribeToPromos(shopId, onData, onError, onFromCache) {
  const q = query(collection(db, "promos"), where("shopId", "==", shopId));

  return onSnapshot(
    q,
    { includeMetadataChanges: true }, //Allows Firestore to notify app when the data source changes, even if the actual promotion records remain unchanged.
    (snapshot) => {
      onData(
        snapshot.docs.map((d) => ({
          id: d.id,
          ...d.data(),
        })),
      );

      onFromCache?.(snapshot.metadata.fromCache); //Allow communicate the cache status from promoService.js to PromoManager.jsx.
    },
    onError,
  );
} 
//cache? true: Data is retrieved from the local Firestore cache and may not be up to date.
//cache? false: Data is confirmed by the Firestore server.

// student find promotion during checkout
export async function findPromo(shopId, code) {
  if (!navigator.onLine) {
    throw new Error("You must be online to validate a promotion.");
  }

  const q = query(
    collection(db, "promos"),
    where("shopId", "==", shopId),
    where("code", "==", code.trim().toUpperCase()),
    where("active", "==", true),
  );

  const snapshot = await withTimeout(getDocsFromServer(q));

  if (snapshot.empty) return null;

  const promo = snapshot.docs[0];

  return { id: promo.id, ...promo.data() };
}

// enable or deactivate a promotion
export function setPromoActive(promoId, active) {
  return updateDoc(doc(db, "promos", promoId), {
    active,
  });
}

// Delete a promotion
export function deletePromo(promoId) {
  return deleteDoc(doc(db, "promos", promoId));
}
