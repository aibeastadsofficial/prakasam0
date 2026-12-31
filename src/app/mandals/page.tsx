"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { MapPin, RefreshCw } from "lucide-react";
import { DbErrorBanner } from "@/components/DbErrorBanner";
import { PRAKASAM_MANDALS } from "@/data/prakasam-mandals";

interface MandalApiItem {
  id: string;
  slug: string;
  name: string;
  revenue_division: string;
  headquarters: string;
  business_count: number;
  locations: Array<{ id: string; name: string; location_type: string; pin_code: string | null }>;
}

export default function MandalsPage() {
  const [mandals, setMandals] = useState<MandalApiItem[]>([]);
  const [division, setDivision] = useState<"ALL" | "Ongole" | "Kandukur" | "Addanki">("ALL");
  const [loading, setLoading] = useState(true);
  const [errorState, setErrorState] = useState<{
    error: string;
    configured?: boolean;
    missing?: string[];
  } | null>(null);

  const [refreshKey, setRefreshKey] = useState(0);

  const loadMandals = useCallback(() => {
    setLoading(true);
    setErrorState(null);
    setRefreshKey((k) => k + 1);
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/mandals", { cache: "no-store" })
      .then((res) => res.json().then((data) => ({ ok: res.ok, data })))
      .then(({ ok, data }) => {
        if (!active) return;
        if (!ok || !data.ok) {
          setErrorState({
            error: data.error || "Failed to load mandals.",
            configured: data.configured,
            missing: data.missing,
          });
        } else {
          setMandals(data.mandals || []);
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

  const staticBySlug = new Map(PRAKASAM_MANDALS.map((m) => [m.slug, m]));
  const filtered = mandals.filter(
    (m) => division === "ALL" || m.revenue_division === division
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold text-[#111827] sm:text-2xl">
            Prakasam District Mandals (28 Official Mandals)
          </h1>
          <p className="text-sm text-slate-600">
            Organized across Ongole (11), Kandukur (7), and Addanki (10) revenue divisions
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(["ALL", "Ongole", "Kandukur", "Addanki"] as const).map((div) => (
            <button
              key={div}
              type="button"
              onClick={() => setDivision(div)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium ${
                division === div
                  ? "bg-[#2563EB] text-white"
                  : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
              }`}
            >
              {div === "ALL" ? "All Divisions" : `${div} Div`}
            </button>
          ))}
          <button
            type="button"
            onClick={loadMandals}
            className="rounded-lg border border-slate-200 bg-white p-2 text-slate-600 hover:bg-slate-50"
            title="Refresh"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
          </button>
        </div>
      </div>

      {errorState && (
        <DbErrorBanner
          error={errorState.error}
          configured={errorState.configured}
          missing={errorState.missing}
          onRetry={loadMandals}
        />
      )}

      {!errorState && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {loading
            ? Array.from({ length: 9 }).map((_, idx) => (
                <div
                  key={idx}
                  className="h-36 animate-pulse rounded-xl border border-slate-200 bg-white p-4"
                />
              ))
            : filtered.map((m) => {
                const meta = staticBySlug.get(m.slug);
                return (
                  <div
                    key={m.id}
                    className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-[#2563EB]">
                            <MapPin className="h-4 w-4" />
                          </div>
                          <div>
                            <h2 className="text-sm font-semibold text-[#111827]">{m.name}</h2>
                            <p className="text-[11px] text-slate-500">
                              {m.revenue_division} Division • HQ: {m.headquarters}
                            </p>
                          </div>
                        </div>
                        <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-800">
                          {m.business_count.toLocaleString()}
                        </span>
                      </div>

                      <div className="mt-3 text-xs text-slate-600 space-y-1">
                        <p>
                          <span className="font-medium">PIN Codes:</span>{" "}
                          {meta?.primaryPinCodes.join(", ") || "Not Available"}
                        </p>
                        <p className="line-clamp-2">
                          <span className="font-medium">Key Towns/Villages:</span>{" "}
                          {m.locations.length > 0
                            ? m.locations.map((l) => l.name).join(", ")
                            : meta?.majorLocalities.join(", ") || "Not Available"}
                        </p>
                      </div>
                    </div>

                    <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs">
                      <Link
                        href={`/businesses?mandal=${m.slug}`}
                        className="font-medium text-[#2563EB] hover:underline"
                      >
                        Browse Businesses →
                      </Link>
                      <Link
                        href={`/lead-finder?mandal=${m.slug}`}
                        className="text-slate-500 hover:text-[#111827]"
                      >
                        Find Leads
                      </Link>
                    </div>
                  </div>
                );
              })}
        </div>
      )}
    </div>
  );
}
