import { H2, P, Code, CodeBlock, Callout } from "@/components/docs/DocsUI";

export const metadata = { title: "Errors & rate limits — ScrapeFlow Docs" };

const CODES = [
  ["400", "bad_request", "Malformed request or invalid parameters."],
  ["401", "unauthorized", "Missing or invalid API key."],
  ["402", "budget_exceeded", "Monthly budget cap reached for this key."],
  ["404", "not_found", "The target URL or resource could not be reached."],
  ["422", "unprocessable", "The page could not be parsed into the requested format."],
  ["429", "rate_limited", "Too many requests — back off and retry."],
  ["500", "server_error", "Unexpected error on our side. Safe to retry."],
  ["504", "timeout", "The target site took too long to respond."],
];

export default function ErrorsPage() {
  return (
    <>
      <p className="text-sm font-semibold text-brand-600">Platform</p>
      <h1 className="mt-2 text-4xl font-bold tracking-tight">
        Errors &amp; rate limits
      </h1>
      <p className="mt-4 text-lg text-ink-soft">
        Consistent, typed errors across every endpoint and SDK.
      </p>

      <H2 id="shape">Error shape</H2>
      <CodeBlock
        lang="json"
        code={`{
  "success": false,
  "error": {
    "code": "rate_limited",
    "message": "Rate limit exceeded. Retry after 4s.",
    "status": 429,
    "retry_after": 4
  }
}`}
      />

      <H2 id="codes">Status codes</H2>
      <div className="mt-5 overflow-hidden rounded-xl border border-neutral-200">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-neutral-200 bg-neutral-50 text-left text-xs uppercase tracking-wide text-ink-muted">
              <th className="px-4 py-2.5 font-medium">Status</th>
              <th className="px-4 py-2.5 font-medium">Code</th>
              <th className="px-4 py-2.5 font-medium">Meaning</th>
            </tr>
          </thead>
          <tbody>
            {CODES.map(([s, c, m]) => (
              <tr key={c} className="border-b border-neutral-100 last:border-0">
                <td className="px-4 py-3 font-mono text-[13px]">{s}</td>
                <td className="px-4 py-3 font-mono text-[13px] text-brand-700">{c}</td>
                <td className="px-4 py-3 text-ink-soft">{m}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <H2 id="rate-limits">Rate limits</H2>
      <P>
        Limits scale with your plan — from 30 req/min on Free to 600 req/min on
        Growth. Each response includes <Code>X-RateLimit-Remaining</Code> and{" "}
        <Code>X-RateLimit-Reset</Code> headers.
      </P>

      <Callout type="success">
        The official SDKs handle <Code>429</Code> and <Code>5xx</Code> for you
        with exponential backoff. Only failures after <Code>maxRetries</Code>
        surface as exceptions — and none of them consume credits.
      </Callout>
    </>
  );
}
