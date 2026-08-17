import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: "AIzaSyDgk7vF6z14WwpHUv16NAB7-nha7ygb7FQ",
  authDomain: "shopfarm-ng.firebaseapp.com",
  projectId: "shopfarm-ng",
  storageBucket: "shopfarm-ng.firebasestorage.app",
  messagingSenderId: "487379719428",
  appId: "1:487379719428:web:c0fe6d0153e0ca7319ec51",
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
