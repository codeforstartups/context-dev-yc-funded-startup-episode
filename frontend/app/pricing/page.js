import Navbar from "@/components/landing/Navbar";
import Footer from "@/components/landing/Footer";
import Link from "next/link";

export const metadata = {
  title: "Pricing — ScrapeFlow",
  description: "Simple, serverless pricing. Up to 40% cheaper than the alternatives.",
};

const TIERS = [
  {
    name: "Free Tier",
    icon: "🫧",
    price: "$0",
    blurb: "For exploring the APIs and testing your first ideas.",
    cta: "Get Started",
    href: "/signup",
    highlight: false,
    meta: ["2,000 credits/mo", "No overage", "30 API calls per minute"],
    features: [
      "Scrape 2,000 pages",
      "Up to 200 brand retrievals",
      "Pull 10K logos (one-time quota)",
      "10 monitors",
      "1 concurrent batch",
      "Community + email support",
    ],
  },
  {
    name: "Developer",
    icon: "🌊",
    price: "$9",
    blurb: "For side projects, MVPs, and lightweight apps.",
    cta: "Start building",
    href: "/signup",
    highlight: true,
    meta: ["25,000 credits/mo", "$0.70 per 1,000 credits overage", "60 API calls per minute"],
    features: [
      "Scrape 25,000 pages",
      "Retrieve 2,500 brands",
      "2,500 Answers in Fast mode",
      "Pull 200K logos",
      "200 monitors",
      "3 concurrent batches",
      "Usage + budget alerts",
    ],
  },
  {
    name: "Pro",
    icon: "🌀",
    price: "$39",
    blurb: "For production apps and AI agents powered by web data.",
    cta: "Start Pro",
    href: "/signup",
    highlight: false,
    meta: ["250,000 credits/mo", "$0.45 per 1,000 credits overage", "250 API calls per minute"],
    features: [
      "Scrape 250,000 pages",
      "Retrieve 25,000 brands",
      "25,000 Answers in Fast mode",
      "Pull 5M logos",
      "2,000 monitors",
      "10 concurrent batches",
      "Email + Slack support",
      "Spend controls",
    ],
  },
  {
    name: "Growth",
    icon: "💠",
    price: "$129",
    blurb: "For growing products that need more data, more often.",
    cta: "Start Growth",
    href: "/signup",
    highlight: false,
    meta: ["1,000,000 credits/mo", "$0.30 per 1,000 credits overage", "600 API calls per minute"],
    features: [
      "Scrape 1,000,000 pages",
      "Retrieve 100,000 brands",
      "100,000 Answers in Fast mode",
      "Pull 10M logos",
      "8,000 monitors",
      "15 concurrent batches",
      "Priority support",
    ],
  },
];

const CUSTOM = [
  {
    name: "Scale",
    icon: "🎨",
    blurb: "For large datasets, bulk scraping, and continuous monitoring.",
    price: "From $999",
  },
  {
    name: "Enterprise",
    icon: "🏔",
    blurb: "For teams with custom volume, security, and compliance requirements.",
    price: "Custom",
  },
];

function Check() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" className="mt-0.5 shrink-0">
      <path d="M20 6L9 17l-5-5" stroke="#2563eb" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function PricingPage() {
  return (
    <main>
      <Navbar />

      <section className="container-x pt-16 pb-10 text-center">
        <span className="chip mx-auto">
          <span className="h-2 w-2 rounded-full bg-brand-600" /> UP TO 80% CHEAPER
        </span>
        <h1 className="mt-5 text-4xl font-bold tracking-tight sm:text-6xl">
          Pricing that scales with you
        </h1>
        <p className="mx-auto mt-4 max-w-xl text-lg text-ink-soft">
          One key across every API. Serverless economics passed straight to your
          bill. Start free, upgrade when you grow.
        </p>
        <Link
          href="/docs/pricing-model"
          className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-600 hover:text-brand-700"
        >
          See the real unit economics &amp; cost calculator →
        </Link>
      </section>

      <section className="container-x pb-10">
        <div className="grid gap-5 lg:grid-cols-4">
          {TIERS.map((t) => (
            <div
              key={t.name}
              className={`flex flex-col rounded-2xl border bg-white p-6 ${
                t.highlight
                  ? "border-brand-500 shadow-soft ring-1 ring-brand-500"
                  : "border-neutral-200 shadow-card"
              }`}
            >
              {t.highlight && (
                <span className="mb-3 inline-flex w-fit rounded-full bg-brand-600 px-3 py-1 text-[11px] font-semibold uppercase tracking-wide text-white">
                  Most popular
                </span>
              )}
              <div className="flex items-center gap-2 text-lg font-semibold">
                <span>{t.icon}</span> {t.name}
              </div>
              <p className="mt-2 min-h-[40px] text-sm text-ink-muted">{t.blurb}</p>
              <div className="mt-4">
                <span className="text-4xl font-bold">{t.price}</span>
                <span className="text-ink-muted"> /month</span>
              </div>
              <Link
                href={t.href}
                className={`mt-5 w-full text-center ${
                  t.highlight ? "btn-brand" : "btn-dark"
                }`}
              >
                {t.cta}
              </Link>

              <div className="mt-6 space-y-2 rounded-xl bg-neutral-50 p-4 text-sm">
                {t.meta.map((m, i) => (
                  <p key={i} className={i === 0 ? "font-semibold text-brand-700" : "text-ink-soft"}>
                    {m}
                  </p>
                ))}
              </div>

              <ul className="mt-5 space-y-2.5 text-sm text-ink-soft">
                {t.features.map((f) => (
                  <li key={f} className="flex gap-2">
                    <Check /> {f}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <section className="container-x pb-20">
        <div className="grid gap-5 md:grid-cols-2">
          {CUSTOM.map((c) => (
            <div key={c.name} className="flex items-center justify-between rounded-2xl border border-neutral-200 bg-neutral-50/60 p-7">
              <div>
                <div className="flex items-center gap-2 text-lg font-semibold">
                  <span>{c.icon}</span> {c.name}
                </div>
                <p className="mt-2 max-w-sm text-sm text-ink-muted">{c.blurb}</p>
                <p className="mt-3 text-2xl font-bold">{c.price}</p>
              </div>
              <Link href="#demo" className="btn-light">
                Talk to sales
              </Link>
            </div>
          ))}
        </div>
      </section>

      <Footer />
    </main>
  );
}
