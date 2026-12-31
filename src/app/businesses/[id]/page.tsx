"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  Bookmark,
  ExternalLink,
  Globe,
  MapPin,
  MessageCircle,
  Phone,
} from "lucide-react";
import { DbErrorBanner } from "@/components/DbErrorBanner";
import { SaveLeadModal } from "@/components/SaveLeadModal";
import { extractWhatsAppDigits } from "@/lib/geo";
import type { BusinessRecord } from "@/lib/types";

export default function BusinessDetailPage() {
  const params = useParams<{ id: string }>();
  const [business, setBusiness] = useState<BusinessRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [leadModalOpen, setLeadModalOpen] = useState(false);

  useEffect(() => {
    if (!params?.id) return;
    fetch(`/api/businesses/${params.id}`, { cache: "no-store" })
      .then((res) => res.json())
      .then((data) => {
        if (!data.ok) {
          setError(data.error || "Business not found.");
        } else {
          setBusiness(data.business);
        }
      })
      .catch((err) => setError(err instanceof Error ? err.message : "Failed to load"))
      .finally(() => setLoading(false));
  }, [params?.id]);

  if (loading) {
    return <div className="p-6 text-sm text-slate-500">Loading business details...</div>;
  }

  if (error || !business) {
    return (
      <div className="space-y-4">
        <Link
          href="/businesses"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#2563EB] hover:underline"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Directory
        </Link>
        <DbErrorBanner error={error || "Business not found"} />
      </div>
    );
  }

  const waDigits = extractWhatsAppDigits(business.whatsapp || business.phone);
  const telHref = business.phone ? `tel:${business.phone.replace(/\s+/g, "")}` : null;

  const details: Array<[string, string | null | undefined]> = [
    ["Business Name", business.name],
    ["Business Category", business.category?.name],
    ["Phone Number", business.phone],
    ["Full Address", business.address],
    ["Town or Village", business.town_or_village],
    ["Mandal", business.mandal?.name],
    ["PIN Code", business.pin_code],
    ["Website", business.website],
    [
      "Latitude and Longitude",
      business.latitude != null && business.longitude != null
        ? `${business.latitude}, ${business.longitude}`
        : null,
    ],
    ["Data Source", business.source],
    [
      "Last Updated",
      business.last_updated
        ? new Date(business.last_updated).toLocaleString("en-IN")
        : null,
    ],
  ];

  return (
    <div className="space-y-5 max-w-4xl">
      <Link
        href="/businesses"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-[#2563EB] hover:underline"
      >
        <ArrowLeft className="h-4 w-4" /> Back to All Businesses
      </Link>

      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-4 border-b border-slate-200 pb-5 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-[#111827]">{business.name}</h1>
            <p className="mt-1 text-sm text-slate-600">
              {business.category?.name || "Not available"} •{" "}
              {business.mandal?.name || "Not available"} Mandal, Prakasam District
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {telHref && (
              <a
                href={telHref}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                <Phone className="h-3.5 w-3.5" /> Call
              </a>
            )}
            {waDigits && (
              <a
                href={`https://wa.me/${waDigits}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-700 hover:bg-emerald-100"
              >
                <MessageCircle className="h-3.5 w-3.5" /> WhatsApp
              </a>
            )}
            {business.google_maps_url && (
              <a
                href={business.google_maps_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                <MapPin className="h-3.5 w-3.5" /> Map Directions
              </a>
            )}
            <button
              type="button"
              onClick={() => setLeadModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#2563EB] px-3.5 py-2 text-xs font-medium text-white hover:bg-blue-700"
            >
              <Bookmark className="h-3.5 w-3.5" /> Save Lead
            </button>
          </div>
        </div>

        <dl className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
          {details.map(([label, val]) => (
            <div key={label} className="rounded-lg bg-slate-50 p-3.5">
              <dt className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                {label}
              </dt>
              <dd className="mt-1 break-words text-sm font-medium text-[#111827]">
                {label === "Website" && val ? (
                  <a
                    href={val}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[#2563EB] hover:underline"
                  >
                    <Globe className="h-3.5 w-3.5" /> {val}
                    <ExternalLink className="h-3 w-3" />
                  </a>
                ) : (
                  val || "Not available"
                )}
              </dd>
            </div>
          ))}
        </dl>
      </div>

      {leadModalOpen && (
        <SaveLeadModal business={business} onClose={() => setLeadModalOpen(false)} />
      )}
    </div>
  );
}
