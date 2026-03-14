import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import { getStorage } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-storage.js";

const firebaseConfig = {
  apiKey: "AIzaSyCxMZ4o1it510YYDK3ly7gpqULSWQTzniA",
  authDomain: "linkheaven-ba56e.firebaseapp.com",
  projectId: "linkheaven-ba56e",
  storageBucket: "linkheaven-ba56e.firebasestorage.app",
  messagingSenderId: "823410683817",
  appId: "1:823410683817:web:bb6980d39a1f5ef072deb8",
  measurementId: "G-4J80TYRNM0",
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
