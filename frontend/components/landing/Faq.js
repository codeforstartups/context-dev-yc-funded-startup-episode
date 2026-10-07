"use client";

import { useState } from "react";

const FAQS = [
  {
    q: "Is there a free tier?",
    a: "Yes. The Free tier includes 1,000 credits per month so you can explore every API and test your first ideas — no credit card required.",
  },
  {
    q: "How do API credits work?",
    a: "Each API call consumes credits based on the operation. A simple scrape is 1 credit; heavier operations like Answers or Crawl cost more. Credits reset monthly.",
  },
  {
    q: "Which plan should I choose?",
    a: "Start on Free to prototype, move to Developer ($19) for side projects, and upgrade to Pro or Growth as your production traffic grows.",
  },
  {
    q: "Do you offer discounts for startups or nonprofits?",
    a: "Yes — early-stage startups, indie developers, and registered nonprofits qualify for extra credits and discounted plans. Reach out to sales.",
  },
  {
    q: "What are the rate limits, and how can I increase them?",
    a: "Rate limits scale with your plan, from 30 req/min on Free to 600 req/min on Growth. Enterprise plans get custom limits.",
  },
  {
    q: "What's the difference between API credits and Logo Link?",
    a: "API credits power scrape, search, and data calls. Logo Link is a separate one-line image embed with its own quota that serves logos over our CDN.",
  },
  {
    q: "Am I billed for failed requests?",
    a: "No. You are only charged credits for successful (2xx) responses. Failed and rate-limited requests are never billed.",
  },
  {
    q: "What happens when my API credits run out?",
    a: "On metered plans, overage is billed per 1,000 credits. On Free, requests are paused until the next monthly reset or an upgrade.",
  },
  {
    q: "What SDKs are available?",
    a: "Official SDKs for TypeScript/JavaScript, Python, and Go, plus a REST API and an MCP server for agent frameworks.",
  },
  {
    q: "How can my agent sign up?",
    a: "Point your coding agent at our agent-quickstart doc. It handles signup, verifies email, and provisions an API key automatically.",
  },
];

function Item({ q, a }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="rounded-xl border border-neutral-200 bg-white">
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
      >
        <span className="font-semibold text-ink">{q}</span>
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-neutral-100 text-lg text-ink-soft">
          {open ? "−" : "+"}
        </span>
      </button>
      {open && <p className="px-5 pb-5 text-ink-soft">{a}</p>}
    </div>
  );
}

export default function Faq() {
  return (
    <section id="faq" className="container-x py-20">
      <h2 className="text-4xl font-bold tracking-tight sm:text-5xl">
        Frequently asked <span className="text-brand-600">questions</span>
      </h2>
      <p className="mt-4 max-w-xl text-lg text-ink-soft">
        Everything you need to know about integrating and scaling with
        ScrapeFlow.
      </p>

      <div className="mt-10 grid gap-3 md:grid-cols-2">
        {FAQS.map((f) => (
          <Item key={f.q} {...f} />
        ))}
      </div>
    </section>
  );
}
