"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "./AuthProvider";

export default function RequireAuth({ children }) {
  const { user, loading, configured } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (configured && !loading && !user) {
      router.replace("/login?next=/dashboard");
    }
  }, [configured, loading, user, router]);

  // Still resolving auth state — never render the dashboard yet.
  if (configured && loading) {
    return <Center spinner>Loading your workspace…</Center>;
  }

  // Firebase misconfigured — block rather than silently allow access.
  if (!configured) {
    return (
      <Center>
        <div className="text-center">
          <p className="font-medium text-ink">Authentication isn&apos;t configured.</p>
          <p className="mt-1 text-sm text-ink-muted">
            Add Firebase credentials to <code>.env.local</code> to sign in.
          </p>
          <Link href="/" className="btn-light mt-4">
            Back to home
          </Link>
        </div>
      </Center>
    );
  }

  // Not signed in — redirect is in flight; render nothing.
  if (!user) return null;

  return children;
}

function Center({ children, spinner }) {
  return (
    <div className="flex h-screen w-full items-center justify-center">
      <div className="flex items-center gap-3 text-ink-muted">
        {spinner && (
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-neutral-300 border-t-brand-600" />
        )}
        {children}
      </div>
    </div>
  );
}
