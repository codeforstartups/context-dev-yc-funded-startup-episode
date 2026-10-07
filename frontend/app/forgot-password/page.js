"use client";

import { useState } from "react";
import Link from "next/link";
import { sendPasswordResetEmail } from "firebase/auth";
import { auth, isFirebaseConfigured } from "@/lib/firebase";
import { authErrorMessage } from "@/lib/authErrors";
import AuthShell from "@/components/auth/AuthShell";
import { Field, Banner, SubmitButton, NotConfiguredNote } from "@/components/auth/AuthPieces";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isFirebaseConfigured) return;
    setError("");
    setLoading(true);
    try {
      await sendPasswordResetEmail(auth, email);
      setSent(true);
    } catch (err) {
      setError(authErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      title="Reset your password"
      subtitle="We'll email you a link to set a new password"
      footer={
        <Link href="/login" className="font-semibold text-brand-600 hover:text-brand-700">
          ← Back to log in
        </Link>
      }
    >
      {!isFirebaseConfigured && <div className="mb-4"><NotConfiguredNote /></div>}

      {sent ? (
        <Banner type="success">
          If an account exists for <strong>{email}</strong>, a reset link is on
          its way. Check your inbox and spam folder.
        </Banner>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <Field
            label="Email"
            type="email"
            value={email}
            onChange={setEmail}
            placeholder="you@company.com"
            autoComplete="email"
          />
          <Banner>{error}</Banner>
          <SubmitButton loading={loading}>Send reset link</SubmitButton>
        </form>
      )}
    </AuthShell>
  );
}
