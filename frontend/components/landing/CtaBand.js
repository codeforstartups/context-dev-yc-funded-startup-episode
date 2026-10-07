import Link from "next/link";

export default function CtaBand() {
  return (
    <section className="container-x py-16">
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-600 to-brand-800 px-8 py-14 text-center text-white shadow-soft">
        <div className="pointer-events-none absolute inset-0 opacity-20 [background-image:radial-gradient(circle_at_20%_20%,white_1px,transparent_1px)] [background-size:26px_26px]" />
        <div className="relative">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold uppercase tracking-wide">
            Up to 80% cheaper
          </span>
          <h2 className="mx-auto mt-5 max-w-2xl text-3xl font-bold tracking-tight sm:text-4xl">
            Same web data. Serverless economics. A better price.
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-white/80">
            Built on AWS Lambda, DynamoDB, and SQS/SNS fan-out — we pass the
            efficiency straight to your bill.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link href="/signup" className="btn-light px-6 py-3 text-base">
              Start for free
            </Link>
            <Link
              href="/pricing"
              className="btn px-6 py-3 text-base text-white ring-1 ring-white/30 hover:bg-white/10"
            >
              Compare pricing
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
