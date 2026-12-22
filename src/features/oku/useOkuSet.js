import { useEffect, useState } from "react";
import { doc, onSnapshot, setDoc, serverTimestamp } from "firebase/firestore";

import { db } from "../../firebase.js";
import { useAuth } from "../../hooks/useAuth.js";

export function useOkuSet() {
  const { user } = useAuth();

  const [enabled, setEnabled] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setEnabled(false);
      setLoading(false);
      return;
    }

    const ref = doc(db, "users", user.uid, "settings", "easyOrdering");

    console.log(
      "Oku settings path:",
      `users/${user.uid}/settings/easyOrdering`,
    );
    console.log("Signed-in UID:", user.uid);

    return onSnapshot(
      ref,
      (snapshot) => {
        setEnabled(
          snapshot.exists() && snapshot.data().easyOrderingEnabled === true,
        );
        setLoading(false);
      },
      (error) => {
        console.error("Oku settings read failed:", error);
        setLoading(false);
      },
    );
  }, [user]);

  async function updateEasyOrdering(value) {
    if (!user) throw new Error("Please log in.");

    await setDoc(
      doc(db, "users", user.uid, "settings", "easyOrdering"),
      {
        easyOrderingEnabled: value,
        updatedAt: serverTimestamp(),
      },
      { merge: true },
    );
  }

  return { enabled, loading, updateEasyOrdering };
}
