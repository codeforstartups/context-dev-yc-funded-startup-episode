"use client";

import { useMemo, useState } from "react";

// Per-scrape AWS serverless cost (us-east-1, on-demand), summed from components.
const INFRA_PER_SCRAPE = 0.0000966; // API GW + Lambdas + SNS + SQS + DynamoDB + S3 + egress

const PROXY = {
  direct: { label: "Direct (no proxy)", perScrape: 0 },
  datacenter: { label: "Datacenter proxy", perScrape: 0.00073 }, // ~1.5MB @ $0.50/GB
  residential: { label: "Residential proxy", perScrape: 0.0044 }, // ~1.5MB @ $3.00/GB
};

const SCRAPEFLOW = [
  { name: "Free", base: 0, included: 2000, overage: null },
  { name: "Developer", base: 9, included: 25000, overage: 0.7 },
  { name: "Pro", base: 39, included: 250000, overage: 0.45 },
  { name: "Growth", base: 129, included: 1000000, overage: 0.3 },
];

const CONTEXT = [
  { name: "Free", base: 0, included: 1000, overage: null },
  { name: "Developer", base: 19, included: 7500, overage: 2.2 },
  { name: "Pro", base: 99, included: 125000, overage: 1.8 },
  { name: "Growth", base: 299, included: 500000, overage: 1.4 },
];

function bestPrice(pages, plans) {
  let best = Infinity;
  let bestName = "";
  for (const p of plans) {
    let cost;
    if (pages <= p.included) cost = p.base;
    else if (p.overage == null) continue; // plan can't serve overage
    else cost = p.base + ((pages - p.included) / 1000) * p.overage;
    if (cost < best) {
      best = cost;
      bestName = p.name;
    }
  }
  return { cost: best, plan: bestName };
}

const fmt = (n) =>
  n >= 100 ? `$${n.toFixed(0)}` : `$${n.toFixed(2)}`;

export default function CostCalculator() {
  const [pages, setPages] = useState(100000);
  const [proxy, setProxy] = useState("direct");

  const r = useMemo(() => {
    const awsPerScrape = INFRA_PER_SCRAPE + PROXY[proxy].perScrape;
    const awsMonthly = awsPerScrape * pages;
    const sf = bestPrice(pages, SCRAPEFLOW);
    const cx = bestPrice(pages, CONTEXT);
    const savings = cx.cost - sf.cost;
    const savingsPct = cx.cost > 0 ? (savings / cx.cost) * 100 : 0;
    const margin = sf.cost > 0 ? ((sf.cost - awsMonthly) / sf.cost) * 100 : 0;
    return { awsPerScrape, awsMonthly, sf, cx, savings, savingsPct, margin };
  }, [pages, proxy]);

  return (
    <div className="mt-5 rounded-2xl border border-neutral-200 bg-neutral-50/60 p-6">
      <div className="grid gap-6 md:grid-cols-2">
        <div>
          <label className="text-sm font-medium">
            Pages scraped / month:{" "}
            <span className="font-mono text-brand-700">
              {pages.toLocaleString()}
            </span>
          </label>
          <input
            type="range"
            min="1000"
            max="1000000"
            step="1000"
            value={pages}
            onChange={(e) => setPages(Number(e.target.value))}
            className="mt-3 w-full accent-brand-600"
          />
          <div className="mt-1 flex justify-between text-xs text-ink-muted">
            <span>1K</span>
            <span>1M</span>
          </div>
        </div>

        <div>
          <label className="text-sm font-medium">Proxy mode</label>
          <div className="mt-3 flex flex-col gap-2">
            {Object.entries(PROXY).map(([k, v]) => (
              <button
                key={k}
                onClick={() => setProxy(k)}
                className={`flex items-center justify-between rounded-lg border px-3 py-2 text-sm transition-colors ${
                  proxy === k
                    ? "border-brand-300 bg-white font-medium text-brand-700"
                    : "border-neutral-200 bg-white/60 text-ink-soft hover:border-neutral-300"
                }`}
              >
                <span>{v.label}</span>
                <span className="font-mono text-xs text-ink-muted">
                  ${v.perScrape.toFixed(5)}/scrape
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-neutral-200 bg-white p-4">
          <p className="text-xs text-ink-muted">AWS cost to run</p>
          <p className="mt-1 text-2xl font-bold">{fmt(r.awsMonthly)}</p>
          <p className="mt-1 text-xs text-ink-muted">
            ${r.awsPerScrape.toFixed(5)} / scrape
          </p>
        </div>
        <div className="rounded-xl border border-brand-200 bg-brand-50 p-4">
          <p className="text-xs text-brand-700">ScrapeFlow price ({r.sf.plan})</p>
          <p className="mt-1 text-2xl font-bold text-brand-700">
            {fmt(r.sf.cost)}
          </p>
          <p className="mt-1 text-xs text-brand-700/70">
            {r.margin > 5
              ? `~${r.margin.toFixed(0)}% gross margin`
              : r.margin >= 0
              ? "near break-even"
              : "below cost at this proxy tier"}
          </p>
        </div>
        <div className="rounded-xl border border-neutral-200 bg-white p-4">
          <p className="text-xs text-ink-muted">Context.dev price ({r.cx.plan})</p>
          <p className="mt-1 text-2xl font-bold text-ink-muted">
            {fmt(r.cx.cost)}
          </p>
          <p className="mt-1 text-xs text-ink-muted">list pricing</p>
        </div>
      </div>

      <div className="mt-3 rounded-xl bg-ink p-4 text-center text-white">
        <span className="text-sm text-white/70">You save with ScrapeFlow: </span>
        <span className="text-lg font-bold">
          {fmt(Math.max(0, r.savings))} / mo
        </span>
        {r.savingsPct > 0 && (
          <span className="ml-2 rounded-full bg-white/15 px-2 py-0.5 text-xs font-semibold">
            {r.savingsPct.toFixed(0)}% cheaper
          </span>
        )}
      </div>

      <p className="mt-3 text-xs text-ink-muted">
        Estimates use public AWS on-demand rates (us-east-1) and list prices.
        Actual proxy cost depends on page size and provider; direct fetches carry
        no bandwidth surcharge.
      </p>
    </div>
  );
}
