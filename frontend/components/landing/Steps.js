import Link from "next/link";

const STEPS = [
  {
    n: "01",
    title: "Choose the data your product needs",
    desc: "Pick from web content, brand, company, and website APIs, all under one key.",
  },
  {
    n: "02",
    title: "Connect it to your workflow",
    desc: "Integrate in minutes with developer-friendly SDKs, clear docs, and example code.",
  },
  {
    n: "03",
    title: "Ship the feature",
    desc: "Power onboarding, enrichment, AI agents, and automation with live web data.",
  },
];

export default function Steps() {
  return (
    <section className="container-x py-20">
      <div className="grid gap-12 lg:grid-cols-[420px_1fr]">
        <div>
          <span className="chip">
            <span className="h-2 w-2 rounded-full bg-brand-600" /> INTEGRATE IN
            SECONDS
          </span>
          <h2 className="mt-5 text-4xl font-bold tracking-tight sm:text-5xl">
            Get web data into your product{" "}
            <span className="text-brand-600">in just three steps</span>
          </h2>
          <Link href="/dashboard" className="btn-light mt-8">
            Get API key
          </Link>
        </div>

        <div className="flex flex-col">
          {STEPS.map((s) => (
            <div key={s.n} className="border-t border-neutral-200 py-8">
              <div className="text-4xl font-bold text-neutral-300">{s.n}</div>
              <h3 className="mt-4 text-xl font-semibold">{s.title}</h3>
              <p className="mt-2 max-w-md text-ink-soft">{s.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
