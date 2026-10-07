"use client";

import { useState } from "react";

const FORMATS = {
  Markdown: `# Web data API for AI agents

Web scraping, data, and search
infrastructure for AI products.

## Products
- Scrape, answers, and brand data
- Map, batches, and monitors`,
  JSON: `{
  "url": "https://scrapeflow.dev",
  "title": "Web data API for AI agents",
  "products": ["scrape", "answers", "brand"],
  "credits_used": 1,
  "status": 200
}`,
  Screenshot: "🖼  Full-page or viewport PNG returned as bytes or a hosted URL.",
  Brand: `{
  "name": "ScrapeFlow",
  "colors": ["#2563eb", "#0a0a0a"],
  "logo": "scrapeflow.svg",
  "industry": "Developer Tools"
}`,
  Styleguide: `--color-primary: #2563eb;
--font-heading: Inter;
--radius: 16px;
--shadow: 0 8px 24px rgba(0,0,0,.06);`,
  Answers: `{
  "answer": "ScrapeFlow is a serverless web data API.",
  "sources": ["scrapeflow.dev", "docs.scrapeflow.dev"]
}`,
};

const LINKS = [
  { title: "Scrape anything", desc: "Clean content from any URL." },
  { title: "Retrieve brand data", desc: "Logos, colors, and company data." },
  { title: "Run batches", desc: "Scrape thousands of URLs." },
  { title: "Create monitors", desc: "Watch pages for changes." },
];

export default function WebData() {
  const [format, setFormat] = useState("Markdown");

  return (
    <section id="products" className="container-x py-20">
      <div className="grid items-center gap-12 lg:grid-cols-2">
        <div>
          <h2 className="text-4xl font-bold tracking-tight sm:text-5xl">
            Web data your
            <br />
            <span className="text-brand-600">product can use.</span>
          </h2>
          <p className="mt-5 max-w-md text-lg text-ink-soft">
            Get clean content, sourced answers, and brand data from the web.
          </p>
          <a
            href="#products"
            className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-600 hover:text-brand-700"
          >
            Explore the APIs
            <span aria-hidden>→</span>
          </a>
        </div>

        <div className="rounded-3xl bg-gradient-to-br from-brand-500 to-brand-700 p-3 shadow-soft">
          <div className="rounded-2xl bg-white">
            <div className="flex items-center justify-between border-b border-neutral-100 px-4 py-3">
              <div className="flex items-center gap-2 text-xs text-ink-muted">
                <span>🌐</span>
                <span className="font-mono">https://scrapeflow.dev</span>
              </div>
              <span className="text-ink-muted">⧉</span>
            </div>
            <div className="flex flex-wrap gap-1 border-b border-neutral-100 px-3 py-2">
              {Object.keys(FORMATS).map((f) => (
                <button
                  key={f}
                  onClick={() => setFormat(f)}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                    format === f
                      ? "bg-brand-50 text-brand-700"
                      : "text-ink-muted hover:bg-neutral-100"
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
            <pre className="code-scroll overflow-x-auto px-5 py-4 font-mono text-[13px] leading-6 text-ink-soft">
              {FORMATS[format]}
            </pre>
          </div>
        </div>
      </div>

      <div className="mt-14 grid gap-8 border-t border-neutral-200 pt-10 sm:grid-cols-2 lg:grid-cols-4">
        {LINKS.map((l) => (
          <div key={l.title}>
            <a
              href="#products"
              className="inline-flex items-center gap-1.5 font-semibold text-ink hover:text-brand-600"
            >
              {l.title} <span className="text-brand-600" aria-hidden>→</span>
            </a>
            <p className="mt-1.5 text-sm text-ink-muted">{l.desc}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
