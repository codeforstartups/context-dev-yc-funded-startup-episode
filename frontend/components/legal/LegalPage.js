import Navbar from "@/components/landing/Navbar";
import Footer from "@/components/landing/Footer";

export default function LegalPage({ title, updated, children }) {
  return (
    <main>
      <Navbar />
      <div className="container-x py-16">
        <div className="mx-auto max-w-3xl">
          <h1 className="text-4xl font-bold tracking-tight">{title}</h1>
          <p className="mt-3 text-sm text-ink-muted">Last updated: {updated}</p>
          <div className="legal mt-8">{children}</div>
        </div>
      </div>
      <Footer />
    </main>
  );
}

export function Section({ n, title, children }) {
  return (
    <section className="mt-8">
      <h2 className="text-xl font-semibold text-ink">
        {n}. {title}
      </h2>
      <div className="mt-3 space-y-3 leading-7 text-ink-soft">{children}</div>
    </section>
  );
}
