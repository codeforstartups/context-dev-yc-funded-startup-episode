# scrapeflow

Official JavaScript/TypeScript SDK for **ScrapeFlow** — the web data API for AI
agents. Scrape any URL, or run the multi-agent pipeline (supervisor → child
agents → JEV judge) to get clean, schema.org-typed JSON.

## Install

```bash
npm install scrapeflow
```

## Quickstart

```js
import ScrapeFlow from "scrapeflow";

const client = new ScrapeFlow({
  apiKey: process.env.SCRAPEFLOW_API_KEY,
  baseUrl: "http://localhost:8000", // defaults to https://api.scrapeflow.dev
});

// 1. Scrape → clean markdown (no LLM)
const page = await client.web.scrape({ url: "https://linear.app" });
console.log(page.data.markdown);

// 2. Agent pipeline → typed JSON-LD
const res = await client.web.search({ url: "https://linear.app", industry: "SaaS" });
console.log(res.structured_data); // { "@type": "Organization", ... }
console.log(res.evaluation.overall_score); // JEV quality score

// 3. Stream the pipeline step-by-step (with tokens + ₹ cost + latency)
await client.web.searchStream(
  { url: "https://www.hindustantimes.com/" },
  (ev) => {
    if (ev.type === "step") console.log(ev.label, ev.detail, ev.tokens?.cost_inr);
    if (ev.type === "done") console.log("latency:", ev.latency_ms, "ms");
  }
);
```

## API

| Method | Description |
| ------ | ----------- |
| `client.health()` | Service liveness. |
| `client.config()` | What the backend has configured. |
| `client.web.scrape({ url, formats })` | URL → markdown/html/links. No LLM. |
| `client.web.search({ url, query, industry })` | URL → agent pipeline → typed JSON-LD. |
| `client.extract({ url, industry, instructions })` | Alias of the pipeline. |
| `client.web.searchStream({ url, query, industry }, onEvent)` | Stream pipeline events (SSE). |

## Errors & retries

The client retries `429` and `5xx` with exponential backoff (`maxRetries`,
default 3). Typed errors:

```js
import { ScrapeFlowError, RateLimitError } from "scrapeflow";

try {
  await client.web.scrape({ url });
} catch (err) {
  if (err instanceof RateLimitError) { /* err.retryAfter */ }
  else if (err instanceof ScrapeFlowError) { console.error(err.status, err.code); }
}
```

## Options

```js
new ScrapeFlow({
  apiKey,            // or env SCRAPEFLOW_API_KEY
  baseUrl,           // or env SCRAPEFLOW_API_URL
  maxRetries: 3,
  timeout: 60000,    // ms
  fetch,             // custom fetch (Node <18)
});
```

MIT © ScrapeFlow
