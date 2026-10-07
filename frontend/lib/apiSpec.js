// Single source of truth for the ScrapeFlow API.
// Powers the docs pages today; will generate the Python + npm SDKs later.

export const BASE_URL = "https://api.scrapeflow.dev";

export const ENDPOINTS = [
  {
    id: "scrape",
    name: "Scrape",
    method: "POST",
    path: "/v1/web/scrape",
    credits: "1 credit (+1 per extra format)",
    summary: "Turn any URL into Markdown, HTML, structured JSON, or a screenshot.",
    description:
      "Fetches a page with JavaScript rendering and managed proxies, then returns the formats you ask for. Use `formats` to request one or many outputs in a single call.",
    params: [
      { name: "url", type: "string", required: true, desc: "The absolute URL to scrape." },
      { name: "formats", type: "object", required: false, desc: "Any of markdown, html, rawHtml, links, screenshot, json (all boolean). Defaults to { markdown: true }." },
      { name: "onlyMainContent", type: "boolean", required: false, desc: "Strip nav, footers, and boilerplate. Default true." },
      { name: "waitFor", type: "number", required: false, desc: "Milliseconds to wait after load for dynamic content." },
      { name: "jsonSchema", type: "object", required: false, desc: "JSON schema for structured extraction when formats.json is true." },
    ],
    returns: `{
  "success": true,
  "credits_used": 1,
  "data": {
    "url": "https://linear.app",
    "markdown": "# Linear\\nThe issue tracking tool built for...",
    "metadata": { "title": "Linear", "statusCode": 200, "language": "en" }
  }
}`,
    examples: {
      curl: `curl -X POST ${"$"}{SCRAPEFLOW_API_URL}/v1/web/scrape \\
  -H "Authorization: Bearer $SCRAPEFLOW_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{ "url": "https://linear.app", "formats": { "markdown": true } }'`,
      node: `import ScrapeFlow from "scrapeflow";

const client = new ScrapeFlow({ apiKey: process.env.SCRAPEFLOW_API_KEY });

const page = await client.web.scrape({
  url: "https://linear.app",
  formats: { markdown: true, screenshot: true },
});

console.log(page.data.markdown);`,
      python: `from scrapeflow import ScrapeFlow

client = ScrapeFlow(api_key=os.environ["SCRAPEFLOW_API_KEY"])

page = client.web.scrape(
    url="https://linear.app",
    formats={"markdown": True, "screenshot": True},
)

print(page.data.markdown)`,
    },
  },
  {
    id: "search",
    name: "Search",
    method: "POST",
    path: "/v1/web/search",
    credits: "2 credits",
    summary: "Search the web and get ranked results with titles and snippets.",
    description:
      "Runs a web search and returns structured results. Optionally scrape each result in the same call by passing `scrapeResults: true`.",
    params: [
      { name: "query", type: "string", required: true, desc: "The search query." },
      { name: "limit", type: "number", required: false, desc: "Max results to return (1–50). Default 10." },
      { name: "scrapeResults", type: "boolean", required: false, desc: "Also scrape each result to Markdown. Adds 1 credit per result." },
    ],
    returns: `{
  "success": true,
  "credits_used": 2,
  "results": [
    { "title": "Linear", "url": "https://linear.app", "snippet": "The issue tracking tool..." },
    { "title": "Linear Docs", "url": "https://linear.app/docs", "snippet": "Get started with..." }
  ]
}`,
    examples: {
      curl: `curl -X POST ${"$"}{SCRAPEFLOW_API_URL}/v1/web/search \\
  -H "Authorization: Bearer $SCRAPEFLOW_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{ "query": "best issue tracker for startups", "limit": 5 }'`,
      node: `const res = await client.web.search({
  query: "best issue tracker for startups",
  limit: 5,
});

console.log(res.results);`,
      python: `res = client.web.search(
    query="best issue tracker for startups",
    limit=5,
)

print(res.results)`,
    },
  },
  {
    id: "answers",
    name: "Answers",
    method: "POST",
    path: "/v1/web/answers",
    credits: "5 credits",
    summary: "Ask a research question and get a sourced, structured answer.",
    description:
      "Runs multi-step web research and returns a synthesized answer with the source URLs it used. Pass a `schema` to shape the answer into your own JSON.",
    params: [
      { name: "query", type: "string", required: true, desc: "The research question." },
      { name: "schema", type: "object", required: false, desc: "JSON schema to structure the answer." },
      { name: "maxSources", type: "number", required: false, desc: "How many sources to consult. Default 8." },
    ],
    returns: `{
  "success": true,
  "credits_used": 5,
  "answer": "Linear's core features are Issues, Projects, and Roadmaps.",
  "sources": ["https://linear.app", "https://linear.app/features"]
}`,
    examples: {
      curl: `curl -X POST ${"$"}{SCRAPEFLOW_API_URL}/v1/web/answers \\
  -H "Authorization: Bearer $SCRAPEFLOW_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{ "query": "What are Linear's main product features?" }'`,
      node: `const res = await client.web.answers({
  query: "What are Linear's main product features?",
});

console.log(res.answer, res.sources);`,
      python: `res = client.web.answers(
    query="What are Linear's main product features?",
)

print(res.answer, res.sources)`,
    },
  },
  {
    id: "crawl",
    name: "Crawl",
    method: "POST",
    path: "/v1/web/crawl",
    credits: "1 credit per page crawled",
    summary: "Crawl an entire site and return every page in the format you choose.",
    description:
      "Starts an async crawl job. Poll the returned `job_id` or set a `webhook` to receive results when the crawl finishes. Runs on SQS-backed workers.",
    params: [
      { name: "url", type: "string", required: true, desc: "The root URL to crawl." },
      { name: "limit", type: "number", required: false, desc: "Max pages to crawl. Default 100." },
      { name: "includePaths", type: "string[]", required: false, desc: "Only crawl paths matching these globs." },
      { name: "webhook", type: "string", required: false, desc: "URL to POST results to when the job completes." },
    ],
    returns: `{ "success": true, "job_id": "job_a1b2c3", "status": "queued" }`,
    examples: {
      curl: `curl -X POST ${"$"}{SCRAPEFLOW_API_URL}/v1/web/crawl \\
  -H "Authorization: Bearer $SCRAPEFLOW_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{ "url": "https://docs.stripe.com", "limit": 500 }'`,
      node: `const job = await client.web.crawl({
  url: "https://docs.stripe.com",
  limit: 500,
});

const result = await client.jobs.wait(job.job_id);
console.log(result.pages.length);`,
      python: `job = client.web.crawl(url="https://docs.stripe.com", limit=500)

result = client.jobs.wait(job.job_id)
print(len(result.pages))`,
    },
  },
  {
    id: "map",
    name: "Map",
    method: "POST",
    path: "/v1/web/map",
    credits: "1 credit",
    summary: "Discover every URL on a domain, fast.",
    description:
      "Returns a list of URLs for a domain with titles and descriptions where available. Great for seeding a crawl or a batch.",
    params: [
      { name: "url", type: "string", required: true, desc: "The domain or URL to map." },
      { name: "includeSubdomains", type: "boolean", required: false, desc: "Include subdomains. Default false." },
      { name: "limit", type: "number", required: false, desc: "Max URLs to return. Default 5000." },
    ],
    returns: `{
  "success": true,
  "credits_used": 1,
  "urls": ["https://vercel.com", "https://vercel.com/docs", "..."]
}`,
    examples: {
      curl: `curl -X POST ${"$"}{SCRAPEFLOW_API_URL}/v1/web/map \\
  -H "Authorization: Bearer $SCRAPEFLOW_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{ "url": "https://vercel.com", "limit": 2000 }'`,
      node: `const map = await client.web.map({ url: "https://vercel.com" });
console.log(map.urls.length);`,
      python: `map = client.web.map(url="https://vercel.com")
print(len(map.urls))`,
    },
  },
  {
    id: "brand",
    name: "Brand",
    method: "GET",
    path: "/v1/brand",
    credits: "2 credits",
    summary: "Resolve a domain into a typed brand + company profile.",
    description:
      "Returns the company profile, logos, brand colors, and design tokens for a domain. Ideal for autofilling onboarding forms and enriching CRM records.",
    params: [
      { name: "domain", type: "string", required: true, desc: "The company domain, e.g. notion.com (query param)." },
    ],
    returns: `{
  "success": true,
  "credits_used": 2,
  "data": {
    "name": "Notion",
    "domain": "notion.com",
    "industry": "Software (B2B)",
    "colors": ["#000000", "#ffffff"],
    "logo": "https://cdn.scrapeflow.dev/logo/notion.com"
  }
}`,
    examples: {
      curl: `curl "${"$"}{SCRAPEFLOW_API_URL}/v1/brand?domain=notion.com" \\
  -H "Authorization: Bearer $SCRAPEFLOW_API_KEY"`,
      node: `const brand = await client.brand.get({ domain: "notion.com" });
console.log(brand.data.colors);`,
      python: `brand = client.brand.get(domain="notion.com")
print(brand.data.colors)`,
    },
  },
  {
    id: "batches",
    name: "Batches",
    method: "POST",
    path: "/v1/batches",
    credits: "1 credit per URL",
    summary: "Scrape thousands of URLs in one background job.",
    description:
      "Submit a large list of URLs and one set of formats. Runs through the SNS → SQS fan-out and returns a single dataset when complete. Poll or use a webhook.",
    params: [
      { name: "urls", type: "string[]", required: true, desc: "Up to 25,000 URLs." },
      { name: "formats", type: "object", required: false, desc: "Formats applied to every URL." },
      { name: "webhook", type: "string", required: false, desc: "URL to notify on completion." },
    ],
    returns: `{ "success": true, "batch_id": "batch_9f2a", "status": "running", "total": 25000 }`,
    examples: {
      curl: `curl -X POST ${"$"}{SCRAPEFLOW_API_URL}/v1/batches \\
  -H "Authorization: Bearer $SCRAPEFLOW_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{ "urls": ["https://a.com", "https://b.com"], "formats": { "markdown": true } }'`,
      node: `const batch = await client.batches.create({
  urls: bigUrlList,
  formats: { markdown: true },
});

const done = await batch.wait();
console.log(done.results.length);`,
      python: `batch = client.batches.create(
    urls=big_url_list,
    formats={"markdown": True},
)

done = batch.wait()
print(len(done.results))`,
    },
  },
  {
    id: "monitors",
    name: "Monitors",
    method: "POST",
    path: "/v1/monitors",
    credits: "1 credit per check",
    summary: "Watch a page for changes on a schedule.",
    description:
      "Creates a scheduled monitor (backed by EventBridge). When the page changes, ScrapeFlow POSTs a diff to your webhook. Track pricing, docs, and competitor pages.",
    params: [
      { name: "url", type: "string", required: true, desc: "The URL to watch." },
      { name: "everyHours", type: "number", required: true, desc: "Check interval in hours." },
      { name: "webhook", type: "string", required: true, desc: "URL to POST change events to." },
      { name: "selector", type: "string", required: false, desc: "Only watch a CSS selector's content." },
    ],
    returns: `{ "success": true, "monitor_id": "mon_7c1b", "status": "active" }`,
    examples: {
      curl: `curl -X POST ${"$"}{SCRAPEFLOW_API_URL}/v1/monitors \\
  -H "Authorization: Bearer $SCRAPEFLOW_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{ "url": "https://example.com/pricing", "everyHours": 6, "webhook": "https://api.acme.com/hooks/sf" }'`,
      node: `await client.monitors.create({
  url: "https://example.com/pricing",
  everyHours: 6,
  webhook: "https://api.acme.com/hooks/sf",
});`,
      python: `client.monitors.create(
    url="https://example.com/pricing",
    every_hours=6,
    webhook="https://api.acme.com/hooks/sf",
)`,
    },
  },
];

export function getEndpoint(id) {
  return ENDPOINTS.find((e) => e.id === id);
}
