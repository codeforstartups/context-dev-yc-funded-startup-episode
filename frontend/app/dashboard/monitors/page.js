import PageHeader from "@/components/dashboard/PageHeader";

export default function Monitors() {
  return (
    <div className="px-8 py-10">
      <PageHeader
        title="Monitors"
        subtitle="Watch pages for changes and send updates to your webhook."
        action={<button className="btn-brand" disabled>+ New monitor</button>}
      />

      <div className="rounded-xl border border-dashed border-neutral-300 bg-neutral-50 px-5 py-16 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-white text-xl shadow-card">
          ◉
        </div>
        <p className="mt-4 font-medium text-ink">No monitors yet</p>
        <p className="mt-1 text-sm text-ink-muted">
          Scheduled page monitoring is coming next — it will run on the backend
          (EventBridge) and post change diffs to your webhook.
        </p>
      </div>
    </div>
  );
}
