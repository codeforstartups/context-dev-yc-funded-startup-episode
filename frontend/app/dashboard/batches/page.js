import PageHeader from "@/components/dashboard/PageHeader";

export default function Batches() {
  return (
    <div className="px-8 py-10">
      <PageHeader
        title="Batches"
        subtitle="Scrape thousands of URLs or crawl entire sites in one background job."
        action={<button className="btn-brand" disabled>+ New batch</button>}
      />

      <div className="rounded-xl border border-dashed border-neutral-300 bg-neutral-50 px-5 py-16 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-white text-xl shadow-card">
          ▤
        </div>
        <p className="mt-4 font-medium text-ink">No batches yet</p>
        <p className="mt-1 text-sm text-ink-muted">
          Bulk jobs will run through the SNS → SQS fan-out on the backend. For now,
          use <a href="/dashboard/workflows" className="text-brand-600 hover:underline">Workflows</a> to
          process one URL at a time.
        </p>
      </div>
    </div>
  );
}
