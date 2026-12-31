"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Building2,
  Clock,
  Gem,
  Grid2x2,
  Info,
  MapPin,
  RefreshCw,
  Shirt,
  ShoppingCart,
  Store,
  Target,
  Utensils,
} from "lucide-react";
import { CategoryIcon } from "@/components/CategoryIcon";
import { DbErrorBanner } from "@/components/DbErrorBanner";
import type { DirectoryStats } from "@/lib/types";

export default function DashboardPage() {
  const [stats, setStats] = useState<DirectoryStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshKey, setRefreshKey] = useState(0);
  const [errorState, setErrorState] = useState<{ error: string } | null>(null);

  const loadStats = useCallback(() => {
    setLoading(true);
    setErrorState(null);
    setRefreshKey((k) => k + 1);
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/stats", { cache: "no-store" })
      .then((res) => res.json().then((data) => ({ ok: res.ok, data })))
      .then(({ ok, data }) => {
        if (!active) return;
        if (!ok || !data.ok) {
          setErrorState({
            error: data.error || "Unable to fetch dashboard statistics.",
          });
          setStats(null);
        } else {
          setStats(data.stats);
        }
      })
      .catch((err) => {
        if (!active) return;
        setErrorState({
          error: err instanceof Error ? err.message : "Failed to connect to stats API",
        });
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [refreshKey]);

  const kpis = stats
    ? [
        {
          label: "Total Collected Businesses",
          value: stats.total_businesses.toLocaleString(),
          icon: Building2,
          href: "/businesses",
          accent: "bg-blue-50 text-[#2563EB]",
        },
        {
          label: "Total Jewellery Shops",
          value: stats.total_jewellery.toLocaleString(),
          icon: Gem,
          href: "/jewellery",
          accent: "bg-amber-50 text-amber-600",
        },
        {
          label: "Total Clothing Shops",
          value: stats.total_clothing.toLocaleString(),
          icon: Shirt,
          href: "/clothing",
          accent: "bg-indigo-50 text-indigo-600",
        },
        {
          label: "Total Retail Shops",
          value: stats.total_retail.toLocaleString(),
          icon: Store,
          href: "/retail",
          accent: "bg-emerald-50 text-emerald-600",
        },
        {
          label: "Total Supermarkets",
          value: stats.total_supermarkets.toLocaleString(),
          icon: ShoppingCart,
          href: "/businesses?category=supermarkets",
          accent: "bg-cyan-50 text-cyan-600",
        },
        {
          label: "Total Restaurants & Hotels",
          value: stats.total_restaurants.toLocaleString(),
          icon: Utensils,
          href: "/businesses?category=restaurants",
          accent: "bg-rose-50 text-rose-600",
        },
        {
          label: "Total Business Categories",
          value: `${stats.active_categories} / ${stats.total_categories}`,
          icon: Grid2x2,
          href: "/categories",
          accent: "bg-violet-50 text-violet-600",
        },
        {
          label: "Last Successful Update",
          value: stats.last_updated
            ? new Date(stats.last_updated).toLocaleDateString("en-IN", {
                day: "2-digit",
                month: "short",
                year: "numeric",
              })
            : "Not available",
          icon: Clock,
          href: "/sync",
          accent: "bg-teal-50 text-teal-700",
        },
      ]
    : [];

  const maxMandalCount = stats
    ? Math.max(1, ...stats.mandal_counts.map((m) => m.business_count))
    : 1;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold text-[#111827] sm:text-2xl">
            Prakasam District Business Intelligence
          </h1>
          <p className="text-sm text-slate-600">
            Verified OpenStreetMap directory across all 28 official mandals of Prakasam District, Andhra Pradesh
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={loadStats}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </button>
          <Link
            href="/lead-finder"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#2563EB] px-3.5 py-2 text-xs font-medium text-white hover:bg-blue-700"
          >
            <Target className="h-3.5 w-3.5" />
            Open Lead Finder
          </Link>
        </div>
      </div>

      {errorState && <DbErrorBanner error={errorState.error} onRetry={loadStats} />}

      {loading && !errorState && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, idx) => (
            <div
              key={idx}
              className="h-24 animate-pulse rounded-xl border border-slate-200 bg-white p-4"
            />
          ))}
        </div>
      )}

      {stats && (
        <>
          <div className="flex items-start gap-2.5 rounded-xl border border-blue-200 bg-blue-50/70 p-4 text-xs text-slate-700">
            <Info className="h-4 w-4 shrink-0 text-[#2563EB] mt-0.5" />
            <div>
              <span className="font-semibold text-[#111827]">Dataset Coverage Note:</span>{" "}
              All counts below reflect the{" "}
              <strong>{stats.total_businesses.toLocaleString()}</strong> publicly mapped
              OpenStreetMap commercial establishments verified inside Prakasam District&apos;s 28
              mandals (<code className="font-mono">data/businesses.json</code>) — not an exhaustive
              census of every unregistered shop district-wide. Phone recorded:{" "}
              <strong>{stats.with_phone.toLocaleString()}</strong> • Without website:{" "}
              <strong>{stats.without_website.toLocaleString()}</strong>.
            </div>
          </div>

          {/* 8 KPI Cards */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {kpis.map((kpi) => {
              const Icon = kpi.icon;
              return (
                <Link
                  key={kpi.label}
                  href={kpi.href}
                  className="group rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition-colors hover:border-[#2563EB]/50"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-slate-500">
                      {kpi.label}
                    </span>
                    <div
                      className={`flex h-8 w-8 items-center justify-center rounded-lg ${kpi.accent}`}
                    >
                      <Icon className="h-4 w-4" />
                    </div>
                  </div>
                  <div className="mt-2 text-2xl font-bold text-[#111827]">
                    {kpi.value}
                  </div>
                </Link>
              );
            })}
          </div>

          {/* Mandal-wise, Town-wise, & Category counts */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <h2 className="text-base font-semibold text-[#111827]">
                    Mandal-wise Counts
                  </h2>
                  <p className="text-xs text-slate-500">All 28 Prakasam mandals</p>
                </div>
                <Link
                  href="/mandals"
                  className="text-xs font-medium text-[#2563EB] hover:underline"
                >
                  View All →
                </Link>
              </div>

              <div className="space-y-2.5 max-h-[420px] overflow-y-auto pr-1">
                {stats.mandal_counts.map((m) => {
                  const pct = Math.round((m.business_count / maxMandalCount) * 100);
                  return (
                    <Link
                      key={m.id}
                      href={`/businesses?mandal=${m.slug}`}
                      className="block rounded-lg p-1.5 hover:bg-slate-50"
                    >
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-[#111827] flex items-center gap-1.5">
                          <MapPin className="h-3.5 w-3.5 text-[#2563EB]" />
                          {m.name}
                        </span>
                        <span className="font-semibold text-slate-700">
                          {m.business_count.toLocaleString()}
                        </span>
                      </div>
                      <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                        <div
                          className="h-full rounded-full bg-[#2563EB]"
                          style={{
                            width: `${m.business_count > 0 ? Math.max(4, pct) : 0}%`,
                          }}
                        />
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <h2 className="text-base font-semibold text-[#111827]">
                    Town & Village Counts
                  </h2>
                  <p className="text-xs text-slate-500">Top localities in dataset</p>
                </div>
                <Link
                  href="/businesses"
                  className="text-xs font-medium text-[#2563EB] hover:underline"
                >
                  Filter →
                </Link>
              </div>

              <div className="space-y-2 max-h-[420px] overflow-y-auto pr-1">
                {stats.town_counts.slice(0, 20).map((t) => (
                  <Link
                    key={`${t.mandal_slug}:${t.town}`}
                    href={`/businesses?town=${encodeURIComponent(t.town)}`}
                    className="flex items-center justify-between rounded-lg border border-slate-100 px-3 py-2 text-xs hover:border-blue-200 hover:bg-blue-50/40"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-medium text-[#111827]">{t.town}</p>
                      <p className="text-[11px] text-slate-400">{t.mandal_name} Mandal</p>
                    </div>
                    <span className="ml-2 shrink-0 rounded-full bg-slate-100 px-2 py-0.5 font-semibold text-slate-700">
                      {t.business_count.toLocaleString()}
                    </span>
                  </Link>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <h2 className="text-base font-semibold text-[#111827]">
                    Categories Breakdown
                  </h2>
                  <p className="text-xs text-slate-500">Collected commercial sectors</p>
                </div>
                <Link
                  href="/categories"
                  className="text-xs font-medium text-[#2563EB] hover:underline"
                >
                  All {stats.total_categories} →
                </Link>
              </div>

              <div className="space-y-2 max-h-[420px] overflow-y-auto pr-1">
                {stats.category_counts
                  .slice()
                  .sort((a, b) => b.business_count - a.business_count)
                  .slice(0, 15)
                  .map((cat) => (
                    <Link
                      key={cat.id}
                      href={`/businesses?category=${cat.slug}`}
                      className="flex items-center justify-between rounded-lg border border-slate-100 px-3 py-2 text-xs hover:border-blue-200 hover:bg-blue-50/40"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <CategoryIcon
                          name={cat.icon}
                          className="h-4 w-4 shrink-0 text-[#2563EB]"
                        />
                        <span className="truncate font-medium text-[#111827]">
                          {cat.name}
                        </span>
                      </div>
                      <span className="ml-2 shrink-0 rounded-full bg-slate-100 px-2 py-0.5 font-semibold text-slate-700">
                        {cat.business_count.toLocaleString()}
                      </span>
                    </Link>
                  ))}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
