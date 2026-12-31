"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  BookmarkCheck,
  Download,
  Edit3,
  MapPin,
  MessageCircle,
  Phone,
  Trash2,
} from "lucide-react";
import { SaveLeadModal } from "@/components/SaveLeadModal";
import { extractWhatsAppDigits } from "@/lib/geo";
import { readSavedLeads, removeSavedLead } from "@/lib/leads-store";
import { LEAD_STATUSES, type LeadStatus, type SavedLeadRecord } from "@/lib/types";

const STATUS_BADGES: Record<LeadStatus, string> = {
  New: "bg-blue-50 text-[#2563EB]",
  Contacted: "bg-slate-100 text-slate-700",
  Interested: "bg-emerald-50 text-emerald-700",
  "Follow-up": "bg-amber-50 text-amber-700",
  Converted: "bg-green-100 text-green-800",
  "Not Interested": "bg-rose-50 text-rose-700",
};

export default function SavedBusinessesPage() {
  const [leads, setLeads] = useState<SavedLeadRecord[]>(() => readSavedLeads());
  const [statusFilter, setStatusFilter] = useState<"ALL" | LeadStatus>("ALL");
  const [editingLead, setEditingLead] = useState<SavedLeadRecord | null>(null);

  const reload = () => {
    setLeads(readSavedLeads());
  };

  const filtered = leads.filter(
    (l) => statusFilter === "ALL" || l.status === statusFilter
  );

  const exportIds = filtered.map((l) => l.business_id).join(",");

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold text-[#111827] sm:text-2xl">
            Saved Businesses & Sales Pipeline
          </h1>
          <p className="text-sm text-slate-600">
            Track outreach statuses, sales notes, and follow-up dates across Prakasam District leads
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as "ALL" | LeadStatus)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs focus:border-[#2563EB] focus:outline-none"
          >
            <option value="ALL">All Statuses</option>
            {LEAD_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>

          {filtered.length > 0 && (
            <a
              href={`/api/export?scope=leads&format=csv&ids=${encodeURIComponent(exportIds)}`}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#2563EB] px-3 py-2 text-xs font-medium text-white hover:bg-blue-700"
            >
              <Download className="h-3.5 w-3.5" /> Export Saved CSV
            </a>
          )}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          <BookmarkCheck className="mx-auto h-10 w-10 text-slate-300" />
          <p className="mt-2 text-sm font-medium text-[#111827]">
            No saved leads yet.
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Visit{" "}
            <Link href="/lead-finder" className="text-[#2563EB] underline">
              Lead Finder
            </Link>{" "}
            to save prospects and schedule follow-ups.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {filtered.map((lead) => {
            const b = lead.business;
            if (!b) return null;
            const waDigits = extractWhatsAppDigits(b.whatsapp || b.phone);
            const telHref = b.phone ? `tel:${b.phone.replace(/\s+/g, "")}` : null;

            return (
              <div
                key={lead.id}
                className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <Link
                      href={`/businesses/${b.id}`}
                      className="text-sm font-semibold text-[#111827] hover:text-[#2563EB]"
                    >
                      {b.name}
                    </Link>
                    <p className="text-xs text-slate-500">
                      {b.category?.name || "Not available"} •{" "}
                      {b.mandal?.name || "Not available"}
                    </p>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                      STATUS_BADGES[lead.status]
                    }`}
                  >
                    {lead.status}
                  </span>
                </div>

                <div className="text-xs text-slate-600 space-y-1">
                  <p>
                    <span className="font-medium">Phone:</span>{" "}
                    {b.phone || "Not available"}
                  </p>
                  <p>
                    <span className="font-medium">Follow-up Date:</span>{" "}
                    {lead.follow_up_date || "Not scheduled"}
                  </p>
                  <p>
                    <span className="font-medium">Sales Notes:</span>{" "}
                    {lead.sales_notes || "No notes recorded"}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3">
                  {telHref && (
                    <a
                      href={telHref}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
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
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                    >
                      <MapPin className="h-3.5 w-3.5" /> Map
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => setLeads(removeSavedLead(b.id))}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50"
                    title="Remove lead"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingLead(lead)}
                    className="ml-auto inline-flex items-center gap-1 rounded-lg bg-[#2563EB] px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-700"
                  >
                    <Edit3 className="h-3.5 w-3.5" /> Update
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {editingLead && editingLead.business && (
        <SaveLeadModal
          business={editingLead.business}
          initialStatus={editingLead.status}
          initialNotes={editingLead.sales_notes || ""}
          initialFollowUp={editingLead.follow_up_date || ""}
          onClose={() => setEditingLead(null)}
          onSaved={reload}
        />
      )}
    </div>
  );
}
