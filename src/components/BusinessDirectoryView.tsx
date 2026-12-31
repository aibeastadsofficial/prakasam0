"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Bookmark,
  ChevronLeft,
  ChevronRight,
  Download,
  ExternalLink,
  Globe,
  Info,
  MapPin,
  MessageCircle,
  Phone,
  Search,
  X,
} from "lucide-react";
import { CategoryIcon } from "@/components/CategoryIcon";
import { DbErrorBanner } from "@/components/DbErrorBanner";
import { SaveLeadModal } from "@/components/SaveLeadModal";
import { BUSINESS_CATEGORIES } from "@/data/categories";
import { PRAKASAM_MANDALS } from "@/data/prakasam-mandals";
import { extractWhatsAppDigits } from "@/lib/geo";
import type { BusinessRecord } from "@/lib/types";

interface Props {
  title: string;
  subtitle: string;
  fixedGroup?: "jewellery" | "clothing" | "retail";
  defaultHasPhone?: "" | "true" | "false";
  defaultHasWebsite?: "" | "true" | "false";
  leadFinderMode?: boolean;
}

export function BusinessDirectoryView({
  title,
  subtitle,
  fixedGroup,
  defaultHasPhone = "",
  defaultHasWebsite = "",
  leadFinderMode = false,
}: Props) {
  const searchParams = useSearchParams();

  const [q, setQ] = useState(searchParams.get("q") || "");
  const [mandal, setMandal] = useState(searchParams.get("mandal") || "all");
  const [category, setCategory] = useState(searchParams.get("category") || "all");
  const [town, setTown] = useState(searchParams.get("town") || "");
  const [pin, setPin] = useState(searchParams.get("pin") || "");
  const [hasPhone, setHasPhone] = useState<"" | "true" | "false">(
    (searchParams.get("hasPhone") as "" | "true" | "false") || defaultHasPhone
  );
  const [hasWebsite, setHasWebsite] = useState<"" | "true" | "false">(
    (searchParams.get("hasWebsite") as "" | "true" | "false") || defaultHasWebsite
  );

  const [page, setPage] = useState(1);
  const [refreshKey, setRefreshKey] = useState(0);
  const [businesses, setBusinesses] = useState<BusinessRecord[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [errorState, setErrorState] = useState<{ error: string } | null>(null);
  const [boundaryNotice, setBoundaryNotice] = useState<string | null>(null);

  const [selectedBusiness, setSelectedBusiness] = useState<BusinessRecord | null>(null);
  const [leadTarget, setLeadTarget] = useState<BusinessRecord | null>(null);

  const fetchData = useCallback(() => {
    setLoading(true);
    setErrorState(null);
    setBoundaryNotice(null);
    setRefreshKey((k) => k + 1);
  }, []);

  useEffect(() => {
    let active = true;
    const sp = new URLSearchParams();
    if (q.trim()) sp.set("q", q.trim());
    if (mandal !== "all") sp.set("mandal", mandal);
    if (category !== "all") sp.set("category", category);
    if (fixedGroup) sp.set("group", fixedGroup);
    if (town.trim()) sp.set("town", town.trim());
    if (pin.trim()) sp.set("pin", pin.trim());
    if (hasPhone) sp.set("hasPhone", hasPhone);
    if (hasWebsite) sp.set("hasWebsite", hasWebsite);
    sp.set("page", String(page));
    sp.set("limit", "25");

    const endpoint = q.trim()
      ? `/api/search?${sp.toString()}`
      : `/api/businesses?${sp.toString()}`;

    fetch(endpoint, { cache: "no-store" })
      .then((res) => res.json().then((data) => ({ ok: res.ok, data })))
      .then(({ ok, data }) => {
        if (!active) return;
        if (!ok || !data.ok) {
          setErrorState({
            error: data.error || "Failed to load businesses.",
          });
          setBusinesses([]);
        } else {
          setErrorState(null);
          setBusinesses(data.businesses || []);
          setTotal(data.total ?? 0);
          setTotalPages(data.totalPages ?? 0);
          setBoundaryNotice(data.boundaryNotice || null);
        }
      })
      .catch((err) => {
        if (!active) return;
        setErrorState({
          error: err instanceof Error ? err.message : "Network error loading businesses",
        });
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [q, mandal, category, fixedGroup, town, pin, hasPhone, hasWebsite, page, refreshKey]);

  const handleFilterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    fetchData();
  };

  const resetFilters = () => {
    setQ("");
    setMandal("all");
    setCategory("all");
    setTown("");
    setPin("");
    setHasPhone(defaultHasPhone);
    setHasWebsite(defaultHasWebsite);
    setPage(1);
  };

  const exportParams = new URLSearchParams({
    scope: fixedGroup || (mandal !== "all" ? "mandal" : category !== "all" ? "category" : "all"),
    format: "csv",
  });
  if (mandal !== "all") exportParams.set("mandal", mandal);
  if (category !== "all") exportParams.set("category", category);

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold text-[#111827] sm:text-2xl">{title}</h1>
          <p className="text-sm text-slate-600">{subtitle}</p>
        </div>
        <div className="flex items-center gap-2 text-xs text-slate-500">
          {!errorState && !loading && (
            <span className="rounded-full border border-slate-200 bg-white px-3 py-1 font-medium text-slate-700">
              {total.toLocaleString()} {total === 1 ? "business" : "businesses"} found
            </span>
          )}
          <a
            href={`/api/export?${exportParams.toString()}`}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-medium text-slate-700 hover:bg-slate-50"
          >
            <Download className="h-3.5 w-3.5 text-[#2563EB]" /> CSV
          </a>
        </div>
      </div>

      {/* Filters Card */}
      <form
        onSubmit={handleFilterSubmit}
        className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm space-y-3"
      >
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-4">
          <div className="relative lg:col-span-2">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search name, address, or e.g. 'Gold shops in Ongole'..."
              className="w-full rounded-lg border border-slate-300 py-2 pl-9 pr-3 text-sm focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
          </div>

          <select
            value={mandal}
            onChange={(e) => {
              setMandal(e.target.value);
              setPage(1);
            }}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#2563EB] focus:outline-none"
          >
            <option value="all">All 28 Prakasam Mandals</option>
            {PRAKASAM_MANDALS.map((m) => (
              <option key={m.slug} value={m.slug}>
                {m.name} ({m.revenueDivision})
              </option>
            ))}
          </select>

          {!fixedGroup ? (
            <select
              value={category}
              onChange={(e) => {
                setCategory(e.target.value);
                setPage(1);
              }}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#2563EB] focus:outline-none"
            >
              <option value="all">All Business Categories</option>
              {BUSINESS_CATEGORIES.map((c) => (
                <option key={c.slug} value={c.slug}>
                  {c.name}
                </option>
              ))}
            </select>
          ) : (
            <input
              type="text"
              value={town}
              onChange={(e) => setTown(e.target.value)}
              placeholder="Town or Village (e.g. Ongole, Addanki)"
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#2563EB] focus:outline-none"
            />
          )}
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {!fixedGroup && (
            <input
              type="text"
              value={town}
              onChange={(e) => setTown(e.target.value)}
              placeholder="Town or Village"
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#2563EB] focus:outline-none"
            />
          )}
          <input
            type="text"
            value={pin}
            onChange={(e) => setPin(e.target.value)}
            placeholder="PIN Code (e.g. 523001)"
            maxLength={6}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#2563EB] focus:outline-none"
          />

          <select
            value={hasPhone}
            onChange={(e) => {
              setHasPhone(e.target.value as "" | "true" | "false");
              setPage(1);
            }}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#2563EB] focus:outline-none"
          >
            <option value="">Phone: Any</option>
            <option value="true">Has Public Phone</option>
            <option value="false">No Phone Recorded</option>
          </select>

          <select
            value={hasWebsite}
            onChange={(e) => {
              setHasWebsite(e.target.value as "" | "true" | "false");
              setPage(1);
            }}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#2563EB] focus:outline-none"
          >
            <option value="">Website: Any</option>
            <option value="false">Without Recorded Website</option>
            <option value="true">Has Recorded Website</option>
          </select>

          <div className="flex items-center gap-2">
            <button
              type="submit"
              className="flex-1 rounded-lg bg-[#2563EB] px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
            >
              Search
            </button>
            <button
              type="button"
              onClick={resetFilters}
              className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
            >
              Reset
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-1 text-xs text-slate-500">
          <span>Examples:</span>
          {[
            "Gold shops in Ongole",
            "Businesses without a recorded website in Ongole",
            "Jewellery shops in Prakasam District",
          ].map((sample) => (
            <button
              key={sample}
              type="button"
              onClick={() => {
                setQ(sample);
                setPage(1);
              }}
              className="rounded-md bg-slate-100 px-2 py-1 text-slate-700 hover:bg-blue-50 hover:text-[#2563EB]"
            >
              {sample}
            </button>
          ))}
        </div>
      </form>

      {boundaryNotice && (
        <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          <Info className="h-5 w-5 shrink-0 text-amber-600" />
          <p>{boundaryNotice}</p>
        </div>
      )}

      {errorState && <DbErrorBanner error={errorState.error} onRetry={fetchData} />}

      {!errorState && (
        <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
          {loading ? (
            <div className="p-10 text-center text-sm text-slate-500">
              Loading Prakasam District businesses...
            </div>
          ) : businesses.length === 0 ? (
            <div className="p-10 text-center">
              <p className="text-sm font-medium text-[#111827]">
                No matching businesses found in the collected dataset.
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Try clearing filters or selecting another Prakasam District mandal.
              </p>
            </div>
          ) : (
            <>
              <div className="hidden overflow-x-auto md:block">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
                    <tr>
                      <th className="px-4 py-3">Business & Category</th>
                      <th className="px-4 py-3">Mandal / Town / PIN</th>
                      <th className="px-4 py-3">Phone</th>
                      <th className="px-4 py-3">Website</th>
                      <th className="px-4 py-3">Data Source</th>
                      <th className="px-4 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {businesses.map((b) => {
                      const waSource = b.whatsapp || b.phone;
                      const waDigits = extractWhatsAppDigits(waSource);
                      const telHref = b.phone ? `tel:${b.phone.replace(/\s+/g, "")}` : null;

                      return (
                        <tr key={b.id} className="hover:bg-slate-50/70">
                          <td className="px-4 py-3.5 align-top">
                            <button
                              type="button"
                              onClick={() => setSelectedBusiness(b)}
                              className="font-semibold text-[#111827] hover:text-[#2563EB] text-left"
                            >
                              {b.name}
                            </button>
                            <div className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
                              <CategoryIcon
                                name={b.category?.icon}
                                className="h-3.5 w-3.5 text-[#2563EB]"
                              />
                              <span>{b.category?.name || "Not available"}</span>
                            </div>
                          </td>

                          <td className="px-4 py-3.5 align-top text-xs text-slate-700">
                            <div className="font-medium text-[#111827]">
                              {b.mandal?.name || "Not available"}
                            </div>
                            <div className="mt-0.5 text-slate-500">
                              {b.town_or_village || "Not available"}
                              {b.pin_code ? ` • ${b.pin_code}` : ""}
                            </div>
                          </td>

                          <td className="px-4 py-3.5 align-top text-xs">
                            <div className="font-medium text-[#111827]">
                              {b.phone || (
                                <span className="text-slate-400">Not available</span>
                              )}
                            </div>
                          </td>

                          <td className="px-4 py-3.5 align-top text-xs">
                            {b.website ? (
                              <a
                                href={b.website}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 text-[#2563EB] hover:underline max-w-[180px] truncate"
                              >
                                <Globe className="h-3.5 w-3.5 shrink-0" />
                                <span className="truncate">
                                  {b.website.replace(/^https?:\/\//, "")}
                                </span>
                              </a>
                            ) : (
                              <span className="inline-flex items-center rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-medium text-amber-700">
                                Not available
                              </span>
                            )}
                          </td>

                          <td className="px-4 py-3.5 align-top text-xs text-slate-500">
                            {b.source}
                          </td>

                          <td className="px-4 py-3.5 align-top">
                            <div className="flex items-center justify-end gap-1.5">
                              {telHref && (
                                <a
                                  href={telHref}
                                  title="Call Business"
                                  className="rounded-lg border border-slate-200 p-1.5 text-slate-700 hover:border-blue-300 hover:bg-blue-50 hover:text-[#2563EB]"
                                >
                                  <Phone className="h-3.5 w-3.5" />
                                </a>
                              )}
                              {waDigits && (
                                <a
                                  href={`https://wa.me/${waDigits}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  title="WhatsApp"
                                  className="rounded-lg border border-slate-200 p-1.5 text-emerald-700 hover:border-emerald-300 hover:bg-emerald-50"
                                >
                                  <MessageCircle className="h-3.5 w-3.5" />
                                </a>
                              )}
                              {b.google_maps_url && (
                                <a
                                  href={b.google_maps_url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  title="Map Directions"
                                  className="rounded-lg border border-slate-200 p-1.5 text-slate-700 hover:bg-slate-100"
                                >
                                  <MapPin className="h-3.5 w-3.5" />
                                </a>
                              )}
                              <button
                                type="button"
                                onClick={() => setLeadTarget(b)}
                                title="Save as Lead"
                                className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium ${
                                  leadFinderMode
                                    ? "bg-[#2563EB] text-white hover:bg-blue-700"
                                    : "border border-slate-200 text-slate-700 hover:bg-slate-100"
                                }`}
                              >
                                <Bookmark className="h-3.5 w-3.5" />
                                Save
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Mobile Cards */}
              <div className="divide-y divide-slate-100 md:hidden">
                {businesses.map((b) => {
                  const waDigits = extractWhatsAppDigits(b.whatsapp || b.phone);
                  const telHref = b.phone ? `tel:${b.phone.replace(/\s+/g, "")}` : null;
                  return (
                    <div key={b.id} className="p-4 space-y-2.5">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <button
                            type="button"
                            onClick={() => setSelectedBusiness(b)}
                            className="text-left text-sm font-semibold text-[#111827] hover:text-[#2563EB]"
                          >
                            {b.name}
                          </button>
                          <p className="mt-0.5 text-xs text-slate-500">
                            {b.category?.name || "Not available"} •{" "}
                            {b.mandal?.name || "Not available"}
                          </p>
                        </div>
                        {!b.website && (
                          <span className="shrink-0 rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-medium text-amber-700">
                            No Website
                          </span>
                        )}
                      </div>

                      <div className="text-xs text-slate-600 space-y-1">
                        <p>
                          <span className="font-medium">Phone:</span>{" "}
                          {b.phone || "Not available"}
                        </p>
                        <p>
                          <span className="font-medium">Location:</span>{" "}
                          {b.town_or_village || "Not available"}
                          {b.pin_code ? ` - ${b.pin_code}` : ""}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        {telHref && (
                          <a
                            href={telHref}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700"
                          >
                            <Phone className="h-3.5 w-3.5" /> Call
                          </a>
                        )}
                        {waDigits && (
                          <a
                            href={`https://wa.me/${waDigits}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 text-xs font-medium text-emerald-700"
                          >
                            <MessageCircle className="h-3.5 w-3.5" /> WhatsApp
                          </a>
                        )}
                        {b.google_maps_url && (
                          <a
                            href={b.google_maps_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700"
                          >
                            <MapPin className="h-3.5 w-3.5" /> Map
                          </a>
                        )}
                        <button
                          type="button"
                          onClick={() => setLeadTarget(b)}
                          className="inline-flex items-center gap-1 rounded-lg bg-[#2563EB] px-2.5 py-1.5 text-xs font-medium text-white"
                        >
                          <Bookmark className="h-3.5 w-3.5" /> Save Lead
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {totalPages > 1 && (
                <div className="flex items-center justify-between border-t border-slate-200 px-4 py-3 text-xs text-slate-600">
                  <span>
                    Page {page} of {totalPages} ({total.toLocaleString()} total)
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={page <= 1}
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 font-medium hover:bg-slate-50 disabled:opacity-40"
                    >
                      <ChevronLeft className="h-3.5 w-3.5" /> Previous
                    </button>
                    <button
                      type="button"
                      disabled={page >= totalPages}
                      onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 font-medium hover:bg-slate-50 disabled:opacity-40"
                    >
                      Next <ChevronRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* Business Detail Drawer */}
      {selectedBusiness && (
        <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/50">
          <div className="h-full w-full max-w-lg overflow-y-auto bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-3 border-b border-slate-200 pb-4">
              <div>
                <h2 className="text-lg font-bold text-[#111827]">
                  {selectedBusiness.name}
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  {selectedBusiness.category?.name || "Not available"} •{" "}
                  {selectedBusiness.mandal?.name || "Not available"}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedBusiness(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <dl className="mt-5 grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
              {[
                ["Business Name", selectedBusiness.name],
                ["Business Category", selectedBusiness.category?.name],
                ["Phone Number", selectedBusiness.phone],
                ["Website", selectedBusiness.website],
                ["Mandal", selectedBusiness.mandal?.name],
                ["Town or Village", selectedBusiness.town_or_village],
                ["PIN Code", selectedBusiness.pin_code],
                [
                  "Latitude & Longitude",
                  selectedBusiness.latitude != null && selectedBusiness.longitude != null
                    ? `${selectedBusiness.latitude}, ${selectedBusiness.longitude}`
                    : null,
                ],
                ["Data Source", selectedBusiness.source],
                [
                  "Last Updated",
                  selectedBusiness.last_updated
                    ? new Date(selectedBusiness.last_updated).toLocaleDateString("en-IN")
                    : null,
                ],
              ].map(([label, val]) => (
                <div key={String(label)} className="rounded-lg bg-slate-50 p-3">
                  <dt className="text-[11px] font-medium uppercase tracking-wide text-slate-500">
                    {label}
                  </dt>
                  <dd className="mt-1 break-words text-xs font-medium text-[#111827]">
                    {val || "Not available"}
                  </dd>
                </div>
              ))}
              <div className="rounded-lg bg-slate-50 p-3 sm:col-span-2">
                <dt className="text-[11px] font-medium uppercase tracking-wide text-slate-500">
                  Full Address
                </dt>
                <dd className="mt-1 text-xs font-medium text-[#111827]">
                  {selectedBusiness.address || "Not available"}
                </dd>
              </div>
            </dl>

            <div className="mt-6 flex flex-wrap gap-2">
              <Link
                href={`/businesses/${selectedBusiness.id}`}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                <ExternalLink className="h-3.5 w-3.5" /> Full Detail Page
              </Link>
              {selectedBusiness.google_maps_url && (
                <a
                  href={selectedBusiness.google_maps_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  <MapPin className="h-3.5 w-3.5" /> Map Directions
                </a>
              )}
              <button
                type="button"
                onClick={() => setLeadTarget(selectedBusiness)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#2563EB] px-3 py-2 text-xs font-medium text-white hover:bg-blue-700"
              >
                <Bookmark className="h-3.5 w-3.5" /> Save Lead
              </button>
            </div>
          </div>
        </div>
      )}

      {leadTarget && (
        <SaveLeadModal business={leadTarget} onClose={() => setLeadTarget(null)} />
      )}
    </div>
  );
}
