import Link from "next/link";
import Logo from "@/components/Logo";

export default function DocsHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-neutral-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-[1400px] items-center gap-6 px-5">
        <Link href="/" className="flex items-center">
          <Logo />
        </Link>

        <div className="ml-2 hidden items-center gap-5 text-sm text-ink-soft md:flex">
          <Link href="/docs" className="font-medium text-ink">
            Documentation
          </Link>
          <Link href="/docs/api/scrape" className="hover:text-ink">
            API Reference
          </Link>
          <Link href="/docs/features" className="hover:text-ink">
            Features
          </Link>
          <Link href="/pricing" className="hover:text-ink">
            Pricing
          </Link>
        </div>

        <div className="ml-auto flex items-center gap-3 text-sm">
          <Link href="#" className="hidden text-ink-soft hover:text-ink sm:block">
            Status
          </Link>
          <Link href="/dashboard" className="btn-brand py-2">
            Get API key
          </Link>
        </div>
      </div>
    </header>
  );
}
