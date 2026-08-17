import type { AuthUser, LoginPayload, SignupPayload } from "@/types";

/**
 * Phase 1.5 dev-only adapter.
 *
 * This simulates a session in localStorage using only the data the user
 * enters — no hard-coded accounts. It exists so the UI flow can be exercised
 * before Firebase is wired up.
 *
 * Phase 2 replaces the bodies of these functions with Firebase Authentication:
 *   signup  → createUserWithEmailAndPassword + setDoc(users/{uid}, { role, ... })
 *   login   → signInWithEmailAndPassword
 *   logout  → signOut
 *   current → onAuthStateChanged
 * The function signatures (and the AuthContext) will not change.
 */

const STORAGE_KEY = "shopfarm.auth";

function readSession(): AuthUser | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as AuthUser) : null;
  } catch {
    return null;
  }
}

function writeSession(user: AuthUser): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
}

export async function signup(payload: SignupPayload): Promise<AuthUser> {
  const email = payload.email.trim().toLowerCase();
  if (!payload.fullName.trim() || !email || !payload.password || !payload.role) {
    throw new Error("Please fill in all required fields.");
  }
  if (payload.password.length < 6) {
    throw new Error("Password must be at least 6 characters.");
  }
  const existing = readSession();
  if (existing && existing.email === email) {
    throw new Error("An account with this email already exists.");
  }
  const user: AuthUser = {
    uid: `dev-${Date.now()}`,
    email,
    fullName: payload.fullName.trim(),
    phone: payload.phone.trim(),
    role: payload.role,
  };
  writeSession(user);
  return user;
}

export async function login(payload: LoginPayload): Promise<AuthUser> {
  const email = payload.email.trim().toLowerCase();
  if (!email || !payload.password) {
    throw new Error("Please enter your email and password.");
  }
  const user = readSession();
  if (!user || user.email !== email) {
    throw new Error("No account found for this email. Please sign up first.");
  }
  return user;
}

export async function logout(): Promise<void> {
  localStorage.removeItem(STORAGE_KEY);
}

export async function getCurrentUser(): Promise<AuthUser | null> {
  return readSession();
}
