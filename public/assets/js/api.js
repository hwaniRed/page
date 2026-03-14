import {
  collection,
  doc,
  getDoc,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  serverTimestamp,
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

import { db } from "./firebase-init.js";

export async function getUserPage(username) {
  const ref = doc(db, "users", username);
  const snap = await getDoc(ref);

  if (!snap.exists()) {
    return null;
  }

  return snap.data();
}

export async function saveUserPage(username, payload) {
  const ref = doc(db, "users", username);

  await updateDoc(ref, {
    ...payload,
    updatedAt: serverTimestamp(),
  });
}

export async function getUserLinks(username) {
  const q = query(
    collection(db, "pageLinks"),
    where("username", "==", username),
    orderBy("sortOrder", "asc"),
  );

  const snap = await getDocs(q);

  return snap.docs.map((item) => ({
    id: item.id,
    ...item.data(),
  }));
}

export async function createLink(payload) {
  const ref = await addDoc(collection(db, "pageLinks"), {
    ...payload,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  return ref.id;
}

export async function updateLink(linkId, payload) {
  const ref = doc(db, "pageLinks", linkId);

  await updateDoc(ref, {
    ...payload,
    updatedAt: serverTimestamp(),
  });
}

export async function removeLink(linkId) {
  const ref = doc(db, "pageLinks", linkId);
  await deleteDoc(ref);
}
