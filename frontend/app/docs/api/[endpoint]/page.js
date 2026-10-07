import { notFound } from "next/navigation";
import Link from "next/link";
import { ENDPOINTS, getEndpoint, BASE_URL } from "@/lib/apiSpec";
import {
  H2,
  P,
  Code,
  CodeBlock,
  CodeTabs,
  ParamTable,
  MethodPill,
} from "@/components/docs/DocsUI";

export function generateStaticParams() {
  return ENDPOINTS.map((e) => ({ endpoint: e.id }));
}

export function generateMetadata({ params }) {
  const ep = getEndpoint(params.endpoint);
  return { title: ep ? `${ep.name} API — ScrapeFlow Docs` : "API — ScrapeFlow" };
}

export default function ApiEndpointPage({ params }) {
  const ep = getEndpoint(params.endpoint);
  if (!ep) notFound();

  const idx = ENDPOINTS.findIndex((e) => e.id === ep.id);
  const next = ENDPOINTS[idx + 1];
  const prev = ENDPOINTS[idx - 1];

  return (
    <>
      <p className="text-sm font-semibold text-brand-600">API reference</p>
      <h1 className="mt-2 text-4xl font-bold tracking-tight">{ep.name}</h1>
      <p className="mt-4 text-lg text-ink-soft">{ep.summary}</p>

      <div className="mt-5 flex flex-wrap items-center gap-2 rounded-xl border border-neutral-200 bg-neutral-50 px-4 py-3 font-mono text-sm">
        <MethodPill method={ep.method} />
        <span className="text-ink">{BASE_URL}</span>
        <span className="font-semibold text-ink">{ep.path}</span>
        <span className="ml-auto text-xs text-ink-muted">{ep.credits}</span>
      </div>

      <P>{ep.description}</P>

      <H2 id="request">Request</H2>
      <CodeTabs tabs={ep.examples} />

      {ep.params?.length > 0 && (
        <>
          <H2 id="parameters">Parameters</H2>
          <ParamTable params={ep.params} />
        </>
      )}

      <H2 id="response">Response</H2>
      <CodeBlock lang="json" code={ep.returns} />

      <div className="mt-12 flex items-center justify-between border-t border-neutral-200 pt-6 text-sm">
        {prev ? (
          <Link href={`/docs/api/${prev.id}`} className="text-brand-600 hover:underline">
            ← {prev.name}
          </Link>
        ) : (
          <span />
        )}
        {next ? (
          <Link href={`/docs/api/${next.id}`} className="text-brand-600 hover:underline">
            {next.name} →
          </Link>
        ) : (
          <Link href="/docs/features" className="text-brand-600 hover:underline">
            Feature list →
          </Link>
        )}
      </div>
    </>
  );
}
