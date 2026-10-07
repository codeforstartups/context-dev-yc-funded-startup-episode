function StepIcon({ status }) {
  if (status === "done")
    return (
      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-green-100 text-green-600">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
          <path d="M20 6L9 17l-5-5" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
    );
  if (status === "error")
    return (
      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-red-100 text-red-600">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
          <path d="M18 6L6 18M6 6l12 12" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      </span>
    );
  // active
  return (
    <span className="flex h-6 w-6 items-center justify-center">
      <span className="h-4 w-4 animate-spin rounded-full border-2 border-neutral-300 border-t-brand-600" />
    </span>
  );
}

function TokenBar({ tokens }) {
  if (!tokens) return null;
  return (
    <div className="mt-4 grid grid-cols-2 gap-2 rounded-xl bg-neutral-900 p-3 text-white sm:grid-cols-4">
      <Metric label="Total tokens" value={tokens.total_tokens?.toLocaleString() ?? "0"} />
      <Metric label="Cached" value={(tokens.cached_tokens ?? 0).toLocaleString()} />
      <Metric label="Cost (₹)" value={`₹${(tokens.cost_inr ?? 0).toFixed(4)}`} accent />
      <Metric label="Cost ($)" value={`$${(tokens.cost_usd ?? 0).toFixed(5)}`} />
    </div>
  );
}

function Metric({ label, value, accent }) {
  return (
    <div>
      <p className="text-[10px] uppercase tracking-wide text-white/50">{label}</p>
      <p className={`text-sm font-semibold ${accent ? "text-green-400" : "text-white"}`}>
        {value}
      </p>
    </div>
  );
}

export default function PipelineTimeline({ steps, streaming, tokens, model }) {
  return (
    <div>
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-ink">Pipeline</p>
        {model && (
          <span className="chip text-[11px]">{model}</span>
        )}
      </div>

      <ol className="mt-4 space-y-3">
        {steps.map((s, i) => (
          <li key={i} className="flex items-start gap-3">
            <StepIcon status={s.status} />
            <div className="min-w-0 flex-1">
              <p
                className={`text-sm font-medium ${
                  s.status === "error" ? "text-red-600" : "text-ink"
                }`}
              >
                {s.label}
              </p>
              {s.detail && (
                <p className="truncate text-xs text-ink-muted">{s.detail}</p>
              )}
            </div>
          </li>
        ))}

        {streaming && (
          <li className="flex items-center gap-3">
            <StepIcon status="active" />
            <p className="text-sm text-ink-muted">Working…</p>
          </li>
        )}
      </ol>

      <TokenBar tokens={tokens} />
    </div>
  );
}
