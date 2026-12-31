"use client";

import React, { useCallback, useEffect, useState } from "react";
import { CheckCircle2, RefreshCw, Terminal } from "lucide-react";
import { DbErrorBanner } from "@/components/DbErrorBanner";

interface SyncMetaResponse {
  ok: boolean;
  error?: string;
  refreshCommand?: string;
  deploymentNote?: string;
  meta?: {
    district: string;
    state: string;
    boundary_osm_relation_id: number;
    boundary_standard: string;
    source: string;
    last_updated: string;
    total_businesses: number;
    mandals_covered: number;
    batches_succeeded?: number;
    batches_failed?: number;
    outside_boundary_skipped?: number;
    duplicates_skipped?: number;
  };
}

export default function DataSyncPage() {
  const [info, setInfo] = useState<SyncMetaResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshKey, setRefreshKey] = useState(0);

  const reload = useCallback(() => {
    setLoading(true);
    setRefreshKey((k) => k + 1);
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/sync", { cache: "no-store" })
      .then((r) => r.json())
      .then((data: SyncMetaResponse) => {
        if (active) setInfo(data);
      })
      .catch((err) => {
        if (!active) return;
        setInfo({
          ok: false,
          error: err instanceof Error ? err.message : "Failed to load sync status",
        });
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [refreshKey]);

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-[#111827] sm:text-2xl">
            OpenStreetMap Dataset & Manual Refresh
          </h1>
          <p className="text-sm text-slate-600">
            Bundled static dataset at <code className="font-mono">data/businesses.json</code> — zero runtime filesystem writes on Vercel
          </p>
        </div>
        <button
          type="button"
          onClick={reload}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
          Reload
        </button>
      </div>

      {info && !info.ok && <DbErrorBanner error={info.error || "Dataset error"} onRetry={reload} />}

      {info?.ok && info.meta && (
        <>
          <div className="rounded-xl border border-emerald-200 bg-white p-5 shadow-sm space-y-4">
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="h-5 w-5 text-emerald-600" />
              <h2 className="text-base font-semibold text-[#111827]">
                Active Dataset Snapshot
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 text-xs">
              <div className="rounded-lg bg-slate-50 p-3">
                <p className="text-slate-500">Collected Businesses</p>
                <p className="mt-1 text-xl font-bold text-[#111827]">
                  {info.meta.total_businesses.toLocaleString()}
                </p>
              </div>
              <div className="rounded-lg bg-slate-50 p-3">
                <p className="text-slate-500">Mandals Covered</p>
                <p className="mt-1 text-xl font-bold text-[#111827]">
                  {info.meta.mandals_covered} / 28
                </p>
              </div>
              <div className="rounded-lg bg-slate-50 p-3">
                <p className="text-slate-500">Last Updated</p>
                <p className="mt-1 text-sm font-semibold text-[#111827]">
                  {new Date(info.meta.last_updated).toLocaleString("en-IN")}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-2 text-xs text-slate-600 sm:grid-cols-2 pt-2 border-t border-slate-100">
              <p>
                <span className="font-medium text-[#111827]">Boundary Standard:</span>{" "}
                {info.meta.boundary_standard}
              </p>
              <p>
                <span className="font-medium text-[#111827]">Source:</span> {info.meta.source}
              </p>
              <p>
                <span className="font-medium text-[#111827]">Duplicates Removed:</span>{" "}
                {info.meta.duplicates_skipped ?? 0}
              </p>
              <p>
                <span className="font-medium text-[#111827]">Outside Boundary Rejected:</span>{" "}
                {info.meta.outside_boundary_skipped ?? 0}
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm space-y-3">
            <div className="flex items-center gap-2">
              <Terminal className="h-4 w-4 text-[#2563EB]" />
              <h3 className="text-sm font-semibold text-[#111827]">
                Manual Data Refresh Command
              </h3>
            </div>
            <p className="text-xs text-slate-600">{info.deploymentNote}</p>
            <pre className="overflow-x-auto rounded-lg bg-[#0F172A] p-3 text-xs text-slate-100 font-mono">
              npm run refresh-data{"\n"}npm run build
            </pre>
            <p className="text-[11px] text-slate-500">
              If Overpass API fails during refresh, the script preserves the existing{" "}
              <code className="font-mono">data/businesses.json</code> untouched.
            </p>
          </div>
        </>
      )}
    </div>
  );
}
