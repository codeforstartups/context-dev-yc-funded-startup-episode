import { H2, P, Code, CodeBlock, Callout } from "@/components/docs/DocsUI";

export const metadata = { title: "JavaScript SDK — ScrapeFlow Docs" };

export default function JsSdk() {
  return (
    <>
      <p className="text-sm font-semibold text-brand-600">SDKs</p>
      <h1 className="mt-2 text-4xl font-bold tracking-tight">
        JavaScript / TypeScript
      </h1>
      <p className="mt-4 text-lg text-ink-soft">
        The official <Code>scrapeflow</Code> package for Node.js and the browser
        (server-side). Fully typed, tree-shakeable, zero required config beyond a
        key.
      </p>

      <H2 id="install">Install</H2>
      <CodeBlock lang="bash" code={`npm install scrapeflow`} />

      <H2 id="initialize">Initialize</H2>
      <CodeBlock
        lang="ts"
        filename="client.ts"
        code={`import ScrapeFlow from "scrapeflow";

export const client = new ScrapeFlow({
  apiKey: process.env.SCRAPEFLOW_API_KEY!,
  // baseUrl defaults to https://api.scrapeflow.dev
  maxRetries: 3,        // retries 429/5xx with backoff
  timeout: 60_000,      // ms
});`}
      />

      <H2 id="usage">Usage</H2>
      <CodeBlock
        lang="ts"
        code={`// Scrape
const page = await client.web.scrape({
  url: "https://linear.app",
  formats: { markdown: true, json: true },
  jsonSchema: { title: "string", pricingTiers: "string[]" },
});

// Search
const hits = await client.web.search({ query: "vector databases", limit: 10 });

// Answers
const research = await client.web.answers({ query: "Who founded Vercel?" });

// Brand
const brand = await client.brand.get({ domain: "notion.com" });

// Async: crawl + batches
const crawl = await client.web.crawl({ url: "https://docs.stripe.com", limit: 500 });
const result = await client.jobs.wait(crawl.job_id);`}
      />

      <H2 id="errors">Error handling</H2>
      <CodeBlock
        lang="ts"
        code={`import { ScrapeFlowError, RateLimitError } from "scrapeflow";

try {
  await client.web.scrape({ url });
} catch (err) {
  if (err instanceof RateLimitError) {
    // retry after err.retryAfter seconds
  } else if (err instanceof ScrapeFlowError) {
    console.error(err.status, err.code, err.message);
  }
}`}
      />

      <Callout type="info">
        The SDK retries <Code>429</Code> and <Code>5xx</Code> automatically with
        exponential backoff (configurable via <Code>maxRetries</Code>). Failed
        requests never consume credits.
      </Callout>

      <H2 id="streaming">Batch helpers</H2>
      <CodeBlock
        lang="ts"
        code={`const batch = await client.batches.create({ urls, formats: { markdown: true } });

// Await completion, or stream results as they land:
for await (const item of batch.stream()) {
  console.log(item.url, item.data.markdown);
}`}
      />
    </>
  );
}
