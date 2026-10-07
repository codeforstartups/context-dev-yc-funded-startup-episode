const FEATURES = [
  {
    icon: "💸",
    title: "Cost analytics & budget caps",
    desc: "Track spend in real time, set per-key budgets, and enforce hard spend limits so you never get a surprise bill. Alerts fire before you hit a cap.",
    tag: "No surprise bills",
  },
  {
    icon: "🧩",
    title: "No-code workflow builder",
    desc: "Chain scrape → extract → enrich → deliver without glue code. Send results straight to your app, database, Google Sheets, or a webhook.",
    tag: "Ship in minutes",
  },
  {
    icon: "🔌",
    title: "5,000+ integrations",
    desc: "Native Zapier, Make, Slack, Google Sheets, and webhooks. Push clean web data into the tools your team already runs on.",
    tag: "Zapier · Make · Slack",
  },
  {
    icon: "🛡",
    title: "Team roles, SSO & audit logs",
    desc: "SAML SSO, granular role-based access, and a full audit trail of every request and key. Built for teams that answer to security reviews.",
    tag: "SSO + RBAC",
  },
  {
    icon: "📬",
    title: "Scheduled reports & digests",
    desc: "Get change summaries, competitor-price movements, and usage reports delivered to email or Slack on the cadence you choose.",
    tag: "Daily · Weekly",
  },
  {
    icon: "🌍",
    title: "Compliance & data residency",
    desc: "SOC 2 Type II, GDPR-ready, EU or US data residency, and a signed DPA on request — so procurement says yes faster.",
    tag: "GDPR · SOC 2 · DPA",
  },
];

export default function BusinessValue() {
  return (
    <section id="business" className="bg-neutral-50/70 py-20">
      <div className="container-x">
        <div className="mx-auto max-w-2xl text-center">
          <span className="chip mx-auto">
            <span className="h-2 w-2 rounded-full bg-brand-600" /> BUILT FOR
            GROWING TEAMS
          </span>
          <h2 className="mt-5 text-4xl font-bold tracking-tight sm:text-5xl">
            More than an API.{" "}
            <span className="text-brand-600">A web-data platform.</span>
          </h2>
          <p className="mt-4 text-lg text-ink-soft">
            Startups and SMBs get the controls, integrations, and governance that
            usually only come with enterprise contracts — at a startup price.
          </p>
        </div>

        <div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f) => (
            <div
              key={f.title}
              className="group rounded-2xl border border-neutral-200 bg-white p-6 transition-all hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-soft"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-xl">
                {f.icon}
              </div>
              <h3 className="mt-4 text-lg font-semibold">{f.title}</h3>
              <p className="mt-2 text-sm text-ink-soft">{f.desc}</p>
              <span className="chip mt-4 border-brand-100 bg-brand-50 text-brand-700">
                {f.tag}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
