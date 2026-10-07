"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { confirmPasswordReset, verifyPasswordResetCode } from "firebase/auth";
import { auth, isFirebaseConfigured } from "@/lib/firebase";
import { authErrorMessage } from "@/lib/authErrors";
import AuthShell from "@/components/auth/AuthShell";
import { Field, Banner, SubmitButton, NotConfiguredNote } from "@/components/auth/AuthPieces";

function ResetForm() {
  const router = useRouter();
  const params = useSearchParams();
  const oobCode = params.get("oobCode");

  const [checking, setChecking] = useState(true);
  const [validEmail, setValidEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isFirebaseConfigured || !auth) {
      setChecking(false);
      return;
    }
    if (!oobCode) {
      setError("This reset link is missing its code. Request a new one.");
      setChecking(false);
      return;
    }
    verifyPasswordResetCode(auth, oobCode)
      .then((email) => setValidEmail(email))
      .catch((err) => setError(authErrorMessage(err)))
      .finally(() => setChecking(false));
  }, [oobCode]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isFirebaseConfigured || !oobCode) return;
    if (password.length < 6) {
      setError("Please choose a password with at least 6 characters.");
      return;
    }
    setError("");
    setLoading(true);
    try {
      await confirmPasswordReset(auth, oobCode, password);
      setDone(true);
      setTimeout(() => router.push("/login"), 2000);
    } catch (err) {
      setError(authErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      title="Set a new password"
      subtitle={validEmail ? `For ${validEmail}` : "Choose a new password for your account"}
      footer={
        <Link href="/login" className="font-semibold text-brand-600 hover:text-brand-700">
          ← Back to log in
        </Link>
      }
    >
      {!isFirebaseConfigured && <div className="mb-4"><NotConfiguredNote /></div>}

      {checking ? (
        <p className="text-center text-sm text-ink-muted">Verifying your link…</p>
      ) : done ? (
        <Banner type="success">
          Password updated. Redirecting you to log in…
        </Banner>
      ) : validEmail ? (
        <form onSubmit={handleSubmit} className="space-y-4">
          <Field
            label="New password"
            type="password"
            value={password}
            onChange={setPassword}
            placeholder="At least 6 characters"
            autoComplete="new-password"
          />
          <Banner>{error}</Banner>
          <SubmitButton loading={loading}>Update password</SubmitButton>
        </form>
      ) : (
        <div className="space-y-4">
          <Banner>{error || "This reset link is invalid or has expired."}</Banner>
          <Link href="/forgot-password" className="btn-brand w-full py-2.5">
            Request a new link
          </Link>
        </div>
      )}
    </AuthShell>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={null}>
      <ResetForm />
    </Suspense>
  );
}
