"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import StatCard from "@/components/dashboard/StatCard";
import { useAuth } from "@/components/auth/AuthProvider";
import { getUserProfile, getUsageStats } from "@/lib/userStore";

export default function Overview() {
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    (async () => {
      setLoading(true);
      const [p, s] = await Promise.all([
        getUserProfile(user.uid),
        getUsageStats(user.uid, 100),
      ]);
      setProfile(p);
      setStats(s);
      setLoading(false);
    })();
  }, [user]);

  const planLabel = profile?.plan
    ? profile.plan.charAt(0).toUpperCase() + profile.plan.slice(1) + " Plan"
    : "Free Plan";

  return (
    <div className="mx-auto max-w-5xl px-8 py-10">
      <div className="text-center">
        <h1 className="text-3xl font-bold tracking-tight">Overview</h1>
        <p className="mt-2 text-ink-muted">
          Track your API usage, credits, and spend at a glance.
        </p>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Credits Remaining"
          value={loading ? "…" : (profile?.credits ?? 0).toLocaleString()}
          sub={planLabel}
          arrow
        />
        <StatCard
          label="Credits Used"
          value={loading ? "…" : (profile?.creditsUsed ?? 0).toLocaleString()}
          sub={`${stats?.runs ?? 0} runs`}
        />
        <StatCard
          label="Total Spend"
          value={loading ? "…" : `₹${(stats?.inr ?? 0).toFixed(4)}`}
          sub={`$${(stats?.usd ?? 0).toFixed(5)}`}
        />
        <StatCard
          label="Avg. Latency"
          value={loading ? "…" : `${stats?.avgLatency ?? 0} ms`}
          sub={`${(stats?.tokens ?? 0).toLocaleString()} tokens`}
        />
      </div>

      <div className="mt-8 flex items-center justify-between">
        <h2 className="text-lg font-semibold">Recent runs</h2>
        <Link href="/dashboard/usage" className="text-sm font-medium text-brand-600 hover:text-brand-700">
          View all →
        </Link>
      </div>

      {loading ? (
        <Empty text="Loading your activity…" />
      ) : !stats || stats.rows.length === 0 ? (
        <Empty
          text="No runs yet."
          action={
            <Link href="/dashboard/workflows" className="btn-brand mt-3">
              Run your first workflow
            </Link>
          }
        />
      ) : (
        <div className="mt-4 overflow-hidden rounded-xl border border-neutral-200 bg-white">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 text-left text-xs uppercase tracking-wide text-ink-muted">
                <th className="px-5 py-3 font-medium">Endpoint</th>
                <th className="px-5 py-3 font-medium">URL</th>
                <th className="px-5 py-3 font-medium">Tokens</th>
                <th className="px-5 py-3 font-medium">₹ Cost</th>
                <th className="px-5 py-3 font-medium">Latency</th>
              </tr>
            </thead>
            <tbody>
              {stats.rows.slice(0, 8).map((r) => (
                <tr key={r.id} className="border-b border-neutral-100 last:border-0">
                  <td className="px-5 py-3 font-mono text-xs">{r.endpoint}</td>
                  <td className="px-5 py-3 max-w-[220px] truncate text-ink-soft">{r.url || "—"}</td>
                  <td className="px-5 py-3">{(r.totalTokens || 0).toLocaleString()}</td>
                  <td className="px-5 py-3">₹{(r.costInr || 0).toFixed(4)}</td>
                  <td className="px-5 py-3">{r.latencyMs ? `${r.latencyMs} ms` : "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function Empty({ text, action }) {
  return (
    <div className="mt-4 rounded-xl border border-dashed border-neutral-300 bg-neutral-50 px-5 py-12 text-center">
      <p className="text-sm text-ink-muted">{text}</p>
      {action}
    </div>
  );
}
