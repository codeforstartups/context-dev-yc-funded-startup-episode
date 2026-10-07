// Visualizes the LangGraph state flowing between agents:
// Supervisor → Research → Structure → JEV. Compact, with the key data each
// agent produced so you can see the pipeline is healthy.

function Row({ icon, title, ok, children }) {
  return (
    <div className="relative pl-8">
      <span
        className={`absolute left-0 top-0.5 flex h-6 w-6 items-center justify-center rounded-full text-xs ${
          ok ? "bg-brand-50 text-brand-600" : "bg-neutral-100 text-ink-muted"
        }`}
      >
        {icon}
      </span>
      <p className="text-sm font-medium text-ink">{title}</p>
      <div className="mt-1 text-xs text-ink-muted">{children}</div>
    </div>
  );
}

function Tag({ children }) {
  return (
    <span className="mr-1.5 mb-1 inline-block rounded bg-neutral-100 px-1.5 py-0.5 font-mono text-[11px] text-ink-soft">
      {children}
    </span>
  );
}

export default function AgentHandoffs({ plan, researchNotes, structuredData, evaluation, attempts }) {
  const fieldCount = structuredData
    ? Object.keys(structuredData).filter((k) => k !== "@context" && k !== "@type" && k !== "entities").length
    : 0;
  const entityCount = Array.isArray(structuredData?.entities) ? structuredData.entities.length : 0;
  const scores = (evaluation?.questions || []).filter((q) => q.type === "score");

  return (
    <div className="card">
      <div className="flex items-center justify-between">
        <p className="font-medium">Agent state handoffs</p>
        {attempts > 1 && (
          <span className="chip border-amber-200 bg-amber-50 text-amber-700">
            {attempts} structure attempts (JEV retry)
          </span>
        )}
      </div>

      <div className="mt-5 space-y-5 border-l border-dashed border-neutral-200 pl-1">
        <Row icon="◆" title="Supervisor → plan" ok={!!plan}>
          {plan ? (
            <>
              <div className="mb-1">
                <Tag>@type: {plan.schema_type}</Tag>
                <Tag>industry: {plan.industry}</Tag>
                <Tag>{plan.content_type}</Tag>
                <Tag>research: {plan.needs_research ? "yes" : "no"}</Tag>
                {plan.list_entities && <Tag>entities: {plan.entity_type}</Tag>}
              </div>
              <div>
                {(plan.target_fields || []).slice(0, 10).map((f) => (
                  <Tag key={f}>{f}</Tag>
                ))}
              </div>
            </>
          ) : (
            "—"
          )}
        </Row>

        <Row icon="❖" title="Research agent" ok={!!researchNotes}>
          {plan && !plan.needs_research
            ? "Skipped (supervisor decided the page was sufficient)."
            : researchNotes
            ? `${researchNotes.length} chars of supporting facts gathered.`
            : "No notes."}
        </Row>

        <Row icon="▦" title="Structure agent → JSON-LD" ok={!!structuredData}>
          {structuredData ? (
            <>
              <Tag>@type: {structuredData["@type"]}</Tag>
              <Tag>{fieldCount} fields</Tag>
              {entityCount > 0 && <Tag>{entityCount} entities</Tag>}
            </>
          ) : (
            "—"
          )}
        </Row>

        <Row icon="⚖" title="JEV judge → verdict" ok={evaluation?.verdict === "accepted"}>
          {evaluation ? (
            <>
              <div className="mb-1">
                <Tag>overall: {evaluation.overall_score}/100</Tag>
                <Tag>
                  verdict: {evaluation.verdict}
                </Tag>
                <Tag>pass ≥ {evaluation.pass_score}</Tag>
              </div>
              <div>
                {scores.map((q) => (
                  <Tag key={q.name}>
                    {q.name}: {q.score}
                  </Tag>
                ))}
              </div>
            </>
          ) : (
            "—"
          )}
        </Row>
      </div>
    </div>
  );
}
