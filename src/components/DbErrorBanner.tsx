"use client";

import { AlertTriangle, Database, RefreshCw } from "lucide-react";
import Link from "next/link";

export function DbErrorBanner({
  error,
  onRetry,
}: {
  error: string;
  configured?: boolean;
  missing?: string[];
  onRetry?: () => void;
}) {
  return (
    <div className="rounded-xl border border-red-200 bg-white p-5 shadow-sm">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-red-50 text-red-600">
            <AlertTriangle className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-[#111827]">
              Unable to Load Business Dataset
            </h3>
            <p className="mt-1 text-sm text-red-700">{error}</p>
            <p className="mt-1.5 text-xs text-slate-600">
              Ensure <code className="rounded bg-slate-100 px-1">data/businesses.json</code> is
              populated by running <code className="rounded bg-slate-100 px-1">npm run refresh-data</code>{" "}
              and included in your deployment.
            </p>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              <RefreshCw className="h-3.5 w-3.5" /> Retry
            </button>
          )}
          <Link
            href="/health"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#2563EB] px-3 py-2 text-xs font-medium text-white hover:bg-blue-700"
          >
            <Database className="h-3.5 w-3.5" /> System Health
          </Link>
        </div>
      </div>
    </div>
  );
}
