"use client";

import Link from "next/link";
import { useState } from "react";
import Logo from "@/components/Logo";

const NAV = [
  { label: "Products", href: "#products" },
  { label: "Use Cases", href: "#use-cases" },
  { label: "Customers", href: "#customers" },
  { label: "Pricing", href: "/pricing" },
  { label: "Docs", href: "/docs" },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);

  return (
    <div className="sticky top-4 z-50 px-4">
      <nav className="mx-auto flex max-w-container items-center justify-between rounded-full border border-neutral-200/80 bg-white/90 px-4 py-2.5 shadow-soft backdrop-blur-md sm:px-6">
        <Link href="/" className="flex items-center">
          <Logo />
        </Link>

        <div className="hidden items-center gap-7 md:flex">
          {NAV.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              className="text-sm font-medium text-ink-soft transition-colors hover:text-ink"
            >
              {item.label}
            </Link>
          ))}
        </div>

        <div className="hidden items-center gap-2 md:flex">
          <Link
            href="/login"
            className="px-3 text-sm font-medium text-ink-soft transition-colors hover:text-ink"
          >
            Log in
          </Link>
          <Link href="/dashboard" className="btn-dark">
            Go to Dashboard
          </Link>
        </div>

        <button
          className="inline-flex h-9 w-9 items-center justify-center rounded-full text-ink md:hidden"
          onClick={() => setOpen((v) => !v)}
          aria-label="Toggle menu"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
            <path
              d={open ? "M6 6l12 12M18 6L6 18" : "M4 7h16M4 12h16M4 17h16"}
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
        </button>
      </nav>

      {open && (
        <div className="mx-auto mt-2 max-w-container rounded-2xl border border-neutral-200 bg-white p-4 shadow-soft md:hidden">
          <div className="flex flex-col gap-1">
            {NAV.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                className="rounded-lg px-3 py-2 text-sm font-medium text-ink-soft hover:bg-neutral-50"
                onClick={() => setOpen(false)}
              >
                {item.label}
              </Link>
            ))}
            <div className="mt-2 flex gap-2">
              <Link href="#demo" className="btn-light flex-1">
                Book demo
              </Link>
              <Link href="/dashboard" className="btn-dark flex-1">
                Dashboard
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
