// Firestore data model (per the architecture diagram):
//
// users/{uid}                         ← profile + plan + credits
//   ├─ apiKeys/{keyId}                ← the user's API keys
//   ├─ usage/{recordId}               ← per-request usage/cost log
//   └─ data/{recordId}                ← saved extraction results
//
// Collections are created automatically on first write.
import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  collection,
  addDoc,
  getDocs,
  deleteDoc,
  query,
  orderBy,
  limit,
  serverTimestamp,
  increment,
} from "firebase/firestore";
import { db } from "./firebase";

const FREE_CREDITS = 2000;

/** Create the users/{uid} doc on first login/signup; returns the profile. */
export async function ensureUserProfile(user) {
  if (!db || !user) return null;
  const ref = doc(db, "users", user.uid);
  const snap = await getDoc(ref);

  if (!snap.exists()) {
    const profile = {
      uid: user.uid,
      email: user.email || null,
      displayName: user.displayName || null,
      photoURL: user.photoURL || null,
      provider: user.providerData?.[0]?.providerId || "password",
      plan: "free",
      credits: FREE_CREDITS,
      creditsUsed: 0,
      createdAt: serverTimestamp(),
      lastLoginAt: serverTimestamp(),
    };
    await setDoc(ref, profile);
    return profile;
  }

  // Existing user — refresh last login (and any changed basics).
  await updateDoc(ref, {
    lastLoginAt: serverTimestamp(),
    email: user.email || null,
    displayName: user.displayName || null,
    photoURL: user.photoURL || null,
  });
  return snap.data();
}

export async function getUserProfile(uid) {
  if (!db || !uid) return null;
  try {
    const snap = await getDoc(doc(db, "users", uid));
    return snap.exists() ? snap.data() : null;
  } catch {
    return null;
  }
}

// ---- API keys ----

function genKey(prefix = "sf_live") {
  const rand = Array.from(crypto.getRandomValues(new Uint8Array(24)))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
  return `${prefix}_${rand}`;
}

// Available RBAC scopes for a key (ACLs).
export const API_SCOPES = ["scrape", "search", "extract", "read_usage", "admin"];

/**
 * Create an API key scoped to a project with RBAC scopes.
 * Returns { id, key } — the full key is shown once.
 */
export async function createApiKey(uid, opts = {}) {
  if (!db) throw new Error("Firestore not configured");
  const {
    name = "Default",
    env = "live",
    project = "default",
    scopes = ["scrape", "search", "extract"],
  } = opts;
  const key = genKey(env === "test" ? "sf_test" : "sf_live");
  const prefix = key.slice(0, 16);
  const ref = await addDoc(collection(db, "users", uid, "apiKeys"), {
    name,
    env,
    project,
    scopes,
    prefix,
    key, // stored in the owner-only doc; hash server-side in production
    requestCount: 0,
    createdAt: serverTimestamp(),
    lastUsedAt: null,
    revoked: false,
  });
  return { id: ref.id, key };
}

/** Record a request made with a key (usage log + counters). */
export async function recordKeyUsage(uid, keyId, record = {}) {
  if (!db) return;
  try {
    await updateDoc(doc(db, "users", uid, "apiKeys", keyId), {
      requestCount: increment(1),
      lastUsedAt: serverTimestamp(),
    });
    await addDoc(collection(db, "users", uid, "keyUsage"), {
      keyId,
      endpoint: record.endpoint || null,
      url: record.url || null,
      credits: record.credits || 0,
      status: record.status || 200,
      createdAt: serverTimestamp(),
    });
  } catch {}
}

export async function getKeyUsage(uid, keyId, n = 50) {
  if (!db) return [];
  try {
    const q = query(
      collection(db, "users", uid, "keyUsage"),
      orderBy("createdAt", "desc"),
      limit(n)
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => ({ id: d.id, ...d.data() }))
      .filter((r) => !keyId || r.keyId === keyId);
  } catch {
    return [];
  }
}

export async function listApiKeys(uid) {
  if (!db) return [];
  try {
    const q = query(collection(db, "users", uid, "apiKeys"), orderBy("createdAt", "desc"));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  } catch {
    return [];
  }
}

export async function revokeApiKey(uid, keyId) {
  if (!db) return;
  await updateDoc(doc(db, "users", uid, "apiKeys", keyId), { revoked: true });
}

export async function deleteApiKey(uid, keyId) {
  if (!db) return;
  await deleteDoc(doc(db, "users", uid, "apiKeys", keyId));
}

// ---- Usage log ----

/** Log one request's usage + cost, and decrement the user's credits. */
export async function logUsage(uid, record) {
  if (!db || !uid) return;
  try {
    await addDoc(collection(db, "users", uid, "usage"), {
      endpoint: record.endpoint,
      url: record.url || null,
      credits: record.credits || 0,
      totalTokens: record.totalTokens || 0,
      costInr: record.costInr || 0,
      costUsd: record.costUsd || 0,
      latencyMs: record.latencyMs || 0,
      createdAt: serverTimestamp(),
    });
    if (record.credits) {
      await updateDoc(doc(db, "users", uid), {
        credits: increment(-record.credits),
        creditsUsed: increment(record.credits),
      });
    }
  } catch {
    // usage logging should never block the UX
  }
}

export async function getRecentUsage(uid, n = 25) {
  if (!db) return [];
  try {
    const q = query(
      collection(db, "users", uid, "usage"),
      orderBy("createdAt", "desc"),
      limit(n)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  } catch {
    return [];
  }
}

/** Aggregate recent usage for dashboards: totals, averages, and the rows. */
export async function getUsageStats(uid, n = 100) {
  const rows = await getRecentUsage(uid, n);
  const t = rows.reduce(
    (a, r) => ({
      runs: a.runs + 1,
      credits: a.credits + (r.credits || 0),
      tokens: a.tokens + (r.totalTokens || 0),
      inr: a.inr + (r.costInr || 0),
      usd: a.usd + (r.costUsd || 0),
      latency: a.latency + (r.latencyMs || 0),
    }),
    { runs: 0, credits: 0, tokens: 0, inr: 0, usd: 0, latency: 0 }
  );
  return {
    ...t,
    avgLatency: t.runs ? Math.round(t.latency / t.runs) : 0,
    rows,
  };
}

// ---- Team members (RBAC) ----

export const TEAM_ROLES = ["admin", "editor", "viewer"];

export async function inviteMember(uid, email, role = "viewer") {
  if (!db) throw new Error("Firestore not configured");
  const ref = await addDoc(collection(db, "users", uid, "team"), {
    email,
    role,
    status: "invited",
    invitedAt: serverTimestamp(),
  });
  return ref.id;
}

export async function listMembers(uid) {
  if (!db) return [];
  try {
    const q = query(collection(db, "users", uid, "team"), orderBy("invitedAt", "desc"));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  } catch {
    return [];
  }
}

export async function updateMemberRole(uid, memberId, role) {
  if (!db) return;
  await updateDoc(doc(db, "users", uid, "team", memberId), { role });
}

export async function removeMember(uid, memberId) {
  if (!db) return;
  await deleteDoc(doc(db, "users", uid, "team", memberId));
}

// ---- Saved extraction results ----

export async function saveResult(uid, result) {
  if (!db || !uid) return null;
  const ref = await addDoc(collection(db, "users", uid, "data"), {
    ...result,
    createdAt: serverTimestamp(),
  });
  return ref.id;
}
