"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { updateProfile, sendEmailVerification } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { useAuth } from "@/components/auth/AuthProvider";
import PageHeader from "@/components/dashboard/PageHeader";

export default function Profile() {
  const { user, logout } = useAuth();
  const router = useRouter();
  const [name, setName] = useState("");
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [verifySent, setVerifySent] = useState(false);

  const resendVerification = async () => {
    if (!auth?.currentUser) return;
    try {
      await sendEmailVerification(auth.currentUser);
      setVerifySent(true);
    } catch {}
  };

  useEffect(() => {
    if (user) setName(user.displayName || "");
  }, [user]);

  const provider = user?.providerData?.[0]?.providerId || "password";
  const providerLabel =
    provider === "google.com" ? "Google" : provider === "password" ? "Email & password" : provider;

  const save = async () => {
    if (!auth?.currentUser) return;
    setSaving(true);
    setSaved(false);
    try {
      await updateProfile(auth.currentUser, { displayName: name });
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    router.push("/login");
  };

  return (
    <div className="px-8 py-10">
      <PageHeader
        title="Profile"
        subtitle="Your account details and active session."
      />

      <div className="max-w-2xl space-y-6">
        <div className="card">
          <div className="flex items-center gap-4">
            {user?.photoURL ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={user.photoURL}
                alt=""
                className="h-14 w-14 rounded-full"
              />
            ) : (
              <span className="flex h-14 w-14 items-center justify-center rounded-full bg-brand-600 text-xl font-semibold text-white">
                {(user?.displayName || user?.email || "U").charAt(0).toUpperCase()}
              </span>
            )}
            <div>
              <p className="text-lg font-semibold">
                {user?.displayName || "Unnamed user"}
              </p>
              <p className="text-sm text-ink-muted">{user?.email}</p>
            </div>
          </div>

          {user && !user.emailVerified && provider === "password" && (
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3">
              <p className="text-sm text-amber-800">
                {verifySent
                  ? "Verification email sent — check your inbox."
                  : "Your email isn't verified yet."}
              </p>
              {!verifySent && (
                <button onClick={resendVerification} className="btn-light text-xs">
                  Send verification email
                </button>
              )}
            </div>
          )}

          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <Detail label="Sign-in method" value={providerLabel} />
            <Detail
              label="Email verified"
              value={user?.emailVerified ? "Yes" : "No"}
            />
            <Detail label="User ID" value={user?.uid} mono />
            <Detail
              label="Session"
              value="Active · persisted in this browser"
            />
          </div>
        </div>

        <div className="card">
          <p className="font-medium">Display name</p>
          <div className="mt-3 flex gap-2">
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="flex-1 rounded-lg border border-neutral-200 px-3 py-2.5 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100"
            />
            <button onClick={save} disabled={saving} className="btn-brand disabled:opacity-60">
              {saving ? "Saving…" : "Save"}
            </button>
          </div>
          {saved && <p className="mt-2 text-sm text-green-600">Saved.</p>}
        </div>

        <div className="card flex items-center justify-between">
          <div>
            <p className="font-medium">Log out</p>
            <p className="text-sm text-ink-muted">End your session on this device.</p>
          </div>
          <button
            onClick={handleLogout}
            className="btn-light text-red-600 ring-red-200 hover:bg-red-50"
          >
            Log out
          </button>
        </div>
      </div>
    </div>
  );
}

function Detail({ label, value, mono }) {
  return (
    <div>
      <p className="text-xs text-ink-muted">{label}</p>
      <p className={`mt-1 text-sm ${mono ? "font-mono break-all" : "font-medium"}`}>
        {value || "—"}
      </p>
    </div>
  );
}
