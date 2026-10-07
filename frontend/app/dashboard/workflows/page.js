"use client";

import { useState } from "react";
import PageHeader from "@/components/dashboard/PageHeader";
import PipelineTimeline from "@/components/dashboard/PipelineTimeline";
import AgentHandoffs from "@/components/dashboard/AgentHandoffs";
import CopyButton from "@/components/dashboard/CopyButton";
import { useAuth } from "@/components/auth/AuthProvider";
import { streamSearch, getConfig, exportToSheet } from "@/lib/scrapeflowClient";
import { saveResult, logUsage } from "@/lib/userStore";
import { downloadCSV, toTSV } from "@/lib/csv";

const EXAMPLES = [
  "https://www.hindustantimes.com/",
  "https://linear.app",
  "https://stripe.com/pricing",
];

export default function Workflows() {
  const { user } = useAuth();
  const [url, setUrl] = useState("https://linear.app");
  const [query, setQuery] = useState("");
  const [industry, setIndustry] = useState("");

  const [running, setRunning] = useState(false);
  const [steps, setSteps] = useState([]);
  const [tokens, setTokens] = useState(null);
  const [result, setResult] = useState(null);
  const [latency, setLatency] = useState(null);
  const [savedId, setSavedId] = useState(null);
  const [error, setError] = useState("");
  const [sheetHint, setSheetHint] = useState("");

  const run = async () => {
    setRunning(true);
    setSteps([]);
    setTokens(null);
    setResult(null);
    setLatency(null);
    setSavedId(null);
    setError("");
    setSheetHint("");
    try {
      await streamSearch(
        { url, query: query || undefined, industry: industry || undefined },
        async (ev) => {
          if (ev.type === "step") {
            setSteps((p) => [
              ...p,
              { label: ev.label, detail: ev.detail, status: ev.status, ms: ev.step_ms },
            ]);
            if (ev.tokens) setTokens(ev.tokens);
          } else if (ev.type === "done") {
            if (ev.tokens) setTokens(ev.tokens);
            if (ev.latency_ms) setLatency(ev.latency_ms);
            if (ev.error) {
              setError(ev.error);
              return;
            }
            const res = {
              structured_data: ev.structured_data,
              evaluation: ev.evaluation,
              plan: ev.plan,
              research_notes: ev.research_notes,
              attempts: ev.attempts,
            };
            setResult(res);
            // Persist to Firestore (data + usage log with cost + latency).
            if (user) {
              const id = await saveResult(user.uid, {
                url,
                schemaType: ev.plan?.schema_type || null,
                structuredData: ev.structured_data || null,
                evaluation: ev.evaluation || null,
                totalTokens: ev.tokens?.total_tokens || 0,
                costInr: ev.tokens?.cost_inr || 0,
                latencyMs: ev.latency_ms || 0,
              });
              setSavedId(id);
              logUsage(user.uid, {
                endpoint: "/workflow/run",
                url,
                credits: ev.credits_used || 6,
                totalTokens: ev.tokens?.total_tokens || 0,
                costInr: ev.tokens?.cost_inr || 0,
                costUsd: ev.tokens?.cost_usd || 0,
                latencyMs: ev.latency_ms || 0,
              });
            }
          } else if (ev.type === "error") {
            setError(ev.message);
          }
        }
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setRunning(false);
    }
  };

  const exportSheets = async () => {
    if (!result?.structured_data) return;
    // If the backend has a Google service account, write directly to a Sheet.
    const cfg = await getConfig();
    if (cfg?.sheets_configured) {
      setSheetHint("Writing to Google Sheets…");
      try {
        const r = await exportToSheet(result.structured_data);
        setSheetHint("");
        window.open(r.url, "_blank", "noopener");
        return;
      } catch (e) {
        setSheetHint(`Sheets API error: ${e.message}. Falling back to copy+paste.`);
      }
    }
    // Fallback: copy TSV and open a blank sheet to paste into.
    try {
      await navigator.clipboard.writeText(toTSV(result.structured_data));
      setSheetHint("Copied! Opening Google Sheets — paste with Ctrl/Cmd+V.");
    } catch {
      setSheetHint("Opening Google Sheets — then download CSV and import it.");
    }
    window.open("https://sheets.new", "_blank", "noopener");
  };

  return (
    <div className="px-8 py-10">
      <PageHeader
        title="Workflows"
        subtitle="Put in a URL → agents extract typed JSON → export to CSV / Google Sheets, saved to your account."
      />

      <div className="grid gap-4 lg:grid-cols-[380px_1fr]">
        {/* Runner */}
        <div className="card self-start">
          <p className="font-medium">URL → structured data</p>
          <p className="mt-1 text-xs text-ink-muted">
            Scrape → Supervisor → child agents → JEV judge → JSON → CSV.
          </p>

          <label className="mt-4 block text-sm font-medium">Website URL</label>
          <input
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            className="mt-1.5 w-full rounded-lg border border-neutral-200 px-3 py-2.5 font-mono text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100"
          />
          <div className="mt-2 flex flex-wrap gap-1.5">
            {EXAMPLES.map((e) => (
              <button
                key={e}
                onClick={() => setUrl(e)}
                className="rounded border border-neutral-200 px-2 py-0.5 text-[11px] text-ink-muted hover:border-brand-300 hover:text-brand-600"
              >
                {e.replace("https://", "")}
              </button>
            ))}
          </div>

          <label className="mt-4 block text-sm font-medium">Question (optional)</label>
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="What should the agents focus on?"
            className="mt-1.5 w-full rounded-lg border border-neutral-200 px-3 py-2.5 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100"
          />
          <label className="mt-4 block text-sm font-medium">Industry (optional)</label>
          <input
            value={industry}
            onChange={(e) => setIndustry(e.target.value)}
            placeholder="e.g. SaaS, News, E-commerce"
            className="mt-1.5 w-full rounded-lg border border-neutral-200 px-3 py-2.5 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100"
          />

          <button onClick={run} disabled={running} className="btn-brand mt-5 w-full disabled:opacity-60">
            {running ? "Running workflow…" : "Run workflow →"}
          </button>
        </div>

        {/* Output */}
        <div className="space-y-4">
          {(steps.length > 0 || running) && (
            <div className="card">
              <PipelineTimeline steps={steps} streaming={running} tokens={tokens} model={tokens?.model} />
              {latency != null && (
                <p className="mt-3 text-xs text-ink-muted">
                  Total latency: <span className="font-semibold text-ink">{latency} ms</span>
                </p>
              )}
            </div>
          )}

          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}

          {result && (
            <>
              <AgentHandoffs
                plan={result.plan}
                researchNotes={result.research_notes}
                structuredData={result.structured_data}
                evaluation={result.evaluation}
                attempts={result.attempts}
              />

              <div className="card">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="font-medium">Export</p>
                  <div className="flex gap-2">
                    <button
                      onClick={() => downloadCSV(result.structured_data, "scrapeflow-export.csv")}
                      className="btn-light"
                    >
                      ⭳ Download CSV
                    </button>
                    <button onClick={exportSheets} className="btn-brand">
                      Export to Google Sheets
                    </button>
                  </div>
                </div>
                {sheetHint && <p className="mt-2 text-xs text-ink-muted">{sheetHint}</p>}
                <div className="mt-3 flex flex-wrap gap-2 text-xs">
                  {savedId && (
                    <span className="chip border-green-200 bg-green-50 text-green-700">
                      ✓ Saved to Firestore
                    </span>
                  )}
                  {result.evaluation && (
                    <span className="chip">
                      JEV {result.evaluation.overall_score}/100 · {result.evaluation.verdict}
                    </span>
                  )}
                  {result.plan?.schema_type && (
                    <span className="chip">@type: {result.plan.schema_type}</span>
                  )}
                </div>
              </div>

              <div className="overflow-hidden rounded-2xl border border-neutral-200 bg-[#0b0b12]">
                <div className="flex items-center justify-between border-b border-white/10 px-4 py-2.5 font-mono text-xs text-white/60">
                  <span>Structured data (JSON-LD)</span>
                  <CopyButton text={JSON.stringify(result.structured_data, null, 2)} />
                </div>
                <pre className="code-scroll max-h-[420px] overflow-auto px-5 py-5 font-mono text-[13px] leading-6 text-green-300">
                  {JSON.stringify(result.structured_data, null, 2)}
                </pre>
              </div>
            </>
          )}

          {!result && !running && steps.length === 0 && (
            <p className="text-sm text-ink-muted">
              Enter a URL and run the workflow to extract typed data, then export it.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
