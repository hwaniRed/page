import {
  onAuthStateChanged,
  signOut,
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import {
  doc,
  getDoc,
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

import { auth, db } from "./firebase-init.js";

export function observeAuthState(callback) {
  return onAuthStateChanged(auth, callback);
}

export async function getAdminProfile(uid) {
  const adminRef = doc(db, "admins", uid);
  const adminSnap = await getDoc(adminRef);

  if (!adminSnap.exists()) {
    return null;
  }

  return adminSnap.data();
}

export async function requireAdminAuth() {
  return new Promise((resolve, reject) => {
    const unsubscribe = observeAuthState(async (user) => {
      unsubscribe();

      if (!user) {
        reject(new Error("로그인이 필요합니다."));
        return;
      }

      const adminInfo = await getAdminProfile(user.uid);

      if (!adminInfo) {
        reject(new Error("관리자 권한이 없습니다."));
        return;
      }

      if (adminInfo.status !== "active") {
        reject(new Error("비활성 관리자 계정입니다."));
        return;
      }

      if (adminInfo.expireAt) {
        const expireAtMs = new Date(adminInfo.expireAt).getTime();
        if (Date.now() > expireAtMs) {
          reject(new Error("관리자 계정이 만료되었습니다."));
          return;
        }
      }

      resolve({
        user,
        adminInfo,
      });
    });
  });
}

export async function logout() {
  await signOut(auth);
}
