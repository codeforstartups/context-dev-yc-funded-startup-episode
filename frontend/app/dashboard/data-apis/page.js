"use client";

import { useEffect, useState } from "react";
import PageHeader from "@/components/dashboard/PageHeader";
import PipelineTimeline from "@/components/dashboard/PipelineTimeline";
import AgentHandoffs from "@/components/dashboard/AgentHandoffs";
import CopyButton from "@/components/dashboard/CopyButton";
import {
  checkHealth,
  scrape,
  streamSearch,
  API_URL,
} from "@/lib/scrapeflowClient";
import { useAuth } from "@/components/auth/AuthProvider";
import { logUsage } from "@/lib/userStore";

const ENDPOINTS = [
  { id: "scrape", method: "POST", path: "/v1/web/scrape", credits: 1, mode: "scrape" },
  { id: "search", method: "POST", path: "/v1/web/search", credits: 6, mode: "pipeline" },
  { id: "extract", method: "POST", path: "/v1/extract", credits: 6, mode: "pipeline" },
  { id: "answers", method: "POST", path: "/v1/web/answers", credits: 5 },
  { id: "crawl", method: "POST", path: "/v1/web/crawl", credits: 3 },
  { id: "map", method: "POST", path: "/v1/web/map", credits: 1 },
  { id: "brand", method: "GET", path: "/v1/brand", credits: 2 },
];

const SAMPLE = {
  answers: `{ "success": true, "credits_used": 5,
  "answer": "Linear is an issue tracking tool.", "sources": ["linear.app"] }`,
  crawl: `{ "success": true, "job_id": "job_a1b2", "status": "queued" }`,
  map: `{ "success": true, "urls": ["https://linear.app", "..."] }`,
  brand: `{ "name": "Linear", "colors": ["#5E6AD2"], "logo": "linear.svg" }`,
};

