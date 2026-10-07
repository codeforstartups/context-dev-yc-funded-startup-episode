import Link from "next/link";
import { H2, P, Code, CodeTabs, Callout } from "@/components/docs/DocsUI";

export const metadata = {
  title: "Introduction — ScrapeFlow Docs",
};

const CARDS = [
  { title: "Quickstart", desc: "Get an API key and make your first request.", href: "/docs/quickstart", icon: "⌘" },
  { title: "Agent quickstart", desc: "Paste one prompt into your coding agent to set up ScrapeFlow.", href: "/docs/quickstart", icon: "🤖" },
  { title: "API reference", desc: "Every endpoint's parameters and response fields.", href: "/docs/api/scrape", icon: "</>" },
];

export default function DocsIntro() {
  return (
    <>
      <p className="text-sm font-semibold text-brand-600">Get started</p>
      <h1 className="mt-2 text-4xl font-bold tracking-tight">
        ScrapeFlow: the web data API
      </h1>
      <p className="mt-4 text-lg text-ink-soft">
        Fast web scraping with browsers, proxies, retries, batches, and monitors
        built in — on a serverless backend that costs less to run, so it costs
        you less to use.
      </p>

      <P>
        Get data from the internet, fast. ScrapeFlow handles the scraping
        infrastructure so you can turn web pages into Markdown, structured JSON,
        screenshots, and more through one API. Start with one URL, scrape
        thousands of pages in a batch, or monitor sites for changes.
      </P>

      <Callout type="success">
        <strong>Serverless by design.</strong> Every request runs on AWS Lambda
        with managed proxies and JavaScript rendering on by default. You pay per
        request — never for idle capacity. See{" "}
        <Link href="/docs/pricing-model" className="underline">
          Pricing &amp; credits
        </Link>{" "}
        for the real unit economics.
      </Callout>

      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        {CARDS.map((c) => (
          <Link
            key={c.title}
            href={c.href}
            className="rounded-xl border border-neutral-200 p-5 transition-colors hover:border-brand-300 hover:bg-brand-50/40"
          >
            <div className="text-xl text-brand-600">{c.icon}</div>
            <p className="mt-3 font-semibold">{c.title}</p>
            <p className="mt-1 text-sm text-ink-muted">{c.desc}</p>
          </Link>
        ))}
      </div>

      <H2 id="make-a-request">Make a request</H2>
      <P>
        Every request is authenticated with a bearer token. Set your key as{" "}
        <Code>SCRAPEFLOW_API_KEY</Code> and the base URL as{" "}
        <Code>SCRAPEFLOW_API_URL</Code>, then scrape your first page:
      </P>
      <CodeTabs
        tabs={{
          curl: `curl -X POST $SCRAPEFLOW_API_URL/v1/web/scrape \\
  -H "Authorization: Bearer $SCRAPEFLOW_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{ "url": "https://linear.app", "formats": { "markdown": true } }'`,
          node: `import ScrapeFlow from "scrapeflow";

const client = new ScrapeFlow({ apiKey: process.env.SCRAPEFLOW_API_KEY });

const page = await client.web.scrape({
  url: "https://linear.app",
  formats: { markdown: true },
});

console.log(page.data.markdown);`,
          python: `from scrapeflow import ScrapeFlow

client = ScrapeFlow(api_key=os.environ["SCRAPEFLOW_API_KEY"])

page = client.web.scrape(url="https://linear.app", formats={"markdown": True})
print(page.data.markdown)`,
        }}
      />

      <H2 id="choose-an-api">Choose an API</H2>
      <P>
        ScrapeFlow is one platform with several surfaces. Pick the one that fits
        your workflow — they all share a single API key and credit balance.
      </P>
      <ul className="mt-4 space-y-2 text-ink-soft">
        <li>• <strong>Scrape</strong> — one URL → Markdown, HTML, JSON, or a screenshot.</li>
        <li>• <strong>Search</strong> — query the web and get ranked results.</li>
        <li>• <strong>Answers</strong> — sourced, structured research answers.</li>
        <li>• <strong>Crawl</strong> — an entire site, async, on SQS workers.</li>
        <li>• <strong>Map</strong> — discover every URL on a domain.</li>
        <li>• <strong>Brand</strong> — a typed company + design profile from a domain.</li>
        <li>• <strong>Batches</strong> — thousands of URLs in one fan-out job.</li>
        <li>• <strong>Monitors</strong> — scheduled change detection with webhooks.</li>
      </ul>

      <H2 id="before-you-ship">Before you ship</H2>
      <P>
        Keep your API key server-side, handle <Code>429</Code> responses with
        exponential backoff, and set a monthly budget cap in the dashboard so a
        runaway job can never surprise your bill.
      </P>
    </>
  );
}
