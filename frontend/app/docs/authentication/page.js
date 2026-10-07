import { H2, P, Code, CodeBlock, Callout } from "@/components/docs/DocsUI";

export const metadata = { title: "Authentication — ScrapeFlow Docs" };

export default function Authentication() {
  return (
    <>
      <p className="text-sm font-semibold text-brand-600">Get started</p>
      <h1 className="mt-2 text-4xl font-bold tracking-tight">Authentication</h1>
      <p className="mt-4 text-lg text-ink-soft">
        Every request is authenticated with a bearer token.
      </p>

      <H2 id="api-keys">API keys</H2>
      <P>
        Pass your key in the <Code>Authorization</Code> header as a bearer token.
        Keys come in two flavours: <Code>sf_live_*</Code> for production and{" "}
        <Code>sf_test_*</Code> for staging and local development.
      </P>
      <CodeBlock
        lang="bash"
        code={`Authorization: Bearer sf_live_9x2a...`}
      />

      <Callout type="warn">
        <strong>Never expose keys in client-side code.</strong> Call ScrapeFlow
        from your backend or a serverless function. If a key leaks, revoke it in{" "}
        <Code>Dashboard → API Keys</Code> — the request that leaked it keeps
        working only until you revoke.
      </Callout>

      <H2 id="scopes">Per-key budgets &amp; scopes</H2>
      <P>
        Each key can carry its own monthly budget cap and rate limit, so you can
        give staging a small budget and production a larger one. When a key hits
        its cap, its requests pause automatically instead of overflowing your
        bill.
      </P>

      <H2 id="rotation">Rotation</H2>
      <P>
        Create a new key, deploy it, then revoke the old one — zero downtime. We
        recommend rotating production keys every 90 days.
      </P>
    </>
  );
}
