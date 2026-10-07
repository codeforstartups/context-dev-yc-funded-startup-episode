export default function StatCard({ label, value, sub, arrow = false }) {
  return (
    <div className="rounded-xl border border-neutral-200 bg-white p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm text-ink-muted">{label}</p>
        {arrow && <span className="text-ink-muted">↗</span>}
      </div>
      <p className="mt-3 text-3xl font-bold tracking-tight">{value}</p>
      {sub && <p className="mt-2 text-xs text-ink-muted">{sub}</p>}
    </div>
  );
}
