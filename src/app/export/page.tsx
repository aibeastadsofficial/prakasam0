"use client";

import React, { useState } from "react";
import { Download, FileSpreadsheet, Info } from "lucide-react";
import { BUSINESS_CATEGORIES } from "@/data/categories";
import { PRAKASAM_MANDALS } from "@/data/prakasam-mandals";
import { readSavedLeads } from "@/lib/leads-store";

export default function ExportPage() {
  const [mandal, setMandal] = useState(PRAKASAM_MANDALS[0].slug);
  const [category, setCategory] = useState(BUSINESS_CATEGORIES[0].slug);
  const [downloading, setDownloading] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const downloadExport = async (
    scope: string,
    format: "csv" | "xlsx",
    extra?: Record<string, string>
  ) => {
    const key = `${scope}-${format}`;
    setDownloading(key);
    setError(null);

    try {
      const sp = new URLSearchParams({ scope, format, ...extra });
      if (scope === "leads") {
        const ids = readSavedLeads()
          .map((l) => l.business_id)
          .join(",");
        if (!ids) {
          setError("No saved leads found yet. Save businesses in Lead Finder first.");
          return;
        }
        sp.set("ids", ids);
      }

      const res = await fetch(`/api/export?${sp.toString()}`);
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        setError(errData.error || `Export failed (HTTP ${res.status})`);
        return;
      }

      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `prakasam-${scope}-${new Date().toISOString().slice(0, 10)}.${format}`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Export failed");
    } finally {
      setDownloading(null);
    }
  };

  const quickExports = [
    { scope: "all", title: "All Collected Businesses", desc: "Complete bundled Prakasam District dataset" },
    { scope: "jewellery", title: "Jewellery Shops Export", desc: "Gold, silver & diamond showrooms" },
    { scope: "clothing", title: "Clothing Shops Export", desc: "Clothing, saree & textile showrooms" },
    { scope: "retail", title: "Retail & Malls Export", desc: "Retail, wholesale, supermarkets, malls & grocery" },
    { scope: "leads", title: "Saved Leads Export", desc: "Your saved prospects from Lead Finder" },
  ];

  return (
    <div className="space-y-6 max-w-5xl">
      <div>
        <h1 className="text-xl font-bold text-[#111827] sm:text-2xl">
          Export Prakasam Business Data
        </h1>
        <p className="text-sm text-slate-600">
          Download OpenStreetMap (ODbL 1.0) verified Prakasam District records in CSV or Excel (.xlsx)
        </p>
      </div>

      <div className="flex items-start gap-3 rounded-xl border border-blue-200 bg-blue-50/70 p-4 text-xs text-slate-700">
        <Info className="h-4 w-4 shrink-0 text-[#2563EB] mt-0.5" />
        <div>
          All exports are generated dynamically on the server from{" "}
          <code className="font-mono">data/businesses.json</code> (works identically on localhost
          and Vercel production).
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {quickExports.map((item) => (
          <div
            key={item.scope}
            className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
          >
            <div>
              <h2 className="text-sm font-semibold text-[#111827]">{item.title}</h2>
              <p className="mt-1 text-xs text-slate-500">{item.desc}</p>
            </div>
            <div className="mt-4 flex items-center gap-2">
              <button
                type="button"
                disabled={Boolean(downloading)}
                onClick={() => downloadExport(item.scope, "csv")}
                className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
              >
                <Download className="h-3.5 w-3.5" />
                {downloading === `${item.scope}-csv` ? "Exporting..." : "CSV"}
              </button>
              <button
                type="button"
                disabled={Boolean(downloading)}
                onClick={() => downloadExport(item.scope, "xlsx")}
                className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#2563EB] px-3 py-2 text-xs font-medium text-white hover:bg-blue-700 disabled:opacity-50"
              >
                <FileSpreadsheet className="h-3.5 w-3.5" />
                {downloading === `${item.scope}-xlsx` ? "Exporting..." : "Excel"}
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Mandal-wise and Category-wise custom exports */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm space-y-3">
          <h2 className="text-sm font-semibold text-[#111827]">Mandal-wise Export</h2>
          <select
            value={mandal}
            onChange={(e) => setMandal(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          >
            {PRAKASAM_MANDALS.map((m) => (
              <option key={m.slug} value={m.slug}>
                {m.name} ({m.revenueDivision})
              </option>
            ))}
          </select>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={Boolean(downloading)}
              onClick={() => downloadExport("mandal", "csv", { mandal })}
              className="flex-1 rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              Download CSV
            </button>
            <button
              type="button"
              disabled={Boolean(downloading)}
              onClick={() => downloadExport("mandal", "xlsx", { mandal })}
              className="flex-1 rounded-lg bg-[#2563EB] px-3 py-2 text-xs font-medium text-white hover:bg-blue-700"
            >
              Download Excel (.xlsx)
            </button>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm space-y-3">
          <h2 className="text-sm font-semibold text-[#111827]">Category-wise Export</h2>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          >
            {BUSINESS_CATEGORIES.map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.name}
              </option>
            ))}
          </select>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={Boolean(downloading)}
              onClick={() => downloadExport("category", "csv", { category })}
              className="flex-1 rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              Download CSV
            </button>
            <button
              type="button"
              disabled={Boolean(downloading)}
              onClick={() => downloadExport("category", "xlsx", { category })}
              className="flex-1 rounded-lg bg-[#2563EB] px-3 py-2 text-xs font-medium text-white hover:bg-blue-700"
            >
              Download Excel (.xlsx)
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
