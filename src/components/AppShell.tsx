"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Activity,
  BookmarkCheck,
  Building2,
  CheckCircle2,
  Download,
  Gem,
  Grid2x2,
  LayoutDashboard,
  Map as MapIcon,
  MapPin,
  Menu,
  RefreshCw,
  Search,
  Shirt,
  Store,
  Target,
  X,
} from "lucide-react";

const NAV_ITEMS = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/businesses", label: "All Businesses", icon: Building2 },
  { href: "/mandals", label: "Mandals", icon: MapPin },
  { href: "/jewellery", label: "Gold & Jewellery Shops", icon: Gem },
  { href: "/clothing", label: "Clothing Shops", icon: Shirt },
  { href: "/retail", label: "Retail Shops", icon: Store },
  { href: "/categories", label: "All Categories", icon: Grid2x2 },
  { href: "/map", label: "Map View", icon: MapIcon },
  { href: "/lead-finder", label: "Lead Finder", icon: Target },
  { href: "/saved", label: "Saved Businesses", icon: BookmarkCheck },
  { href: "/export", label: "Export Data", icon: Download },
  { href: "/sync", label: "Data Refresh", icon: RefreshCw },
  { href: "/health", label: "System Health", icon: Activity },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [quickSearch, setQuickSearch] = useState("");

  const handleQuickSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = quickSearch.trim();
    if (!q) return;
    router.push(`/businesses?q=${encodeURIComponent(q)}`);
    setMobileOpen(false);
  };

  const renderNavLinks = () => (
    <nav className="flex-1 space-y-1 px-3 py-4 overflow-y-auto sidebar-scroll">
      {NAV_ITEMS.map((item) => {
        const Icon = item.icon;
        const active =
          item.href === "/"
            ? pathname === "/"
            : pathname === item.href || pathname.startsWith(`${item.href}/`);
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={() => setMobileOpen(false)}
            className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
              active
                ? "bg-[#2563EB] text-white"
                : "text-slate-300 hover:bg-slate-800 hover:text-white"
            }`}
          >
            <Icon className="h-4 w-4 shrink-0" />
            <span className="truncate">{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="flex min-h-screen bg-[#F8FAFC] text-[#111827]">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col bg-[#0F172A] text-white lg:flex">
        <div className="flex h-16 items-center gap-2.5 border-b border-slate-800 px-5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#2563EB] text-white font-bold text-sm">
            PD
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-white">Prakasam Directory</p>
            <p className="truncate text-[11px] text-slate-400">Andhra Pradesh • 28 Mandals</p>
          </div>
        </div>
        {renderNavLinks()}
        <div className="border-t border-slate-800 p-4 text-[11px] text-slate-400">
          <p className="font-medium text-slate-300">Official Coverage</p>
          <p className="mt-0.5">Prakasam District Only (Ongole, Kandukur & Addanki Divs)</p>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/60"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-50 flex w-72 max-w-[85vw] flex-col bg-[#0F172A] text-white shadow-2xl">
            <div className="flex h-16 items-center justify-between border-b border-slate-800 px-5">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#2563EB] text-white font-bold text-sm">
                  PD
                </div>
                <span className="text-sm font-semibold">Prakasam Directory</span>
              </div>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
                aria-label="Close navigation"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {renderNavLinks()}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 sm:px-6">
          <div className="flex items-center gap-3 flex-1 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 lg:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>

            <form onSubmit={handleQuickSearch} className="relative flex-1 max-w-xl">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={quickSearch}
                onChange={(e) => setQuickSearch(e.target.value)}
                placeholder="Search e.g. 'Gold shops in Ongole' or 'Businesses without website in Ongole'"
                className="w-full rounded-lg border border-slate-200 bg-[#F8FAFC] py-2 pl-9 pr-4 text-sm text-[#111827] placeholder:text-slate-400 focus:border-[#2563EB] focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
            </form>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Link
              href="/export"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              <Download className="h-3.5 w-3.5 text-[#2563EB]" />
              <span className="hidden sm:inline">Export CSV</span>
            </Link>
            <Link
              href="/health"
              className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700 hover:bg-emerald-100"
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">OSM Dataset Ready</span>
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6">{children}</main>
      </div>
    </div>
  );
}
