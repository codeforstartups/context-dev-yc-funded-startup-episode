"use client";

import { useEffect, useMemo, useState } from "react";
import PageHeader from "@/components/dashboard/PageHeader";
import { useAuth } from "@/components/auth/AuthProvider";
import { getUsageStats } from "@/lib/userStore";

export default function CostBudgets() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [cap, setCap] = useState(500); // monthly budget cap in ₹ (local preference)

  useEffect(() => {
    if (!user) return;
    (async () => {
      setLoading(true);
      setStats(await getUsageStats(user.uid, 300));
      setLoading(false);
    })();
    try {
      const saved = localStorage.getItem("sf_budget_cap");
      if (saved) setCap(Number(saved));
    } catch {}
  }, [user]);

  const byEndpoint = useMemo(() => {
    const map = {};
    for (const r of stats?.rows || []) {
      const k = r.endpoint || "unknown";
      map[k] = map[k] || { endpoint: k, inr: 0, tokens: 0, runs: 0 };
      map[k].inr += r.costInr || 0;
      map[k].tokens += r.totalTokens || 0;
      map[k].runs += 1;
    }
    return Object.values(map).sort((a, b) => b.inr - a.inr);
  }, [stats]);

  const spend = stats?.inr || 0;
  const pct = Math.min(100, cap ? (spend / cap) * 100 : 0);
  const maxEp = Math.max(1, ...byEndpoint.map((e) => e.inr));

  const saveCap = () => {
    try {
      localStorage.setItem("sf_budget_cap", String(cap));
    } catch {}
  };

  return (
    <div className="px-8 py-10">
      <PageHeader
        title="Cost & Budgets"
        subtitle="Your real LLM spend in ₹, tokens, and latency — logged per run."
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Total spend" value={loading ? "…" : `₹${spend.toFixed(4)}`} sub={`$${(stats?.usd ?? 0).toFixed(5)}`} />
        <Stat label="Runs" value={loading ? "…" : stats?.runs ?? 0} />
        <Stat label="Tokens" value={loading ? "…" : (stats?.tokens ?? 0).toLocaleString()} />
        <Stat label="Avg latency" value={loading ? "…" : `${stats?.avgLatency ?? 0} ms`} />
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        {/* Spend by endpoint */}
        <div className="card lg:col-span-2">
          <p className="font-medium">Spend by endpoint</p>
          {byEndpoint.length === 0 ? (
            <p className="mt-4 text-sm text-ink-muted">No spend yet.</p>
          ) : (
            <div className="mt-4 space-y-3">
              {byEndpoint.map((e) => (
                <div key={e.endpoint}>
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-mono text-xs">{e.endpoint}</span>
                    <span className="text-ink-muted">
                      ₹{e.inr.toFixed(4)} · {e.runs} runs
                    </span>
                  </div>
                  <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-neutral-100">
                    <div
                      className="h-full rounded-full bg-brand-600"
                      style={{ width: `${(e.inr / maxEp) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Budget cap (local preference) */}
        <div className="card">
          <p className="font-medium">Monthly budget cap</p>
          <p className="mt-1 text-sm text-ink-muted">Alerts you as spend approaches the cap.</p>
          <p className="mt-5 text-3xl font-bold">₹{cap}</p>
          <input
            type="range"
            min="50"
            max="5000"
            step="50"
            value={cap}
            onChange={(e) => setCap(Number(e.target.value))}
            className="mt-4 w-full accent-brand-600"
          />
          <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-neutral-100">
            <div className="h-full rounded-full bg-brand-600" style={{ width: `${pct}%` }} />
          </div>
          <p className="mt-2 text-xs text-ink-muted">
            ₹{spend.toFixed(4)} used ({pct.toFixed(1)}% of cap)
          </p>
          <button onClick={saveCap} className="btn-dark mt-4 w-full">Save budget</button>
        </div>
      </div>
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
