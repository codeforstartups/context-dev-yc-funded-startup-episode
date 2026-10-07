import { H2, P, Code, CodeBlock, CodeTabs, Callout } from "@/components/docs/DocsUI";

export const metadata = { title: "Quickstart — ScrapeFlow Docs" };

export default function Quickstart() {
  return (
    <>
      <p className="text-sm font-semibold text-brand-600">Get started</p>
      <h1 className="mt-2 text-4xl font-bold tracking-tight">Quickstart</h1>
      <p className="mt-4 text-lg text-ink-soft">
        Make your first scrape in under two minutes.
      </p>

      <H2 id="1-get-a-key">1. Get an API key</H2>
      <P>
        Create a free account, verify your email, and copy your key from{" "}
        <Code>Dashboard → API Keys</Code>. The Free tier includes 1,000 credits —
        no card required.
      </P>

      <H2 id="2-install">2. Install the SDK</H2>
      <CodeTabs
        tabs={{
          node: `npm install scrapeflow
# or: pnpm add scrapeflow / yarn add scrapeflow`,
          python: `pip install scrapeflow
# or: uv add scrapeflow`,
        }}
      />

      <H2 id="3-set-your-key">3. Set your key</H2>
      <CodeBlock
        lang="bash"
        code={`export SCRAPEFLOW_API_KEY="sf_live_xxx"
export SCRAPEFLOW_API_URL="https://api.scrapeflow.dev"`}
      />

      <H2 id="4-first-request">4. Make your first request</H2>
      <CodeTabs
        tabs={{
          node: `import ScrapeFlow from "scrapeflow";

const client = new ScrapeFlow({ apiKey: process.env.SCRAPEFLOW_API_KEY });

const page = await client.web.scrape({
  url: "https://news.ycombinator.com",
  formats: { markdown: true, links: true },
});

console.log(page.data.markdown);   // clean Markdown
console.log(page.data.links);      // extracted links`,
          python: `from scrapeflow import ScrapeFlow

client = ScrapeFlow(api_key=os.environ["SCRAPEFLOW_API_KEY"])

page = client.web.scrape(
    url="https://news.ycombinator.com",
    formats={"markdown": True, "links": True},
)

print(page.data.markdown)  # clean Markdown
print(page.data.links)     # extracted links`,
          curl: `curl -X POST $SCRAPEFLOW_API_URL/v1/web/scrape \\
  -H "Authorization: Bearer $SCRAPEFLOW_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{ "url": "https://news.ycombinator.com", "formats": { "markdown": true } }'`,
        }}
      />

      <Callout type="info">
        Requests are only billed on a successful <Code>2xx</Code> response.
        Failed and rate-limited requests never consume credits.
      </Callout>

      <H2 id="5-go-async">5. Scale up: batches &amp; crawls</H2>
      <P>
        For large jobs, submit a batch of URLs or crawl a whole site. These run
        in the background on the SNS → SQS fan-out and return one dataset.
      </P>
      <CodeTabs
        tabs={{
          node: `const batch = await client.batches.create({
  urls: ["https://a.com", "https://b.com" /* up to 25,000 */],
  formats: { markdown: true },
});

const done = await batch.wait();   // polls until complete
console.log(done.results.length);`,
          python: `batch = client.batches.create(
    urls=["https://a.com", "https://b.com"],  # up to 25,000
    formats={"markdown": True},
)

done = batch.wait()  # polls until complete
print(len(done.results))`,
        }}
      />

      <H2 id="agent-quickstart">Agent quickstart</H2>
      <P>
        Using a coding agent? Paste this one line and it will read the setup doc,
        install the SDK, and wire up your key:
      </P>
      <CodeBlock
        lang="text"
        code={`Use curl to read https://docs.scrapeflow.dev/agent-quickstart.md, then follow it to set up ScrapeFlow for me.`}
      />
    </>
  );
}
