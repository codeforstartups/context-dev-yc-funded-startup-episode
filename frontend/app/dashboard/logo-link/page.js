"use client";

import { useState } from "react";
import PageHeader from "@/components/dashboard/PageHeader";

export default function LogoLink() {
  const [domain, setDomain] = useState("stripe.com");
  const src = `https://cdn.scrapeflow.dev/logo/${domain}`;
  const tag = `<img src="${src}" alt="${domain} logo" height="40" />`;

  return (
    <div className="px-8 py-10">
      <PageHeader
        title="Logo Link"
        subtitle="One image URL. Any company logo, served over our CDN. No SDK required."
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card">
          <label className="block text-sm font-medium">Company domain</label>
          <input
            value={domain}
            onChange={(e) => setDomain(e.target.value)}
            className="mt-1.5 w-full rounded-lg border border-neutral-200 px-3 py-2.5 font-mono text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100"
          />

          <p className="mt-6 text-sm font-medium">Image URL</p>
          <div className="mt-1.5 flex items-center gap-2 rounded-lg bg-neutral-100 px-3 py-2.5">
            <code className="flex-1 truncate font-mono text-xs">{src}</code>
            <button className="text-xs font-semibold text-brand-600">Copy</button>
          </div>

          <p className="mt-4 text-sm font-medium">Embed code</p>
          <pre className="code-scroll mt-1.5 overflow-x-auto rounded-lg bg-[#0b0b12] px-4 py-3 font-mono text-xs leading-6 text-green-300">
            {tag}
          </pre>
        </div>

        <div className="card flex flex-col">
          <p className="text-sm font-medium">Preview</p>
          <div className="mt-3 flex flex-1 items-center justify-center rounded-xl border border-dashed border-neutral-300 bg-neutral-50 py-16">
            <div className="text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-600 text-2xl font-bold text-white">
                {domain[0]?.toUpperCase()}
              </div>
              <p className="mt-3 font-mono text-xs text-ink-muted">{domain}</p>
            </div>
          </div>
          <div className="mt-4 flex items-center justify-between rounded-lg bg-neutral-50 px-4 py-3 text-sm">
            <span className="text-ink-muted">Logo Link</span>
            <span className="font-semibold text-green-600">Included in your plan</span>
          </div>
        </div>
      </div>
    </div>
  );
}
