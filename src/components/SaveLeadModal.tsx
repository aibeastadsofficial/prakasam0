"use client";

import React, { useState } from "react";
import { BookmarkCheck, X } from "lucide-react";
import { upsertSavedLead } from "@/lib/leads-store";
import { LEAD_STATUSES, type BusinessRecord, type LeadStatus } from "@/lib/types";

export function SaveLeadModal({
  business,
  initialStatus = "New",
  initialNotes = "",
  initialFollowUp = "",
  onClose,
  onSaved,
}: {
  business: BusinessRecord;
  initialStatus?: LeadStatus;
  initialNotes?: string;
  initialFollowUp?: string;
  onClose: () => void;
  onSaved?: () => void;
}) {
  const [status, setStatus] = useState<LeadStatus>(initialStatus);
  const [notes, setNotes] = useState(initialNotes);
  const [followUpDate, setFollowUpDate] = useState(initialFollowUp);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    upsertSavedLead({
      business,
      status,
      sales_notes: notes.trim() || null,
      follow_up_date: followUpDate || null,
    });
    onSaved?.();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4">
      <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-xl">
        <div className="mb-4 flex items-start justify-between gap-3">
          <div>
            <h3 className="text-base font-semibold text-[#111827]">
              Save Lead & Sales Follow-up
            </h3>
            <p className="mt-0.5 text-xs text-slate-500">{business.name}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Lead Status
            </label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as LeadStatus)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#2563EB] focus:outline-none"
            >
              {LEAD_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Follow-up Date
            </label>
            <input
              type="date"
              value={followUpDate}
              onChange={(e) => setFollowUpDate(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#2563EB] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Sales Notes
            </label>
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Decision maker spoke with, website pitch, callback window..."
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#2563EB] focus:outline-none"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#2563EB] px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
            >
              <BookmarkCheck className="h-4 w-4" />
              Save Lead
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
