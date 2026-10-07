"use client";

import Link from "next/link";
import { useState } from "react";

const TABS = [
  { id: "scrape", label: "Scrape Anything", icon: "▤", placeholder: "https://example.com/pricing" },
  { id: "search", label: "Search", icon: "⌕", placeholder: "Search the web for AI infra startups" },
  { id: "research", label: "Research", icon: "❖", placeholder: "Tell me everything about linear.app" },
  { id: "crawl", label: "Crawl", icon: "⛓", placeholder: "Crawl docs.stripe.com (max 500 pages)" },
  { id: "map", label: "Map", icon: "◈", placeholder: "Map all URLs on vercel.com" },
  { id: "brand", label: "Brand", icon: "◐", placeholder: "Get brand data for notion.com" },
];

export default function Hero() {
  const [active, setActive] = useState("scrape");
  const tab = TABS.find((t) => t.id === active);

  return (
    <section className="relative overflow-hidden">
      <div className="pointer-events-none absolute inset-0 grid-backdrop" />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[520px] bg-gradient-to-b from-brand-50/70 to-transparent" />

      <div className="container-x relative pt-16 pb-20 text-center sm:pt-20">
        <div className="mx-auto mb-6 inline-flex animate-fade-up items-center gap-2 rounded-full border border-brand-200 bg-brand-50 px-3.5 py-1.5 text-sm font-medium text-brand-700">
          <span className="flex h-2 w-2 rounded-full bg-brand-500" />
          Serverless pricing — pay per request, no idle cost
        </div>

        <h1 className="mx-auto max-w-4xl text-5xl font-bold leading-[1.05] tracking-tight sm:text-6xl md:text-7xl animate-fade-up">
          The web <span className="font-mono text-brand-600">{"{context}"}</span>{" "}
          <br className="hidden sm:block" />
          API for <span className="text-brand-600">agents</span>
        </h1>

        <p className="mx-auto mt-6 max-w-2xl text-lg text-ink-soft animate-fade-up">
          One serverless API for agents to scrape, search, monitor, and collect
          data from the web — up to 80% cheaper.
        </p>

        <div className="mt-9 flex flex-wrap items-center justify-center gap-3 animate-fade-up">
          <Link href="/signup" className="btn-dark px-6 py-3 text-base">
            Start for free
          </Link>
          <Link
            href="#agentic-setup"
            className="btn-light px-6 py-3 text-base"
          >
            Onboard your agent ✳ ◍ ◈
          </Link>
        </div>

        {/* Interactive search box */}
        <div className="mx-auto mt-12 max-w-3xl rounded-2xl border border-neutral-200 bg-white/80 p-3 shadow-soft backdrop-blur animate-fade-up">
          <div className="flex flex-wrap items-center gap-1 rounded-xl">
            {TABS.map((t) => (
              <button
                key={t.id}
                onClick={() => setActive(t.id)}
                className={`inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  active === t.id
                    ? "bg-brand-600 text-white shadow-sm"
                    : "text-ink-muted hover:bg-neutral-100"
                }`}
              >
                <span className="text-xs">{t.icon}</span>
                {t.label}
              </button>
            ))}
          </div>

          <div className="mt-3 flex items-center gap-2 rounded-xl bg-neutral-100 p-2">
            <input
              value=""
              readOnly
              placeholder={tab.placeholder}
              className="w-full bg-transparent px-3 py-3 text-sm text-ink placeholder:text-ink-muted focus:outline-none"
            />
            <button className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand-600 text-white transition-colors hover:bg-brand-700">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                <path
                  d="M5 12h14M13 6l6 6-6 6"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          </div>
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-center gap-x-8 gap-y-3 text-sm text-ink-muted animate-fade-up">
          <span>SOC 2 Type II</span>
          <span className="h-1 w-1 rounded-full bg-neutral-300" />
          <span>99.9% uptime</span>
          <span className="h-1 w-1 rounded-full bg-neutral-300" />
          <span>Built on AWS serverless</span>
        </div>
      </div>
    </section>
  );
}
