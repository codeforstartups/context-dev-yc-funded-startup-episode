import Link from "next/link";
import Logo from "@/components/Logo";

const COLS = [
  {
    title: "Product",
    links: [
      "Scrape anything",
      "Answers from the web",
      "Map domains",
      "Retrieve brand data",
      "Run batches",
      "Create monitors",
      "Pricing",
    ],
  },
  {
    title: "Developers",
    links: [
      "Documentation",
      "Playground",
      "Integrations & SDKs",
      "MCP Server",
      "CLI",
      "Changelog",
    ],
  },
  {
    title: "Resources",
    links: [
      "Blog",
      "Customers",
      "Use Cases",
      "Compare Alternatives",
      "Free Tools",
      "Glossary",
    ],
  },
  {
    title: "Company",
    links: ["Contact", "Affiliates", "Trust Center", "Careers"],
  },
];

const LINK_MAP = {
  Documentation: "/docs",
  "Integrations & SDKs": "/docs/sdks/javascript",
  "MCP Server": "/docs/features",
  CLI: "/docs/features",
  Changelog: "/docs",
  Playground: "/dashboard/data-apis",
  Pricing: "/pricing",
  "Use Cases": "/#use-cases",
  "Scrape anything": "/#products",
  "Answers from the web": "/#products",
  "Map domains": "/#products",
  "Retrieve brand data": "/#products",
  "Run batches": "/#products",
  "Create monitors": "/#products",
};

function hrefFor(label) {
  return LINK_MAP[label] || "#";
}

export default function Footer() {
  return (
    <footer className="bg-ink text-neutral-300">
      <div className="container-x py-16">
        <div className="flex flex-col justify-between gap-8 border-b border-white/10 pb-10 lg:flex-row">
          <div className="max-w-sm">
            <Logo dark />
            <p className="mt-5 font-semibold text-white">
              Web data infrastructure for AI agents.
            </p>
            <p className="mt-1 text-sm text-neutral-400">
              Scrape anything. Get answers. Keep your data fresh.
            </p>
            <div className="mt-5 flex items-center gap-4 text-neutral-400">
              <span>✉</span>
              <span>𝕏</span>
              <span>in</span>
            </div>
          </div>

          <div className="text-right">
            <div className="inline-flex flex-col items-end gap-2">
              <span className="flex h-14 w-14 items-center justify-center rounded-full border border-white/15 text-[10px] font-semibold text-neutral-300">
                SOC 2
              </span>
              <span className="text-xs text-neutral-400">
                SOC 2 Type II compliant
              </span>
              <span className="chip mt-2 border-white/15 bg-white/5 text-neutral-300">
                <span className="h-2 w-2 rounded-full bg-green-400" /> All
                systems operational
              </span>
            </div>
          </div>
        </div>

        <div className="grid gap-8 py-10 sm:grid-cols-2 lg:grid-cols-4">
          {COLS.map((col) => (
            <div key={col.title}>
              <h4 className="font-semibold text-white">{col.title}</h4>
              <ul className="mt-4 space-y-2.5 text-sm">
                {col.links.map((l) => (
                  <li key={l}>
                    <Link href={hrefFor(l)} className="hover:text-white">
                      {l}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-8 text-sm text-neutral-400 sm:flex-row">
          <div className="flex items-center gap-2">
            <Logo dark />
          </div>
          <p>© {new Date().getFullYear()} ScrapeFlow. Built with 💙 for agents.</p>
          <div className="flex gap-5">
            <Link href="/terms" className="hover:text-white">Terms</Link>
            <Link href="/privacy" className="hover:text-white">DPA</Link>
            <Link href="/privacy" className="hover:text-white">Privacy</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
