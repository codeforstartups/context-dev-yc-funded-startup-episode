import { H2, P, Code, CodeBlock, Callout } from "@/components/docs/DocsUI";

export const metadata = { title: "Python SDK — ScrapeFlow Docs" };

export default function PythonSdk() {
  return (
    <>
      <p className="text-sm font-semibold text-brand-600">SDKs</p>
      <h1 className="mt-2 text-4xl font-bold tracking-tight">Python</h1>
      <p className="mt-4 text-lg text-ink-soft">
        The official <Code>scrapeflow</Code> package for Python 3.9+. Sync and
        async clients, typed models, and first-class support for pandas and
        vector stores.
      </p>

      <H2 id="install">Install</H2>
      <CodeBlock lang="bash" code={`pip install scrapeflow
# or: uv add scrapeflow`} />

      <H2 id="initialize">Initialize</H2>
      <CodeBlock
        lang="python"
        filename="client.py"
        code={`import os
from scrapeflow import ScrapeFlow

client = ScrapeFlow(
    api_key=os.environ["SCRAPEFLOW_API_KEY"],
    # base_url defaults to https://api.scrapeflow.dev
    max_retries=3,
    timeout=60,
)`}
      />

      <H2 id="usage">Usage</H2>
      <CodeBlock
        lang="python"
        code={`# Scrape
page = client.web.scrape(
    url="https://linear.app",
    formats={"markdown": True, "json": True},
    json_schema={"title": "string", "pricing_tiers": "string[]"},
)

# Search
hits = client.web.search(query="vector databases", limit=10)

# Answers
research = client.web.answers(query="Who founded Vercel?")

# Brand
brand = client.brand.get(domain="notion.com")

# Async jobs: crawl + batches
crawl = client.web.crawl(url="https://docs.stripe.com", limit=500)
result = client.jobs.wait(crawl.job_id)`}
      />

      <H2 id="async">Async client</H2>
      <CodeBlock
        lang="python"
        code={`import asyncio
from scrapeflow import AsyncScrapeFlow

async def main():
    client = AsyncScrapeFlow(api_key=os.environ["SCRAPEFLOW_API_KEY"])
    page = await client.web.scrape(url="https://linear.app")
    print(page.data.markdown)

asyncio.run(main())`}
      />

      <H2 id="errors">Error handling</H2>
      <CodeBlock
        lang="python"
        code={`from scrapeflow import ScrapeFlowError, RateLimitError

try:
    client.web.scrape(url=url)
except RateLimitError as e:
    time.sleep(e.retry_after)
except ScrapeFlowError as e:
    print(e.status, e.code, e.message)`}
      />

      <Callout type="info">
        Both clients retry <Code>429</Code> and <Code>5xx</Code> with exponential
        backoff. Use <Code>client.batches.create(...).to_dataframe()</Code> to
        load results straight into pandas.
      </Callout>
    </>
  );
}
