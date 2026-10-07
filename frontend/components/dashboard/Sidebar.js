"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Logo from "@/components/Logo";
import { useAuth } from "@/components/auth/AuthProvider";
import { getUserProfile } from "@/lib/userStore";

const PRODUCTS = [
  { label: "Data APIs", href: "/dashboard/data-apis", icon: "◈", chevron: true },
  { label: "Workflows", href: "/dashboard/workflows", icon: "🧩" },
  { label: "Monitors", href: "/dashboard/monitors", icon: "◉" },
  { label: "Batches", href: "/dashboard/batches", icon: "▤" },
  { label: "Logo Link", href: "/dashboard/logo-link", icon: "🔗" },
];

const WORKSPACE = [
  { label: "Cost & Budgets", href: "/dashboard/cost", icon: "💸" },
  { label: "API Keys", href: "/dashboard/api-keys", icon: "🔑" },
  { label: "Usage", href: "/dashboard/usage", icon: "📊" },
  { label: "Team", href: "/dashboard/team", icon: "👥" },
];

function NavLink({ item, active }) {
  return (
    <Link
      href={item.href}
      className={`flex items-center justify-between rounded-lg px-3 py-2 text-sm transition-colors ${
        active
          ? "bg-neutral-100 font-medium text-ink"
          : "text-ink-soft hover:bg-neutral-50"
      }`}
    >
      <span className="flex items-center gap-2.5">
        <span className="text-[13px] text-ink-muted">{item.icon}</span>
        {item.label}
      </span>
      {item.chevron && <span className="text-ink-muted">›</span>}
    </Link>
  );
}

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();
  const isActive = (href) =>
    href === "/dashboard" ? pathname === href : pathname.startsWith(href);

  const displayName = user?.displayName || user?.email?.split("@")[0] || "Guest";
  const initial = displayName.charAt(0).toUpperCase();

  const [credits, setCredits] = useState(null);
  useEffect(() => {
    if (user) getUserProfile(user.uid).then((p) => setCredits(p?.credits ?? null));
  }, [user]);
  const lowCredits = credits != null && credits < 500;

  const handleLogout = async () => {
    await logout();
    router.push("/login");
  };

  return (
    <aside className="flex h-screen w-64 shrink-0 flex-col border-r border-neutral-200 bg-white px-3 py-4">
      <div className="flex items-center justify-between px-2">
        <Link href="/" className="flex items-center gap-2 text-sm font-semibold">
          <Logo />
        </Link>
        <button className="text-ink-muted">⌕</button>
      </div>

      <nav className="mt-6 flex-1 overflow-y-auto">
        <NavLink
          item={{ label: "Overview", href: "/dashboard", icon: "⌂" }}
          active={isActive("/dashboard")}
        />

        <p className="mt-5 px-3 text-[11px] font-semibold uppercase tracking-wide text-ink-muted">
          Products
        </p>
        <div className="mt-1 flex flex-col gap-0.5">
          {PRODUCTS.map((item) => (
            <NavLink key={item.href} item={item} active={isActive(item.href)} />
          ))}
        </div>

        <p className="mt-5 px-3 text-[11px] font-semibold uppercase tracking-wide text-ink-muted">
          Workspace
        </p>
        <div className="mt-1 flex flex-col gap-0.5">
          {WORKSPACE.map((item) => (
            <NavLink key={item.href} item={item} active={isActive(item.href)} />
          ))}
        </div>
      </nav>

      <div className="mt-4">
        <div
          className={`rounded-xl border p-3 ${
            lowCredits ? "border-orange-200 bg-orange-50" : "border-neutral-200 bg-neutral-50"
          }`}
        >
          <div className="flex items-center justify-between text-xs">
            <span
              className={`flex items-center gap-1.5 font-medium ${
                lowCredits ? "text-orange-700" : "text-ink-soft"
              }`}
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  lowCredits ? "bg-orange-500" : "bg-green-500"
                }`}
              />
              {lowCredits ? "Running low" : "Credits"}
            </span>
            <span className={lowCredits ? "text-orange-600" : "text-ink-muted"}>
              {credits == null ? "…" : `${credits.toLocaleString()} left`}
            </span>
          </div>
          <Link href="/pricing" className="btn-brand mt-2.5 w-full py-2 text-xs">
            Upgrade ↗
          </Link>
        </div>

        <div className="mt-3 flex flex-col gap-0.5 text-sm text-ink-soft">
          <Link href="#" className="rounded-lg px-3 py-1.5 hover:bg-neutral-50">
            ⦿ Help
          </Link>
          <Link href="#" className="rounded-lg px-3 py-1.5 hover:bg-neutral-50">
            {"</>"} Documentation
          </Link>
        </div>

        <div className="mt-2 flex items-center gap-2 rounded-lg px-3 py-2">
          <Link
            href="/dashboard/profile"
            className="flex min-w-0 flex-1 items-center gap-2 rounded-md hover:opacity-80"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-brand-600 text-xs font-semibold text-white">
              {initial}
            </span>
            <span className="min-w-0 flex-1 truncate text-sm font-medium">
              {displayName}
            </span>
          </Link>
          <button
            onClick={handleLogout}
            title="Log out"
            className="text-ink-muted transition-colors hover:text-red-500"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
              <path
                d="M16 17l5-5-5-5M21 12H9M12 19H5a2 2 0 01-2-2V7a2 2 0 012-2h7"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        </div>
      </div>
    </aside>
  );
}
