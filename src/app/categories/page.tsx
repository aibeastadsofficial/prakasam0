"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { RefreshCw } from "lucide-react";
import { CategoryIcon } from "@/components/CategoryIcon";
import { DbErrorBanner } from "@/components/DbErrorBanner";
import type { CategoryRecord } from "@/lib/types";

export default function CategoriesPage() {
  const [categories, setCategories] = useState<CategoryRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorState, setErrorState] = useState<{
    error: string;
    configured?: boolean;
    missing?: string[];
  } | null>(null);

  const [refreshKey, setRefreshKey] = useState(0);

  const loadCategories = useCallback(() => {
    setLoading(true);
    setErrorState(null);
    setRefreshKey((k) => k + 1);
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/categories", { cache: "no-store" })
      .then((res) => res.json().then((data) => ({ ok: res.ok, data })))
      .then(({ ok, data }) => {
        if (!active) return;
        if (!ok || !data.ok) {
          setErrorState({
            error: data.error || "Failed to load categories.",
            configured: data.configured,
            missing: data.missing,
          });
        } else {
          setCategories(data.categories || []);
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
  }, [refreshKey]);

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-[#111827] sm:text-2xl">
            All Business Categories (28 Sectors)
          </h1>
          <p className="text-sm text-slate-600">
            Select any category to filter verified businesses in Prakasam District
          </p>
        </div>
        <button
          type="button"
          onClick={loadCategories}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
          Refresh
        </button>
      </div>

      {errorState && (
        <DbErrorBanner
          error={errorState.error}
          configured={errorState.configured}
          missing={errorState.missing}
          onRetry={loadCategories}
        />
      )}

      {!errorState && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {loading
            ? Array.from({ length: 12 }).map((_, idx) => (
                <div
                  key={idx}
                  className="h-24 animate-pulse rounded-xl border border-slate-200 bg-white p-4"
                />
              ))
            : categories.map((cat) => (
                <Link
                  key={cat.id}
                  href={`/businesses?category=${cat.slug}`}
                  className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition-colors hover:border-[#2563EB]/50"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-[#2563EB]">
                      <CategoryIcon name={cat.icon} className="h-5 w-5" />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-[#111827]">
                        {cat.name}
                      </p>
                      <p className="text-[11px] text-slate-500">{cat.category_group}</p>
                    </div>
                  </div>
                  <span className="ml-2 shrink-0 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-800">
                    {(cat.business_count ?? 0).toLocaleString()}
                  </span>
                </Link>
              ))}
        </div>
      )}
    </div>
  );
}
