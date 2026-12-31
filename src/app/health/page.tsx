"use client";

import React, { useCallback, useEffect, useState } from "react";
import { CheckCircle2, RefreshCw, XCircle } from "lucide-react";

interface HealthResponse {
  ok: boolean;
  status: string;
  configured: boolean;
  storageMode?: string;
  latencyMs: number;
  error?: string;
  instructions?: string[];
  counts?: {
    mandals: number;
    categories: number;
    businesses: number;
  };
  meta?: {
    last_updated: string;
    mandals_covered: number;
    source: string;
    boundary_standard: string;
  };
  checkedAt?: string;
}

export default function HealthPage() {
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshKey, setRefreshKey] = useState(0);

  const checkHealth = useCallback(() => {
    setLoading(true);
    setRefreshKey((k) => k + 1);
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/health", { cache: "no-store" })
      .then((res) => res.json())
      .then((data: HealthResponse) => {
        if (active) setHealth(data);
      })
      .catch((err) => {
        if (!active) return;
        setHealth({
          ok: false,
          status: "fetch_failed",
          configured: false,
          latencyMs: 0,
          error: err instanceof Error ? err.message : "Unable to reach /api/health",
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
            System Health & Dataset Diagnostics
          </h1>
          <p className="text-sm text-slate-600">
            Verifies bundled <code className="font-mono">data/businesses.json</code> readiness on localhost and Vercel production
          </p>
        </div>
        <button
          type="button"
          onClick={checkHealth}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
          Re-check
        </button>
      </div>

      {health && (
        <>
          <div
            className={`rounded-xl border p-5 shadow-sm ${
              health.ok ? "border-emerald-200 bg-white" : "border-red-200 bg-white"
            }`}
          >
            <div className="flex items-center gap-3">
              {health.ok ? (
                <CheckCircle2 className="h-7 w-7 text-emerald-600" />
              ) : (
                <XCircle className="h-7 w-7 text-red-600" />
              )}
              <div>
                <h2 className="text-base font-semibold text-[#111827]">
                  Status: {health.ok ? "Healthy & Bundled Dataset Active" : health.status}
                </h2>
                <p className="text-xs text-slate-500">
                  {health.storageMode || "Bundled Dataset"} • Response latency: {health.latencyMs} ms
                  {health.checkedAt ? ` • Checked ${new Date(health.checkedAt).toLocaleTimeString()}` : ""}
                </p>
              </div>
            </div>

            {health.error && (
              <div className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">
                {health.error}
              </div>
            )}

            {health.instructions && health.instructions.length > 0 && (
              <ul className="mt-4 list-disc space-y-1 pl-5 text-xs text-slate-700">
                {health.instructions.map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
            )}
          </div>

          {health.counts && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                <p className="text-xs text-slate-500">Official Mandals</p>
                <p className="mt-1 text-2xl font-bold text-[#111827]">
                  {health.counts.mandals}
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                <p className="text-xs text-slate-500">Business Categories</p>
                <p className="mt-1 text-2xl font-bold text-[#111827]">
                  {health.counts.categories}
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                <p className="text-xs text-slate-500">Bundled Businesses</p>
                <p className="mt-1 text-2xl font-bold text-[#111827]">
                  {health.counts.businesses.toLocaleString()}
                </p>
              </div>
            </div>
          )}

          {health.meta && (
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm text-xs text-slate-600 space-y-1.5">
              <p>
                <span className="font-semibold text-[#111827]">Boundary:</span>{" "}
                {health.meta.boundary_standard}
              </p>
              <p>
                <span className="font-semibold text-[#111827]">Data Source:</span>{" "}
                {health.meta.source}
              </p>
              <p>
                <span className="font-semibold text-[#111827]">Last Successful Update:</span>{" "}
                {new Date(health.meta.last_updated).toLocaleString("en-IN")}
              </p>
            </div>
          )}
        </>
      )}
    </div>
  );
}
