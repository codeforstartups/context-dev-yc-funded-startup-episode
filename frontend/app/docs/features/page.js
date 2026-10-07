import { H2, P, Code } from "@/components/docs/DocsUI";

export const metadata = { title: "Feature list (SDK spec) — ScrapeFlow Docs" };

const GROUPS = [
  {
    title: "Data APIs (client resources)",
    subtitle: "Each maps 1:1 to an SDK method in both libraries.",
    items: [
      ["web.scrape()", "URL → Markdown, HTML, rawHtml, links, screenshot, or structured JSON."],
      ["web.search()", "Web search with ranked results; optional inline scraping."],
      ["web.answers()", "Multi-step research → sourced, schema-shaped answers."],
      ["web.crawl()", "Async full-site crawl on SQS workers; poll or webhook."],
      ["web.map()", "Discover every URL on a domain, with titles/descriptions."],
      ["brand.get()", "Domain → typed company profile, logo, colors, design tokens."],
      ["brand.styleguide()", "Extract colors, typography, spacing, shadows, components."],
      ["batches.create()", "Up to 25,000 URLs in one SNS→SQS fan-out job."],
      ["monitors.create()", "Scheduled change detection (EventBridge) with diffs."],
      ["workflows.run()", "Chain scrape → enrich → deliver pipelines."],
      ["jobs.get() / jobs.wait()", "Poll or await any async job to completion."],
      ["usage.get() / cost.get()", "Credits, spend, and budget status for dashboards."],
    ],
  },
  {
    title: "Client features (both SDKs)",
    subtitle: "Parity between npm and PyPI is a release requirement.",
    items: [
      ["Bearer auth", "Key via constructor or SCRAPEFLOW_API_KEY env var."],
      ["Configurable base URL", "Point at prod, staging, or a self-hosted gateway."],
      ["Automatic retries", "Exponential backoff on 429 / 5xx, configurable maxRetries."],
      ["Timeouts", "Per-request and global timeout controls."],
      ["Typed models", "TypeScript types + Python type hints / Pydantic models."],
      ["Typed errors", "ScrapeFlowError, RateLimitError, AuthError, BudgetExceededError."],
      ["Pagination helpers", "Auto-iterate large result sets (batches, map, crawl)."],
      ["Streaming", "for-await (JS) / generators (Python) for batch results."],
      ["Idempotency keys", "Safe retries for create operations."],
      ["Webhook verification", "Helper to validate signed monitor/crawl callbacks."],
      ["Async support", "Native async client in Python; promise-based in JS."],
      ["Structured logging hooks", "Pluggable request/response logging."],
    ],
  },
  {
    title: "Developer experience",
    subtitle: "What makes teams pick and stay on the SDK.",
    items: [
      ["Zero-config quickstart", "Works with just a key; sensible defaults."],
      ["Framework recipes", "Next.js, Express, FastAPI, Django, LangChain, LlamaIndex."],
      ["pandas / DataFrame export", "batches.to_dataframe() in Python."],
      ["Vector-store adapters", "One-call push to Pinecone, pgvector, Chroma."],
      ["CLI", "scrapeflow scrape <url> for quick terminal use."],
      ["MCP server", "Expose all resources as tools to coding agents."],
      ["Semantic versioning", "Generated from lib/apiSpec.js — spec is source of truth."],
    ],
  },
];

export default function FeaturesPage() {
  return (
    <>
      <p className="text-sm font-semibold text-brand-600">Platform</p>
      <h1 className="mt-2 text-4xl font-bold tracking-tight">
        Feature list (SDK spec)
      </h1>
      <p className="mt-4 text-lg text-ink-soft">
        The capability checklist for the ScrapeFlow <Code>scrapeflow</Code> npm
        and PyPI libraries. Both ship from the same API spec, so features stay at
        parity.
      </p>

      {GROUPS.map((g) => (
        <div key={g.title}>
          <H2 id={g.title.toLowerCase().replace(/[^a-z]+/g, "-")}>{g.title}</H2>
          <P>{g.subtitle}</P>
          <div className="mt-5 overflow-hidden rounded-xl border border-neutral-200">
            <table className="w-full text-sm">
              <tbody>
                {g.items.map(([name, desc]) => (
                  <tr
                    key={name}
                    className="border-b border-neutral-100 last:border-0 align-top"
                  >
                    <td className="w-1/3 px-4 py-3 font-mono text-[13px] text-brand-700">
                      {name}
                    </td>
                    <td className="px-4 py-3 text-ink-soft">{desc}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ))}

      <H2 id="roadmap">Build order</H2>
      <ol className="mt-4 space-y-2 text-ink-soft">
        <li>1. Generate typed clients from <Code>lib/apiSpec.js</Code> (JS + Python).</li>
        <li>2. Ship <Code>scrape</Code>, <Code>search</Code>, <Code>brand</Code> (sync).</li>
        <li>3. Add async jobs: <Code>crawl</Code>, <Code>batches</Code>, <Code>monitors</Code>.</li>
        <li>4. Add retries, typed errors, streaming, pagination.</li>
        <li>5. Publish to npm + PyPI, then the CLI and MCP server.</li>
      </ol>
    </>
  );
}