export default function DataApis() {
  const { user } = useAuth();
  const [active, setActive] = useState("search");
  const ep = ENDPOINTS.find((e) => e.id === active);
  const [url, setUrl] = useState("https://www.hindustantimes.com/");
  const [query, setQuery] = useState("");
  const [industry, setIndustry] = useState("");
  const [online, setOnline] = useState(null);
  const [loading, setLoading] = useState(false);

  // scrape mode
  const [response, setResponse] = useState(null);
  const [status, setStatus] = useState("");

  // pipeline mode
  const [steps, setSteps] = useState([]);
  const [tokens, setTokens] = useState(null);
  const [result, setResult] = useState(null);
  const [pipeErr, setPipeErr] = useState("");

  useEffect(() => {
    checkHealth().then(setOnline);
  }, []);

  useEffect(() => {
    setResponse(null);
    setStatus("");
    setSteps([]);
    setTokens(null);
    setResult(null);
    setPipeErr("");
  }, [active]);

  const runScrape = async () => {
    setLoading(true);
    setResponse(null);
    try {
      const data = await scrape(url, { markdown: true, links: true });
      setResponse(JSON.stringify(data, null, 2));
      setStatus("200 OK · live");
      if (user) logUsage(user.uid, { endpoint: "/v1/web/scrape", url, credits: data.credits_used || 1 });
    } catch (err) {
      setResponse(JSON.stringify({ error: err.message }, null, 2));
      setStatus("error");
    } finally {
      setLoading(false);
    }
  };

  const runPipeline = async () => {
    setLoading(true);
    setSteps([]);
    setTokens(null);
    setResult(null);
    setPipeErr("");
    try {
      await streamSearch({ url, query: query || undefined, industry: industry || undefined }, (ev) => {
        if (ev.type === "start") setSteps([]);
        else if (ev.type === "step") {
          setSteps((prev) => [
            ...prev,
            { label: ev.label, detail: ev.detail, status: ev.status },
          ]);
          if (ev.tokens) setTokens(ev.tokens);
        } else if (ev.type === "done") {
          if (ev.tokens) setTokens(ev.tokens);
          if (ev.error) setPipeErr(ev.error);
          else {
            setResult({
              structured_data: ev.structured_data,
              evaluation: ev.evaluation,
              plan: ev.plan,
              research_notes: ev.research_notes,
              attempts: ev.attempts,
            });
            if (user)
              logUsage(user.uid, {
                endpoint: ep.path,
                url,
                credits: ev.credits_used || 6,
                totalTokens: ev.tokens?.total_tokens || 0,
                costInr: ev.tokens?.cost_inr || 0,
                costUsd: ev.tokens?.cost_usd || 0,
              });
          }
        } else if (ev.type === "error") {
          setPipeErr(ev.message);
        }
      });
    } catch (err) {
      setPipeErr(err.message);
    } finally {
      setLoading(false);
    }
  };

  const send = () => {
    if (ep.mode === "scrape") return runScrape();
    if (ep.mode === "pipeline") return runPipeline();
    setResponse(SAMPLE[active]);
    setStatus("sample");
  };

  const isPipeline = ep.mode === "pipeline";

  return (
    <div className="px-8 py-10">
      <PageHeader
        title="Data APIs"
        subtitle="Test any endpoint from the playground. Live endpoints call your local backend."
        action={
          <span className="chip">
            <span
              className={`h-2 w-2 rounded-full ${
                online === null ? "bg-neutral-300" : online ? "bg-green-500" : "bg-red-500"
              }`}
            />
            {online === null ? "Checking backend…" : online ? "Backend connected" : "Backend offline"}
          </span>
        }
      />

      <div className="grid gap-4 lg:grid-cols-[240px_1fr]">
        <div className="flex flex-col gap-1">
          {ENDPOINTS.map((e) => (
            <button
              key={e.id}
              onClick={() => setActive(e.id)}
              className={`flex items-center justify-between rounded-lg border px-3 py-2.5 text-left text-sm transition-colors ${
                active === e.id ? "border-brand-200 bg-white shadow-card" : "border-transparent hover:bg-white"
              }`}
            >
              <span className="flex items-center gap-2">
                <span
                  className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                    e.method === "GET" ? "bg-green-100 text-green-700" : "bg-brand-100 text-brand-700"
                  }`}
                >
                  {e.method}
                </span>
                <span className="font-mono text-xs">{e.path}</span>
              </span>
              {e.mode ? (
                <span className="rounded bg-green-50 px-1.5 py-0.5 text-[9px] font-semibold text-green-600">
                  LIVE
                </span>
              ) : (
                <span className="text-[11px] text-ink-muted">{e.credits}c</span>
              )}
            </button>
          ))}
        </div>

        <div className="grid gap-4 xl:grid-cols-2">
          {/* Request form */}
          <div className="card self-start">
            <div className="flex items-center gap-2 font-mono text-sm">
              <span className="rounded bg-brand-100 px-2 py-0.5 text-xs font-semibold text-brand-700">
                {ep.method}
              </span>
              {ep.path}
            </div>
            <label className="mt-5 block text-sm font-medium">Target URL</label>
            <input
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-neutral-200 px-3 py-2.5 font-mono text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100"
            />

            {isPipeline && (
              <>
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
                <p className="mt-2 text-xs text-ink-muted">
                  Runs scrape → supervisor → child agents → JEV judge, streamed live.
                </p>
              </>
            )}

            <button onClick={send} disabled={loading} className="btn-brand mt-6 w-full disabled:opacity-60">
              {loading ? "Running…" : "Send request →"}
            </button>
            <p className="mt-3 text-center text-xs text-ink-muted">
              {ep.mode ? `Live call to ${API_URL}` : "Sample response (endpoint not built yet)"}
            </p>
          </div>

          {/* Response / pipeline panel */}
          {isPipeline ? (
            <div className="space-y-4">
              {(steps.length > 0 || loading) && (
                <div className="card">
                  <PipelineTimeline
                    steps={steps}
                    streaming={loading}
                    tokens={tokens}
                    model={tokens?.model}
                  />
                </div>
              )}

              {pipeErr && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                  {pipeErr}
                </div>
              )}

              {result && (
                <AgentHandoffs
                  plan={result.plan}
                  researchNotes={result.research_notes}
                  structuredData={result.structured_data}
                  evaluation={result.evaluation}
                  attempts={result.attempts}
                />
              )}

              {result?.evaluation && (
                <div className="card">
                  <div className="flex items-center justify-between">
                    <p className="font-medium">JEV evaluation</p>
                    <span
                      className={`chip ${
                        result.evaluation.verdict === "accepted"
                          ? "border-green-200 bg-green-50 text-green-700"
                          : "border-amber-200 bg-amber-50 text-amber-700"
                      }`}
                    >
                      {result.evaluation.overall_score}/100 · {result.evaluation.verdict}
                    </span>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {(result.evaluation.questions || []).map((q, i) => (
                      <span key={i} className="chip text-[11px]">
                        {q.name}: {q.score ?? q.choice ?? q.label}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {result?.structured_data && (
                <div className="overflow-hidden rounded-2xl border border-neutral-200 bg-[#0b0b12]">
                  <div className="flex items-center justify-between border-b border-white/10 px-4 py-2.5 font-mono text-xs text-white/60">
                    <span>Structured data</span>
                    <CopyButton text={JSON.stringify(result.structured_data, null, 2)} />
                  </div>
                  <pre className="code-scroll max-h-[360px] overflow-auto px-5 py-5 font-mono text-[13px] leading-6 text-green-300">
                    {JSON.stringify(result.structured_data, null, 2)}
                  </pre>
                </div>
              )}

              {steps.length === 0 && !loading && (
                <p className="text-sm text-ink-muted">
                  Enter a URL and press Send to watch the agent pipeline run live.
                </p>
              )}
            </div>
          ) : (
            <div className="overflow-hidden rounded-2xl border border-neutral-200 bg-[#0b0b12]">
              <div className="flex items-center justify-between border-b border-white/10 px-4 py-2.5 text-xs text-white/60">
                <span className="font-mono">Response {status && `· ${status}`}</span>
                {response && <CopyButton text={response} />}
              </div>
              <pre className="code-scroll max-h-[520px] overflow-auto px-5 py-5 font-mono text-[13px] leading-6 text-green-300">
                {response ?? (ep.mode ? "// Click Send." : SAMPLE[active])}
              </pre>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
