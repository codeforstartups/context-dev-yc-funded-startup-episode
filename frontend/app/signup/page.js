"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  createUserWithEmailAndPassword,
  updateProfile,
  signInWithPopup,
  sendEmailVerification,
} from "firebase/auth";
import { auth, googleProvider, isFirebaseConfigured } from "@/lib/firebase";
import { authErrorMessage } from "@/lib/authErrors";
import AuthShell from "@/components/auth/AuthShell";
import {
  Field,
  Banner,
  SubmitButton,
  GoogleButton,
  Divider,
  NotConfiguredNote,
} from "@/components/auth/AuthPieces";

function SignupForm() {
  const router = useRouter();
  const params = useSearchParams();
  const next = params.get("next") || "/dashboard";

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const go = () => router.push(next);

  const handleEmail = async (e) => {
    e.preventDefault();
    if (!isFirebaseConfigured) return;
    if (password.length < 6) {
      setError("Please choose a password with at least 6 characters.");
      return;
    }
    setError("");
    setLoading(true);
    try {
      const cred = await createUserWithEmailAndPassword(auth, email, password);
      if (name) await updateProfile(cred.user, { displayName: name });
      // Firebase sends the verification email using its Auth templates.
      try {
        await sendEmailVerification(cred.user);
      } catch {}
      go();
    } catch (err) {
      setError(authErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = async () => {
    if (!isFirebaseConfigured) return;
    setError("");
    setLoading(true);
    try {
      await signInWithPopup(auth, googleProvider);
      go();
    } catch (err) {
      setError(authErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      title="Create your account"
      subtitle="Start free with 2,000 credits — no card required"
      footer={
        <>
          Already have an account?{" "}
          <Link href="/login" className="font-semibold text-brand-600 hover:text-brand-700">
            Log in
          </Link>
        </>
      }
    >
      {!isFirebaseConfigured && <div className="mb-4"><NotConfiguredNote /></div>}

      <GoogleButton onClick={handleGoogle} loading={loading} label="Sign up with Google" />
      <Divider />

      <form onSubmit={handleEmail} className="space-y-4">
        <Field
          label="Full name"
          value={name}
          onChange={setName}
          placeholder="Ada Lovelace"
          autoComplete="name"
        />
        <Field
          label="Work email"
          type="email"
          value={email}
          onChange={setEmail}
          placeholder="you@company.com"
          autoComplete="email"
        />
        <Field
          label="Password"
          type="password"
          value={password}
          onChange={setPassword}
          placeholder="At least 6 characters"
          autoComplete="new-password"
        />

        <Banner>{error}</Banner>
        <SubmitButton loading={loading}>Create account</SubmitButton>
      </form>
    </AuthShell>
  );
}

export default function SignupPage() {
  return (
    <Suspense fallback={null}>
      <SignupForm />
    </Suspense>
  );
}
