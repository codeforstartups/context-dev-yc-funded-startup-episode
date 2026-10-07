const CASES = [
  {
    title: "Scrape Anything",
    desc: "Turn webpages and PDFs into Markdown, HTML, structured fields, images, and screenshots. Get the formats your product needs in one request.",
    tag: "Webpages & PDFs",
  },
  {
    title: "Ground RAG in fresh content",
    desc: "Collect pages with Scrape and Crawl, add documents with Parse, and use Monitors to refresh changed sources in your retrieval index.",
    tag: "5 docs indexed",
  },
  {
    title: "Run deep research on demand",
    desc: "Answer 'tell me about this company' with actual sources. Resolve a domain to a typed brand profile, then research the company in your JSON shape.",
    tag: "Sourced answers",
  },
  {
    title: "Autofill onboarding forms",
    desc: "Cut signup friction and drop-off. Pre-fill company fields from a work email domain so users finish onboarding faster and more of them activate.",
    tag: "5 fields filled",
  },
  {
    title: "Enrich any entity your agent sees",
    desc: "Connect company references and person identifiers to useful context. Retrieve brand profiles, enrich people, and bring both into your agent's workflow.",
    tag: "Brand + people",
  },
  {
    title: "Get answers from the web",
    desc: "Ask a research question and get a structured answer with source URLs. Give your agent findings it can use and evidence it can follow.",
    tag: "Structured answer",
  },
  {
    title: "Run batches at scale",
    desc: "Scrape thousands of URLs in one job. Process large URL lists or crawl entire sites, then collect results when the batch completes.",
    tag: "25,000 URLs",
  },
  {
    title: "Monitor the web",
    desc: "Watch pages for changes on a schedule. Track pricing, content, and new pages, then send updates straight to your application.",
    tag: "Every 6 hours",
  },
];

export default function UseCases() {
  return (
    <section id="use-cases" className="container-x py-20">
      <div className="max-w-2xl">
        <h2 className="text-4xl font-bold tracking-tight sm:text-5xl">
          From web scraping to
          <br />
          <span className="text-brand-600">answers and automation.</span>
        </h2>
        <p className="mt-5 text-lg text-ink-soft">
          Scrape, research, enrich, and keep up with the web. Build these
          workflows with one API.
        </p>
      </div>

      <div className="mt-12 grid gap-5 md:grid-cols-2">
        {CASES.map((c) => (
          <div
            key={c.title}
            className="group rounded-2xl border border-neutral-200 bg-neutral-50/60 p-7 transition-colors hover:border-brand-200 hover:bg-white"
          >
            <div className="flex items-start justify-between gap-4">
              <h3 className="text-xl font-semibold">{c.title}</h3>
              <span className="chip shrink-0 bg-white text-[11px]">{c.tag}</span>
            </div>
            <p className="mt-3 text-ink-soft">{c.desc}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
