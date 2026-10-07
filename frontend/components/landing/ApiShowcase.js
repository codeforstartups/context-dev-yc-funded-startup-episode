"use client";

import { useState } from "react";

const FEATURES = [
  {
    id: "scrape",
    icon: "✳",
    title: "Scrape anything",
    desc: "Get Markdown, HTML, screenshots, images, or structured fields from any URL.",
    code: `import ScrapeFlow from 'scrapeflow';

const client = new ScrapeFlow({ apiKey: 'YOUR_API_KEY' });

const page = await client.web.scrape({
  url: 'https://linear.app',
  formats: {
    markdown: true,
    html: true,
    screenshot: true,
  },
  sharedParams: { mainContentOnly: true },
});

console.log(page.markdown.data);
console.log(page.screenshot.data);`,
  },
  {
    id: "answers",
    icon: "🌐",
    title: "Answers from the web",
    desc: "Ask a research question and get structured answers with source URLs.",
    code: `const res = await client.web.answers({
  query: 'What are Linear\\'s main product features?',
  format: 'json',
});

console.log(res.answer);
// { features: ['Issues', 'Projects', 'Roadmaps'] }
console.log(res.sources);
// ['linear.app', 'linear.app/features']`,
  },
  {
    id: "map",
    icon: "◈",
    title: "Map domains",
    desc: "Discover page URLs across a domain, with titles and descriptions when available.",
    code: `const map = await client.web.map({
  url: 'https://vercel.com',
  includeSubdomains: true,
  limit: 5000,
});

console.log(map.urls.length); // 4213`,
  },
  {
    id: "brand",
    icon: "◐",
    title: "Retrieve brand data",
    desc: "Get the company profile and the website's design system from one domain.",
    code: `const brand = await client.brand.get({
  domain: 'notion.com',
});

console.log(brand.colors); // ['#000000', '#ffffff']
console.log(brand.logo);   // hosted svg url`,
  },
  {
    id: "styleguide",
    icon: "❖",
    title: "Extract style guide",
    desc: "Extract a website's colors, typography, spacing, shadows, and component styles.",
    code: `const style = await client.brand.styleguide({
  url: 'https://stripe.com',
});

console.log(style.typography);
console.log(style.spacingScale);`,
  },
  {
    id: "batches",
    icon: "▤",
    title: "Run batches",
    desc: "Scrape thousands of URLs or crawl a site in the background with one batch job.",
    code: `const batch = await client.batches.create({
  urls: bigUrlList, // up to 25,000
  formats: { markdown: true },
});

const done = await batch.wait();
console.log(done.results.length);`,
  },
  {
    id: "monitors",
    icon: "◉",
    title: "Create monitors",
    desc: "Watch pages for changes on a schedule and send updates to your webhook.",
    code: `await client.monitors.create({
  url: 'https://example.com/pricing',
  everyHours: 6,
  webhook: 'https://api.acme.com/hooks/sf',
});`,
  },
];

export default function ApiShowcase() {
  const [active, setActive] = useState("scrape");
  const feat = FEATURES.find((f) => f.id === active);

  return (
    <section className="container-x py-20">
      <div className="text-center">
        <h2 className="text-4xl font-bold tracking-tight sm:text-5xl">
          The <span className="font-mono text-brand-600">{"{APIs}"}</span>{" "}
          powering your next feature
        </h2>
        <p className="mx-auto mt-4 max-w-2xl text-lg text-ink-soft">
          Get answers from the web, scrape and map websites, retrieve brand data
          and style guides, run batches, and monitor changes through one API.
        </p>
      </div>

      <div className="mt-12 grid gap-6 lg:grid-cols-[360px_1fr]">
        <div className="flex flex-col gap-1">
          {FEATURES.map((f) => (
            <button
              key={f.id}
              onClick={() => setActive(f.id)}
              className={`rounded-xl border p-4 text-left transition-colors ${
                active === f.id
                  ? "border-brand-200 bg-white shadow-card"
                  : "border-transparent hover:bg-white"
              }`}
            >
              <div className="flex items-center gap-2 font-semibold text-ink">
                <span className="text-brand-600">{f.icon}</span>
                {f.title}
              </div>
              <p className="mt-1 text-sm text-ink-muted">{f.desc}</p>
            </button>
          ))}
        </div>

        <div className="rounded-3xl bg-gradient-to-br from-brand-500 to-brand-700 p-3 shadow-soft">
          <div className="overflow-hidden rounded-2xl bg-[#0b0b12]">
            <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
              <div className="flex items-center gap-2 font-mono text-xs text-white/70">
                <span className="text-brand-400">{feat.icon}</span>
                {feat.title}
              </div>
              <span className="rounded-md bg-white/10 px-2 py-1 text-[11px] text-white/70">
                ⬡ Try in Cursor ▾
              </span>
            </div>
            <pre className="code-scroll overflow-x-auto px-5 py-5 font-mono text-[13px] leading-6 text-white/90">
              {feat.code}
            </pre>
          </div>
        </div>
      </div>
    </section>
  );
}
