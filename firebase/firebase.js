// Firebase SDKs
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.3/firebase-app.js";
import {
  getAuth,
  onAuthStateChanged,
  signOut,
} from "https://www.gstatic.com/firebasejs/10.12.3/firebase-auth.js";
import {
  getFirestore,
  doc,
  getDoc,
  setDoc,
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  getDocs,
  query,
  orderBy,
} from "https://www.gstatic.com/firebasejs/10.12.3/firebase-firestore.js";
import {
  getStorage,
  ref,
  uploadBytes,
  getDownloadURL,
  deleteObject,
} from "https://www.gstatic.com/firebasejs/10.12.3/firebase-storage.js";

// 🔑 Firebase 설정 (본인 값으로 교체)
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
const auth = getAuth(app);
const db = getFirestore(app);

export {
  auth,
  db,
  collection,
  addDoc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  onAuthStateChanged,
  query,
  doc,
  orderBy,
};
