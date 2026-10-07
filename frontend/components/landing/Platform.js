const APIS = [
  "Scrape anything",
  "Crawl website API",
  "HTML scraping API",
  "Map URLs",
  "Image scraper API",
  "Screenshot API",
  "Logo API",
  "Brand colors API",
  "Styleguide API",
  "Font API",
];

export default function Platform() {
  return (
    <section className="container-x py-20">
      <div className="text-center">
        <span className="chip mx-auto">
          <span className="h-2 w-2 rounded-full bg-brand-600" /> ONE PLATFORM ·
          THREE SURFACES
        </span>
        <h2 className="mx-auto mt-5 max-w-3xl text-4xl font-bold tracking-tight sm:text-5xl">
          Scrape any URL. Crawl any site. Extract any data point.
        </h2>
        <p className="mx-auto mt-5 max-w-2xl text-lg text-ink-soft">
          Web scraping to clean markdown, structured data extraction with AI,
          typed brand intelligence on any company, and a one-line logo embed —
          all from the same REST API.
        </p>
        <div className="mx-auto mt-6 flex max-w-3xl flex-wrap items-center justify-center gap-x-2 gap-y-2 text-sm text-ink-muted">
          {APIS.map((a, i) => (
            <span key={a} className="flex items-center gap-2">
              <a href="#" className="underline-offset-2 hover:text-ink hover:underline">
                {a}
              </a>
              {i < APIS.length - 1 && (
                <span className="text-neutral-300">·</span>
              )}
            </span>
          ))}
        </div>
      </div>

      <div className="mt-14 card">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-brand-600">
          🌐 Web extraction
        </div>
        <h3 className="mt-3 text-2xl font-semibold">
          Scrape anything.{" "}
          <span className="text-brand-600">Choose your formats.</span>
        </h3>
        <p className="mt-3 max-w-2xl text-ink-soft">
          Get Markdown, HTML, images, screenshots, bytes, and structured fields
          from one Scrape call. Add Map, Crawl, and Answers as your workflow
          grows.
        </p>

        <div className="mt-6 grid gap-4 lg:grid-cols-2">
          <div className="overflow-hidden rounded-xl border border-neutral-200">
            <div className="flex items-center gap-2 border-b border-neutral-200 bg-neutral-50 px-4 py-2 font-mono text-xs text-ink-muted">
              https://example.com/pricing
            </div>
            <pre className="code-scroll overflow-x-auto px-4 py-4 font-mono text-[13px] leading-6 text-ink-soft">
{`REQUEST
POST /v1/web/scrape
{
  url: 'https://example.com/pricing',
  formats: { markdown: true }
}`}
            </pre>
          </div>
          <div className="overflow-hidden rounded-xl border border-neutral-200">
            <div className="flex items-center gap-2 border-b border-neutral-200 bg-neutral-50 px-4 py-2 font-mono text-xs text-ink-muted">
              <span className="h-2 w-2 rounded-full bg-green-500" /> RESULT ·
              MARKDOWN
            </div>
            <pre className="code-scroll overflow-x-auto px-4 py-4 font-mono text-[13px] leading-6 text-brand-700">
{`# Example pricing
Plans for your next project.

## Starter $19/mo
For your first production project.

## Team $49/mo
Shared access for your whole team.`}
            </pre>
          </div>
        </div>
      </div>
    </section>
  );
}
