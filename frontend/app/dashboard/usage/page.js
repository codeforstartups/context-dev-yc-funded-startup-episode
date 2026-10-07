"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import PageHeader from "@/components/dashboard/PageHeader";
import { useAuth } from "@/components/auth/AuthProvider";
import { getUsageStats } from "@/lib/userStore";

function fmtTime(ts) {
  try {
    const d = ts?.toDate ? ts.toDate() : null;
    return d ? d.toLocaleString() : "—";
  } catch {
    return "—";
  }
}

export default function Usage() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    (async () => {
      setLoading(true);
      setStats(await getUsageStats(user.uid, 200));
      setLoading(false);
    })();
  }, [user]);

  const rows = stats?.rows || [];

  return (
    <div className="px-8 py-10">
      <PageHeader
        title="Usage & Monitoring"
        subtitle="Every run logged with tokens, cost in ₹, and latency — straight from your account."
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <Stat label="Runs" value={loading ? "…" : stats?.runs ?? 0} />
        <Stat label="Credits used" value={loading ? "…" : (stats?.credits ?? 0).toLocaleString()} />
        <Stat label="Tokens" value={loading ? "…" : (stats?.tokens ?? 0).toLocaleString()} />
        <Stat label="Total cost" value={loading ? "…" : `₹${(stats?.inr ?? 0).toFixed(4)}`} sub={`$${(stats?.usd ?? 0).toFixed(5)}`} />
        <Stat label="Avg latency" value={loading ? "…" : `${stats?.avgLatency ?? 0} ms`} />
      </div>

      <h2 className="mt-8 text-lg font-semibold">Request log</h2>
      {loading ? (
        <Empty text="Loading…" />
      ) : rows.length === 0 ? (
        <Empty
          text="No activity yet."
          action={
            <Link href="/dashboard/workflows" className="btn-brand mt-3">
              Run a workflow
            </Link>
          }
        />
      ) : (
        <div className="mt-4 overflow-hidden rounded-xl border border-neutral-200 bg-white">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 text-left text-xs uppercase tracking-wide text-ink-muted">
                <th className="px-5 py-3 font-medium">Time</th>
                <th className="px-5 py-3 font-medium">Endpoint</th>
                <th className="px-5 py-3 font-medium">URL</th>
                <th className="px-5 py-3 font-medium">Credits</th>
                <th className="px-5 py-3 font-medium">Tokens</th>
                <th className="px-5 py-3 font-medium">₹ Cost</th>
                <th className="px-5 py-3 font-medium">Latency</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id} className="border-b border-neutral-100 last:border-0">
                  <td className="px-5 py-3 text-ink-muted whitespace-nowrap">{fmtTime(r.createdAt)}</td>
                  <td className="px-5 py-3 font-mono text-xs">{r.endpoint}</td>
                  <td className="px-5 py-3 max-w-[200px] truncate text-ink-soft">{r.url || "—"}</td>
                  <td className="px-5 py-3">{r.credits || 0}</td>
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

function Stat({ label, value, sub }) {
  return (
    <div className="rounded-xl border border-neutral-200 bg-white p-5">
      <p className="text-sm text-ink-muted">{label}</p>
      <p className="mt-2 text-2xl font-bold">{value}</p>
      {sub && <p className="mt-1 text-xs text-ink-muted">{sub}</p>}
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
