import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  type Unsubscribe,
} from "firebase/auth";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { auth, db } from "@/Lib/firebase";
import type { AuthUser, LoginPayload, SignupPayload } from "@/types";

/**
 * Phase 2 — Firebase Authentication adapter.
 *
 * signup  → createUserWithEmailAndPassword + setDoc(users/{uid}, { role, ... })
 * login   → signInWithEmailAndPassword + getDoc(users/{uid})
 * logout  → signOut
 * current → onAuthStateChanged (one-shot)
 */

const USERS = "users";

export async function signup(payload: SignupPayload): Promise<AuthUser> {
  const email = payload.email.trim().toLowerCase();
  if (!payload.fullName.trim() || !email || !payload.password || !payload.role) {
    throw new Error("Please fill in all required fields.");
  }
  if (payload.password.length < 6) {
    throw new Error("Password must be at least 6 characters.");
  }

  const credential = await createUserWithEmailAndPassword(
    auth,
    email,
    payload.password
  );

  const uid = credential.user.uid;

  await setDoc(doc(db, USERS, uid), {
    fullName: payload.fullName.trim(),
    email,
    phone: payload.phone.trim(),
    role: payload.role,
    createdAt: Date.now(),
  });

  return {
    uid,
    email,
    fullName: payload.fullName.trim(),
    phone: payload.phone.trim(),
    role: payload.role,
  };
}

export async function login(payload: LoginPayload): Promise<AuthUser> {
  const email = payload.email.trim().toLowerCase();
  if (!email || !payload.password) {
    throw new Error("Please enter your email and password.");
  }

  const credential = await signInWithEmailAndPassword(
    auth,
    email,
    payload.password
  );

  const uid = credential.user.uid;
  const userSnap = await getDoc(doc(db, USERS, uid));

  if (!userSnap.exists()) {
    throw new Error("User profile not found. Please sign up again.");
  }

  const data = userSnap.data();

  return {
    uid,
    email: data.email ?? credential.user.email ?? email,
    fullName: data.fullName ?? "",
    phone: data.phone ?? "",
    role: data.role ?? "buyer",
  };
}

export async function logout(): Promise<void> {
  await signOut(auth);
}

/**
 * One-shot read of the current Firebase Auth user.
 * Returns null if no user is signed in.
 */
export async function getCurrentUser(): Promise<AuthUser | null> {
  return new Promise<AuthUser | null>((resolve) => {
    const unsubscribe: Unsubscribe = onAuthStateChanged(
      auth,
      async (firebaseUser) => {
        unsubscribe();
        if (!firebaseUser) {
          resolve(null);
          return;
        }
        try {
          const userSnap = await getDoc(doc(db, USERS, firebaseUser.uid));
          if (!userSnap.exists()) {
            resolve(null);
            return;
          }
          const data = userSnap.data();
          resolve({
            uid: firebaseUser.uid,
            email: data.email ?? firebaseUser.email ?? "",
            fullName: data.fullName ?? "",
            phone: data.phone ?? "",
            role: data.role ?? "buyer",
          });
        } catch {
          resolve(null);
        }
      }
    );
  });
}
