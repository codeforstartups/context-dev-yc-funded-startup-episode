const METRICS = [
  { value: "2.4B+", label: "Pages processed" },
  { value: "12ms", label: "Median auth latency" },
  { value: "99.98%", label: "Uptime last 90 days" },
  { value: "80%", label: "Avg. savings vs. alternatives" },
];

export default function Metrics() {
  return (
    <section className="container-x pb-6">
      <div className="grid grid-cols-2 gap-4 rounded-2xl border border-neutral-200 bg-white p-6 shadow-card sm:p-8 lg:grid-cols-4">
        {METRICS.map((m) => (
          <div key={m.label} className="text-center">
            <p className="text-3xl font-bold tracking-tight text-ink sm:text-4xl">
              {m.value}
            </p>
            <p className="mt-1 text-sm text-ink-muted">{m.label}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
