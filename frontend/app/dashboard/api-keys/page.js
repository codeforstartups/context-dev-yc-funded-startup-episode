"use client";

import { useEffect, useState } from "react";
import PageHeader from "@/components/dashboard/PageHeader";
import CopyButton from "@/components/dashboard/CopyButton";
import { API_URL } from "@/lib/scrapeflowClient";
import { useAuth } from "@/components/auth/AuthProvider";
import {
  listApiKeys,
  createApiKey,
  revokeApiKey,
  deleteApiKey,
  API_SCOPES,
} from "@/lib/userStore";

function fmtTime(ts) {
  try {
    const d = ts?.toDate ? ts.toDate() : null;
    return d ? d.toLocaleDateString() : "never";
  } catch {
    return "never";
  }
}

export default function ApiKeys() {
  const { user, configured } = useAuth();
  const [keys, setKeys] = useState([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);

  const [name, setName] = useState("");
  const [project, setProject] = useState("default");
  const [env, setEnv] = useState("live");
  const [scopes, setScopes] = useState(["scrape", "search", "extract"]);
  const [justCreated, setJustCreated] = useState(null);
  const [revealed, setRevealed] = useState(null);

  const refresh = async () => {
    if (!user) return;
    setLoading(true);
    try {
      setKeys(await listApiKeys(user.uid));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) refresh();
    else setLoading(false);
  }, [user]);

  const toggleScope = (s) =>
    setScopes((cur) => (cur.includes(s) ? cur.filter((x) => x !== s) : [...cur, s]));

  const create = async () => {
    if (!user) return;
    setCreating(true);
    try {
      const { key } = await createApiKey(user.uid, {
        name: name || "Default",
        project: project || "default",
        env,
        scopes,
      });
      setJustCreated({ key });
      setName("");
      await refresh();
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="px-8 py-10">
      <PageHeader
        title="API Keys"
        subtitle="Create keys per project with RBAC scopes. Usage is tracked per key in your account."
      />

      {/* Create */}
      <div className="card mb-6">
        <p className="font-medium">Create a new key</p>
        <div className="mt-3 grid gap-3 sm:grid-cols-3">
          <div>
            <label className="text-xs text-ink-muted">Name</label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Production"
              className="mt-1 w-full rounded-lg border border-neutral-200 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100"
            />
          </div>
          <div>
            <label className="text-xs text-ink-muted">Project</label>
            <input
              value={project}
              onChange={(e) => setProject(e.target.value)}
              placeholder="default"
              className="mt-1 w-full rounded-lg border border-neutral-200 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100"
            />
          </div>
          <div>
            <label className="text-xs text-ink-muted">Environment</label>
            <select
              value={env}
              onChange={(e) => setEnv(e.target.value)}
              className="mt-1 w-full rounded-lg border border-neutral-200 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none"
            >
              <option value="live">live</option>
              <option value="test">test</option>
            </select>
          </div>
        </div>

        <div className="mt-4">
          <label className="text-xs text-ink-muted">Scopes (RBAC / ACL)</label>
          <div className="mt-1.5 flex flex-wrap gap-2">
            {API_SCOPES.map((s) => (
              <button
                key={s}
                onClick={() => toggleScope(s)}
                className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                  scopes.includes(s)
                    ? "border-brand-300 bg-brand-50 text-brand-700"
                    : "border-neutral-200 text-ink-muted hover:border-neutral-300"
                }`}
              >
                {scopes.includes(s) ? "✓ " : ""}
                {s}
              </button>
            ))}
          </div>
        </div>

        <button onClick={create} disabled={creating || !user} className="btn-brand mt-5 disabled:opacity-60">
          {creating ? "Creating…" : "+ Create key"}
        </button>

        {justCreated && (
          <div className="mt-4 rounded-lg border border-green-200 bg-green-50 p-4">
            <p className="text-sm font-medium text-green-800">
              Copy your key now — you won&apos;t see it again:
            </p>
            <div className="mt-2 flex items-center gap-2">
              <code className="flex-1 break-all rounded bg-white px-3 py-2 font-mono text-xs">
                {justCreated.key}
              </code>
              <button
                onClick={() => navigator.clipboard?.writeText(justCreated.key)}
                className="btn-light text-xs"
              >
                Copy
              </button>
            </div>
          </div>
        )}
      </div>

      {/* SDK usage example */}
      <SdkUsage apiKey={justCreated?.key || keys[0]?.key} />

      {/* List */}
      {!configured ? (
        <Empty text="Firebase isn't configured. Add credentials to .env.local." />
      ) : !user ? (
        <Empty text="Sign in to manage your API keys." />
      ) : loading ? (
        <Empty text="Loading keys…" />
      ) : keys.length === 0 ? (
        <Empty text="No keys yet. Create your first key above." />
      ) : (
        <div className="overflow-hidden rounded-xl border border-neutral-200 bg-white">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 text-left text-xs uppercase tracking-wide text-ink-muted">
                <th className="px-5 py-3 font-medium">Name / Project</th>
                <th className="px-5 py-3 font-medium">Key</th>
                <th className="px-5 py-3 font-medium">Scopes</th>
                <th className="px-5 py-3 font-medium">Requests</th>
                <th className="px-5 py-3 font-medium">Last used</th>
                <th className="px-5 py-3 font-medium">Status</th>
                <th className="px-5 py-3"></th>
              </tr>
            </thead>
            <tbody>
              {keys.map((k) => (
                <tr key={k.id} className="border-b border-neutral-100 last:border-0 align-top">
                  <td className="px-5 py-4">
                    <p className="font-medium">{k.name}</p>
                    <p className="text-xs text-ink-muted">
                      {k.project || "default"} · {k.env}
                    </p>
                  </td>
                  <td className="px-5 py-4">
                    <span className="flex items-center gap-2">
                      <code className="font-mono text-xs">
                        {revealed === k.id ? k.key : `${k.prefix}••••`}
                      </code>
                      <button
                        onClick={() => setRevealed(revealed === k.id ? null : k.id)}
                        className="text-xs font-semibold text-brand-600"
                      >
                        {revealed === k.id ? "Hide" : "Reveal"}
                      </button>
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex flex-wrap gap-1">
                      {(k.scopes || []).map((s) => (
                        <span key={s} className="rounded bg-neutral-100 px-1.5 py-0.5 text-[10px] font-mono">
                          {s}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="px-5 py-4 font-medium">{k.requestCount ?? 0}</td>
                  <td className="px-5 py-4 text-ink-soft">{fmtTime(k.lastUsedAt)}</td>
                  <td className="px-5 py-4">
                    {k.revoked ? (
                      <span className="text-xs font-medium text-red-500">Revoked</span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-green-600">
                        <span className="h-2 w-2 rounded-full bg-green-500" /> Active
                      </span>
                    )}
                  </td>
                  <td className="px-5 py-4 text-right">
                    {k.revoked ? (
                      <button onClick={() => deleteApiKey(user.uid, k.id).then(refresh)} className="text-xs text-ink-muted hover:text-red-500">
                        Delete
                      </button>
                    ) : (
                      <button onClick={() => revokeApiKey(user.uid, k.id).then(refresh)} className="text-xs font-medium text-red-500">
                        Revoke
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
        ⚠ Scopes act as ACLs — a key can only call endpoints its scopes allow
        (enforced by the backend authorizer). Treat keys like passwords.
      </div>
    </div>
  );
}

function Empty({ text }) {
  return (
    <div className="rounded-xl border border-dashed border-neutral-300 bg-neutral-50 px-5 py-10 text-center text-sm text-ink-muted">
      {text}
    </div>
  );
}

function SdkUsage({ apiKey }) {
  const key = apiKey || "sf_live_your_api_key";
  const install = "npm install scrapeflow";
  const code = `import ScrapeFlow from "scrapeflow";

const client = new ScrapeFlow({
  apiKey: "${key}",
  baseUrl: "${API_URL}",
});

// Scrape a URL → clean markdown (no LLM)
const page = await client.web.scrape({ url: "https://linear.app" });
console.log(page.data.markdown);

// Run the agent pipeline → schema.org-typed JSON
const res = await client.web.search({
  url: "https://linear.app",
  industry: "SaaS",
});
console.log(res.structured_data);     // { "@type": "Organization", ... }
console.log(res.evaluation.overall_score);  // JEV quality score

// Stream the pipeline step-by-step (tokens + ₹ cost + latency)
await client.web.searchStream({ url: "https://linear.app" }, (ev) => {
  if (ev.type === "step") console.log(ev.label, ev.detail);
  if (ev.type === "done") console.log("₹", ev.tokens.cost_inr, "·", ev.latency_ms, "ms");
});`;

  return (
    <div className="mb-6 overflow-hidden rounded-2xl border border-neutral-200">
      <div className="flex items-center justify-between border-b border-neutral-200 bg-neutral-50 px-5 py-3">
        <div>
          <p className="font-medium">Use your key with the SDK</p>
          <p className="text-xs text-ink-muted">
            The official <code className="font-mono">scrapeflow</code> npm package.
          </p>
        </div>
      </div>

      <div className="space-y-0">
        <div className="flex items-center justify-between bg-[#0b0b12] px-4 py-2.5">
          <code className="font-mono text-xs text-white/80">{install}</code>
          <CopyButton text={install} />
        </div>
        <div className="flex items-center justify-between border-t border-white/10 bg-[#0b0b12] px-4 py-2 text-xs text-white/50">
          <span>index.mjs</span>
          <CopyButton text={code} />
        </div>
        <pre className="code-scroll max-h-[420px] overflow-auto bg-[#0b0b12] px-5 py-4 font-mono text-[13px] leading-6 text-green-300">
          {code}
        </pre>
      </div>
    </div>
  );
}
