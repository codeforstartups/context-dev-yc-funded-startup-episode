"use client";

import { useState } from "react";

export function H2({ id, children }) {
  return (
    <h2
      id={id}
      className="mt-12 scroll-mt-28 text-2xl font-bold tracking-tight text-ink"
    >
      {children}
    </h2>
  );
}

export function H3({ id, children }) {
  return (
    <h3 id={id} className="mt-8 scroll-mt-28 text-lg font-semibold text-ink">
      {children}
    </h3>
  );
}

export function P({ children }) {
  return <p className="mt-4 leading-7 text-ink-soft">{children}</p>;
}

export function Code({ children }) {
  return (
    <code className="rounded bg-neutral-100 px-1.5 py-0.5 font-mono text-[13px] text-brand-700">
      {children}
    </code>
  );
}

export function Callout({ type = "info", children }) {
  const styles = {
    info: "border-brand-200 bg-brand-50 text-brand-900",
    warn: "border-amber-200 bg-amber-50 text-amber-900",
    success: "border-green-200 bg-green-50 text-green-900",
  };
  const icon = { info: "ℹ", warn: "⚠", success: "✓" }[type];
  return (
    <div className={`mt-5 flex gap-3 rounded-xl border p-4 text-sm ${styles[type]}`}>
      <span className="shrink-0">{icon}</span>
      <div>{children}</div>
    </div>
  );
}

export function CodeBlock({ code, lang = "bash", filename }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {}
  };
  return (
    <div className="mt-5 overflow-hidden rounded-xl border border-neutral-800 bg-[#0b0b12]">
      <div className="flex items-center justify-between border-b border-white/10 px-4 py-2 text-xs text-white/50">
        <span className="font-mono">{filename || lang}</span>
        <button onClick={copy} className="hover:text-white">
          {copied ? "Copied" : "⧉ Copy"}
        </button>
      </div>
      <pre className="code-scroll overflow-x-auto px-4 py-4 font-mono text-[13px] leading-6 text-neutral-200">
        {code}
      </pre>
    </div>
  );
}

export function CodeTabs({ tabs }) {
  const keys = Object.keys(tabs);
  const [active, setActive] = useState(keys[0]);
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(tabs[active]);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {}
  };
  const labels = {
    curl: "cURL",
    node: "Node.js",
    python: "Python",
    js: "JavaScript",
    ts: "TypeScript",
  };
  return (
    <div className="mt-5 overflow-hidden rounded-xl border border-neutral-800 bg-[#0b0b12]">
      <div className="flex items-center justify-between border-b border-white/10 px-2 py-1.5">
        <div className="flex gap-1">
          {keys.map((k) => (
            <button
              key={k}
              onClick={() => setActive(k)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                active === k
                  ? "bg-white/10 text-white"
                  : "text-white/50 hover:text-white/80"
              }`}
            >
              {labels[k] || k}
            </button>
          ))}
        </div>
        <button onClick={copy} className="px-2 text-xs text-white/50 hover:text-white">
          {copied ? "Copied" : "⧉ Copy"}
        </button>
      </div>
      <pre className="code-scroll overflow-x-auto px-4 py-4 font-mono text-[13px] leading-6 text-neutral-200">
        {tabs[active]}
      </pre>
    </div>
  );
}

export function ParamTable({ params }) {
  return (
    <div className="mt-5 overflow-hidden rounded-xl border border-neutral-200">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-neutral-200 bg-neutral-50 text-left text-xs uppercase tracking-wide text-ink-muted">
            <th className="px-4 py-2.5 font-medium">Parameter</th>
            <th className="px-4 py-2.5 font-medium">Type</th>
            <th className="px-4 py-2.5 font-medium">Description</th>
          </tr>
        </thead>
        <tbody>
          {params.map((p) => (
            <tr key={p.name} className="border-b border-neutral-100 last:border-0 align-top">
              <td className="px-4 py-3 font-mono text-[13px]">
                {p.name}
                {p.required && (
                  <span className="ml-1.5 rounded bg-red-50 px-1.5 py-0.5 text-[10px] font-semibold text-red-600">
                    required
                  </span>
                )}
              </td>
              <td className="px-4 py-3 font-mono text-[13px] text-ink-muted">{p.type}</td>
              <td className="px-4 py-3 text-ink-soft">{p.desc}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function MethodPill({ method }) {
  const c =
    method === "GET"
      ? "bg-green-100 text-green-700"
      : method === "POST"
      ? "bg-brand-100 text-brand-700"
      : "bg-neutral-100 text-ink-soft";
  return (
    <span className={`rounded px-2 py-0.5 text-xs font-semibold ${c}`}>
      {method}
    </span>
  );
}
