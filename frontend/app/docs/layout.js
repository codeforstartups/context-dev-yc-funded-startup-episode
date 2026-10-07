import DocsHeader from "@/components/docs/DocsHeader";
import DocsSidebar from "@/components/docs/DocsSidebar";

export const metadata = {
  title: "Docs — ScrapeFlow",
  description: "API reference and guides for the ScrapeFlow web data API.",
};

export default function DocsLayout({ children }) {
  return (
    <div className="min-h-screen bg-white">
      <DocsHeader />
      <div className="mx-auto flex max-w-[1400px] gap-8 px-5">
        <aside className="hidden w-60 shrink-0 py-10 lg:block">
          <div className="sticky top-20 max-h-[calc(100vh-6rem)] overflow-y-auto pr-2">
            <DocsSidebar />
          </div>
        </aside>

        <main className="min-w-0 flex-1 py-10">
          <article className="mx-auto max-w-3xl">{children}</article>
        </main>
      </div>
    </div>
  );
}
