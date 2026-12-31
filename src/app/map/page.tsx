"use client";

import React, { useCallback, useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { RefreshCw } from "lucide-react";
import { DbErrorBanner } from "@/components/DbErrorBanner";
import { BUSINESS_CATEGORIES } from "@/data/categories";
import { PRAKASAM_MANDALS } from "@/data/prakasam-mandals";
import type { BusinessRecord } from "@/lib/types";

const PrakasamMap = dynamic(
  () => import("@/components/PrakasamMap").then((m) => m.PrakasamMap),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[540px] items-center justify-center rounded-xl border border-slate-200 bg-white text-sm text-slate-500">
        Loading Prakasam District interactive map...
      </div>
    ),
  }
);

export default function MapPage() {
  const [mandal, setMandal] = useState("all");
  const [category, setCategory] = useState("all");
  const [businesses, setBusinesses] = useState<BusinessRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorState, setErrorState] = useState<{
    error: string;
    configured?: boolean;
    missing?: string[];
  } | null>(null);

  const [refreshKey, setRefreshKey] = useState(0);

  const loadPoints = useCallback(() => {
    setLoading(true);
    setErrorState(null);
    setRefreshKey((k) => k + 1);
  }, []);

  useEffect(() => {
    let active = true;
    const sp = new URLSearchParams({ limit: "100", page: "1" });
    if (mandal !== "all") sp.set("mandal", mandal);
    if (category !== "all") sp.set("category", category);

    fetch(`/api/businesses?${sp.toString()}`, { cache: "no-store" })
      .then((res) => res.json().then((data) => ({ ok: res.ok, data })))
      .then(({ ok, data }) => {
        if (!active) return;
        if (!ok || !data.ok) {
          setErrorState({
            error: data.error || "Failed to load map locations.",
            configured: data.configured,
            missing: data.missing,
          });
        } else {
          setBusinesses(data.businesses || []);
        }
      })
      .catch((err) => {
        if (!active) return;
        setErrorState({ error: err instanceof Error ? err.message : "Network error" });
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [mandal, category, refreshKey]);

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold text-[#111827] sm:text-2xl">
            Prakasam District Map View
          </h1>
          <p className="text-sm text-slate-600">
            Official Prakasam District boundary polygon (blue outline) • Blue pins have websites, amber pins lack recorded websites
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={mandal}
            onChange={(e) => setMandal(e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs focus:border-[#2563EB] focus:outline-none"
          >
            <option value="all">All 28 Mandals</option>
            {PRAKASAM_MANDALS.map((m) => (
              <option key={m.slug} value={m.slug}>
                {m.name}
              </option>
            ))}
          </select>

          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs focus:border-[#2563EB] focus:outline-none"
          >
            <option value="all">All Categories</option>
            {BUSINESS_CATEGORIES.map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.name}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={loadPoints}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </button>
        </div>
      </div>

      {errorState && (
        <DbErrorBanner
          error={errorState.error}
          configured={errorState.configured}
          missing={errorState.missing}
          onRetry={loadPoints}
        />
      )}

      {!errorState && <PrakasamMap businesses={businesses} />}
    </div>
  );
}
