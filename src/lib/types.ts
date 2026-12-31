export type LeadStatus =
  | "New"
  | "Contacted"
  | "Interested"
  | "Follow-up"
  | "Converted"
  | "Not Interested";

export const LEAD_STATUSES: LeadStatus[] = [
  "New",
  "Contacted",
  "Interested",
  "Follow-up",
  "Converted",
  "Not Interested",
];

export interface MandalRecord {
  id: string;
  slug: string;
  name: string;
  revenue_division: "Ongole" | "Kandukur" | "Addanki";
  headquarters: string;
  osm_relation_id: number | null;
  latitude: number;
  longitude: number;
  primary_pin_codes: string[];
  business_count?: number;
}

export interface CategoryRecord {
  id: string;
  slug: string;
  name: string;
  category_group: string;
  icon: string;
  sort_order: number;
  business_count?: number;
}

export interface BusinessRecord {
  id: string;
  name: string;
  category_id: string;
  mandal_id: string;
  location_id: string | null;
  owner_name: string | null;
  phone: string | null;
  whatsapp: string | null;
  email: string | null;
  website: string | null;
  address: string | null;
  town_or_village: string | null;
  pin_code: string | null;
  google_maps_url: string | null;
  latitude: number | null;
  longitude: number | null;
  opening_hours: string | null;
  source: string;
  source_id: string | null;
  export_eligible: boolean;
  last_updated: string;
  created_at: string;
  category?: { id: string; slug: string; name: string; category_group: string; icon: string } | null;
  mandal?: { id: string; slug: string; name: string; revenue_division: string } | null;
  saved_lead?: SavedLeadRecord | null;
}

export interface SavedLeadRecord {
  id: string;
  business_id: string;
  status: LeadStatus;
  sales_notes: string | null;
  follow_up_date: string | null;
  updated_at: string;
  created_at: string;
  business?: BusinessRecord | null;
}

export interface DirectoryStats {
  total_businesses: number;
  total_jewellery: number;
  total_clothing: number;
  total_retail: number;
  total_supermarkets: number;
  total_restaurants: number;
  total_electronics: number;
  total_hospitals: number;
  total_categories: number;
  active_categories: number;
  with_phone: number;
  with_website: number;
  without_website: number;
  last_updated: string | null;
  source: string;
  boundary_standard: string;
  town_counts: Array<{
    town: string;
    mandal_slug: string;
    mandal_name: string;
    business_count: number;
  }>;
  mandal_counts: Array<{
    id: string;
    slug: string;
    name: string;
    revenue_division: string;
    headquarters: string;
    latitude: number;
    longitude: number;
    business_count: number;
  }>;
  category_counts: Array<{
    id: string;
    slug: string;
    name: string;
    category_group: string;
    icon: string;
    sort_order: number;
    business_count: number;
  }>;
}

export interface SyncLogRecord {
  id: string;
  mandal_slug: string | null;
  category_slug: string | null;
  source: string;
  status: "running" | "completed" | "failed";
  records_fetched: number;
  records_inserted: number;
  records_updated: number;
  duplicates_skipped: number;
  outside_boundary_skipped: number;
  error_message: string | null;
  started_at: string;
  completed_at: string | null;
}

export interface ImportJobRecord {
  id: string;
  file_name: string;
  file_type: "csv" | "xlsx";
  status: "processing" | "completed" | "failed";
  total_rows: number;
  processed_rows: number;
  inserted_rows: number;
  skipped_rows: number;
  error_summary: string | null;
  created_at: string;
  completed_at: string | null;
}

export interface GooglePlaceLiveResult {
  place_id: string;
  name: string;
  formatted_address: string;
  phone: string | null;
  website: string | null;
  latitude: number;
  longitude: number;
  google_maps_url: string;
  types: string[];
  mandal_name: string | null;
  source: "Google Places API (Live Lookup - Non-Exportable)";
  export_eligible: false;
}
