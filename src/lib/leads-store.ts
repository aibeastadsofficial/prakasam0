"use client";

import type { BusinessRecord, LeadStatus, SavedLeadRecord } from "@/lib/types";

const STORAGE_KEY = "prakasam_saved_leads_v1";

export function readSavedLeads(): SavedLeadRecord[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as SavedLeadRecord[]) : [];
  } catch {
    return [];
  }
}

export function upsertSavedLead(params: {
  business: BusinessRecord;
  status: LeadStatus;
  sales_notes: string | null;
  follow_up_date: string | null;
}): SavedLeadRecord[] {
  const existing = readSavedLeads();
  const now = new Date().toISOString();
  const idx = existing.findIndex((l) => l.business_id === params.business.id);

  const record: SavedLeadRecord = {
    id: idx >= 0 ? existing[idx].id : `lead-${params.business.id}`,
    business_id: params.business.id,
    status: params.status,
    sales_notes: params.sales_notes,
    follow_up_date: params.follow_up_date,
    created_at: idx >= 0 ? existing[idx].created_at : now,
    updated_at: now,
    business: params.business,
  };

  const next =
    idx >= 0
      ? existing.map((item, i) => (i === idx ? record : item))
      : [record, ...existing];

  if (typeof window !== "undefined") {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  }
  return next;
}

export function removeSavedLead(businessId: string): SavedLeadRecord[] {
  const next = readSavedLeads().filter((l) => l.business_id !== businessId);
  if (typeof window !== "undefined") {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  }
  return next;
}
