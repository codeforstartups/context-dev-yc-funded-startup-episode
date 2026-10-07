import { H2, H3, P, Code, Callout } from "@/components/docs/DocsUI";
import CostCalculator from "@/components/docs/CostCalculator";

export const metadata = { title: "Pricing & credits — ScrapeFlow Docs" };

const CREDIT_COSTS = [
  ["Scrape (1 format)", "1 credit"],
  ["Scrape (each extra format)", "+1 credit"],
  ["Map", "1 credit"],
  ["Search", "2 credits"],
  ["Brand lookup", "2 credits"],
  ["Crawl", "1 credit / page"],
  ["Batch", "1 credit / URL"],
  ["Monitor", "1 credit / check"],
  ["Answers (research)", "5 credits"],
];

const AWS_BREAKDOWN = [
  ["API Gateway (HTTP API)", "1 request", "$0.0000010"],
  ["Router Lambda (128 MB, 80 ms)", "1 invoke", "$0.0000004"],
  ["SNS publish", "1 message", "$0.0000005"],
  ["SQS (send + receive + delete)", "3 requests", "$0.0000012"],
  ["Scraper Lambda (1.5 GB, 3.5 s)", "1 invoke", "$0.0000877"],
  ["DynamoDB write (on-demand)", "1 WCU", "$0.0000013"],
  ["S3 (screenshot PUT + storage)", "1 object", "$0.0000050"],
  ["Data transfer out (~50 KB result)", "egress", "$0.0000045"],
];

export default function PricingModel() {
  return (
    <>
      <p className="text-sm font-semibold text-brand-600">Get started</p>
      <h1 className="mt-2 text-4xl font-bold tracking-tight">
        Pricing &amp; credits
      </h1>
      <p className="mt-4 text-lg text-ink-soft">
        One balance of credits powers every API. Here is exactly what each call
        costs — and what it costs us to run, so you can see why ScrapeFlow is
        cheaper.
      </p>

      <H2 id="credits">What a credit buys</H2>
      <P>
        Credits are the single unit across all endpoints. You are only charged on
        a successful <Code>2xx</Code> response.
      </P>
      <div className="mt-5 overflow-hidden rounded-xl border border-neutral-200">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-neutral-200 bg-neutral-50 text-left text-xs uppercase tracking-wide text-ink-muted">
              <th className="px-4 py-2.5 font-medium">Operation</th>
              <th className="px-4 py-2.5 font-medium">Cost</th>
            </tr>
          </thead>
          <tbody>
            {CREDIT_COSTS.map(([op, cost]) => (
              <tr key={op} className="border-b border-neutral-100 last:border-0">
                <td className="px-4 py-3">{op}</td>
                <td className="px-4 py-3 font-mono text-[13px] text-brand-700">
                  {cost}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <H2 id="unit-economics">The real unit economics</H2>
      <P>
        A single scrape flows through API Gateway → a router Lambda → SNS → SQS →
        a scraping Lambda → DynamoDB. Because it is all serverless and on-demand,
        we pay per request with zero idle cost. Here is the breakdown for one
        scrape:
      </P>
      <div className="mt-5 overflow-hidden rounded-xl border border-neutral-200">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-neutral-200 bg-neutral-50 text-left text-xs uppercase tracking-wide text-ink-muted">
              <th className="px-4 py-2.5 font-medium">Component</th>
              <th className="px-4 py-2.5 font-medium">Per scrape</th>
              <th className="px-4 py-2.5 font-medium text-right">Cost</th>
            </tr>
          </thead>
          <tbody>
            {AWS_BREAKDOWN.map(([c, unit, cost]) => (
              <tr key={c} className="border-b border-neutral-100 last:border-0">
                <td className="px-4 py-3">{c}</td>
                <td className="px-4 py-3 text-ink-muted">{unit}</td>
                <td className="px-4 py-3 text-right font-mono text-[13px]">
                  {cost}
                </td>
              </tr>
            ))}
            <tr className="border-t-2 border-neutral-200 bg-neutral-50 font-semibold">
              <td className="px-4 py-3">Infrastructure subtotal</td>
              <td className="px-4 py-3 text-ink-muted">excl. proxy</td>
              <td className="px-4 py-3 text-right font-mono text-[13px]">
                ~$0.0000966
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <Callout type="info">
        <strong>Proxy bandwidth is the real variable.</strong> Compute and
        messaging cost fractions of a cent; the dominant cost is egress through
        proxies. Direct fetches are effectively free, datacenter proxies add
        ~$0.0007/scrape, and residential proxies ~$0.0044. We route each request
        through the cheapest tier that works, then pass the savings on.
      </Callout>

      <H2 id="calculator">Cost calculator</H2>
      <P>
        Estimate your monthly cost, compare it against Context.dev list pricing,
        and see the serverless cost underneath.
      </P>
      <CostCalculator />

      <H2 id="why-cheaper">Why ScrapeFlow is cheaper</H2>
      <ul className="mt-4 space-y-2 text-ink-soft">
        <li>
          • <strong>No idle servers.</strong> Lambda scales to zero — we never
          bill you for a warm fleet waiting for traffic.
        </li>
        <li>
          • <strong>Fan-out, not over-provisioning.</strong> SNS → SQS spreads
          bursts across ephemeral workers instead of a fixed cluster.
        </li>
        <li>
          • <strong>Smart proxy routing.</strong> We only reach for residential
          proxies when a site demands it, keeping blended bandwidth low.
        </li>
        <li>
          • <strong>On-demand storage.</strong> DynamoDB and S3 are pay-per-use,
          so cold data costs almost nothing.
        </li>
      </ul>

      <H3 id="per-credit">Per-credit comparison</H3>
      <div className="mt-5 overflow-hidden rounded-xl border border-neutral-200">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-neutral-200 bg-neutral-50 text-left text-xs uppercase tracking-wide text-ink-muted">
              <th className="px-4 py-2.5 font-medium">Tier</th>
              <th className="px-4 py-2.5 font-medium">ScrapeFlow / credit</th>
              <th className="px-4 py-2.5 font-medium">Context.dev / credit</th>
              <th className="px-4 py-2.5 font-medium">You save</th>
            </tr>
          </thead>
          <tbody>
            {[
              ["Developer", "$0.00036", "$0.00253", "~86%"],
              ["Pro", "$0.00016", "$0.00079", "~80%"],
              ["Growth", "$0.00013", "$0.00060", "~78%"],
              ["Overage (Growth)", "$0.0003", "$0.0014", "~79%"],
            ].map((r) => (
              <tr key={r[0]} className="border-b border-neutral-100 last:border-0">
                <td className="px-4 py-3 font-medium">{r[0]}</td>
                <td className="px-4 py-3 font-mono text-[13px] text-brand-700">{r[1]}</td>
                <td className="px-4 py-3 font-mono text-[13px] text-ink-muted">{r[2]}</td>
                <td className="px-4 py-3 font-semibold text-green-600">{r[3]}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
