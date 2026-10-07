// A lightweight dependency-free stacked bar chart used across the dashboard.
export default function ChartCard({ icon, title, badge, legend = [], data = [] }) {
  const totals = data.map((d) =>
    d.segments.reduce((s, seg) => s + seg.value, 0)
  );
  const max = Math.max(1, ...totals);

  return (
    <div className="rounded-xl border border-neutral-200 bg-white p-5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 font-medium">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-neutral-100 text-sm">
            {icon}
          </span>
          {title}
        </div>
        {badge && <span className="text-xs font-medium text-ink-muted">{badge}</span>}
      </div>

      <div className="mt-6 flex h-40 items-end gap-[3px]">
        {data.map((d, i) => {
          const total = totals[i];
          const heightPct = Math.max(1.5, (total / max) * 100);
          return (
            <div
              key={i}
              className="group relative flex h-full flex-1 items-end"
              title={`${d.label}: ${total}`}
            >
              <div
                className="flex w-full flex-col-reverse overflow-hidden rounded-[3px] bg-neutral-100 transition-colors"
                style={{ height: `${heightPct}%` }}
              >
                {total === 0
                  ? null
                  : d.segments.map((seg, j) =>
                      seg.value > 0 ? (
                        <div
                          key={j}
                          style={{
                            height: `${(seg.value / total) * 100}%`,
                            background: seg.color,
                          }}
                        />
                      ) : null
                    )}
              </div>
            </div>
          );
        })}
      </div>

      {legend.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1.5 border-t border-neutral-100 pt-3 text-xs text-ink-muted">
          {legend.map((l) => (
            <span key={l.label} className="flex items-center gap-1.5">
              <span
                className="h-2 w-2 rounded-full"
                style={{ background: l.color }}
              />
              {l.label}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
