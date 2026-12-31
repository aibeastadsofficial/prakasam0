import "server-only";
import rawDataset from "../../data/businesses.json";
import { BUSINESS_CATEGORIES } from "@/data/categories";
import { PRAKASAM_MANDALS } from "@/data/prakasam-mandals";
import type { BusinessRecord, DirectoryStats } from "@/lib/types";

export interface BundledBusinessEntry {
  id: string;
  name: string;
  category_slug: string;
  category_name: string;
  category_group: string;
  category_icon: string;
  owner_name: string | null;
  phone: string | null;
  whatsapp: string | null;
  email: string | null;
  website: string | null;
  address: string | null;
  town_or_village: string | null;
  mandal_slug: string;
  mandal_name: string;
  revenue_division: string;
  pin_code: string | null;
  latitude: number | null;
  longitude: number | null;
  google_maps_url: string | null;
  opening_hours: string | null;
  source: string;
  source_id: string | null;
  export_eligible: boolean;
  last_updated: string;
}

export interface BundledDatasetFile {
  meta: {
    district: string;
    state: string;
    country: string;
    boundary_osm_relation_id: number;
    boundary_standard: string;
    source: string;
    last_updated: string;
    total_businesses: number;
    mandals_covered: number;
    batches_succeeded?: number;
    batches_failed?: number;
    outside_boundary_skipped?: number;
    duplicates_skipped?: number;
  };
  businesses: BundledBusinessEntry[];
}

export class DatasetLoadError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "DatasetLoadError";
  }
}

export function loadBundledDataset(): BundledDatasetFile {
  const data = rawDataset as unknown as BundledDatasetFile;
  if (!data || !Array.isArray(data.businesses) || data.businesses.length === 0) {
    throw new DatasetLoadError(
      "Bundled Prakasam District business dataset (data/businesses.json) is missing or empty. Run `npm run refresh-data` and rebuild."
    );
  }
  return data;
}

function toBusinessRecord(item: BundledBusinessEntry): BusinessRecord {
  return {
    id: item.id,
    name: item.name,
    category_id: item.category_slug,
    mandal_id: item.mandal_slug,
    location_id: null,
    owner_name: item.owner_name ?? null,
    phone: item.phone ?? null,
    whatsapp: item.whatsapp ?? null,
    email: item.email ?? null,
    website: item.website ?? null,
    address: item.address ?? null,
    town_or_village: item.town_or_village ?? null,
    pin_code: item.pin_code ?? null,
    google_maps_url: item.google_maps_url ?? null,
    latitude: item.latitude ?? null,
    longitude: item.longitude ?? null,
    opening_hours: item.opening_hours ?? null,
    source: item.source,
    source_id: item.source_id ?? null,
    export_eligible: item.export_eligible !== false,
    last_updated: item.last_updated,
    created_at: item.last_updated,
    category: {
      id: item.category_slug,
      slug: item.category_slug,
      name: item.category_name,
      category_group: item.category_group,
      icon: item.category_icon,
    },
    mandal: {
      id: item.mandal_slug,
      slug: item.mandal_slug,
      name: item.mandal_name,
      revenue_division: item.revenue_division,
    },
  };
}

export interface DatasetFilterParams {
  q?: string;
  mandal?: string;
  category?: string;
  group?: "jewellery" | "clothing" | "retail";
  town?: string;
  pin?: string;
  hasPhone?: "true" | "false";
  hasWebsite?: "true" | "false";
  exportEligible?: "true";
  page?: number;
  limit?: number;
}

const GROUP_SLUGS: Record<string, Set<string>> = {
  jewellery: new Set(["gold-and-jewellery", "silver-and-diamond"]),
  clothing: new Set(["clothing-stores", "saree-shops", "textile-showrooms"]),
  retail: new Set(["retail-shops", "wholesale-shops", "supermarkets", "shopping-malls", "grocery-stores"]),
};

export function queryDatasetBusinesses(params: DatasetFilterParams): {
  businesses: BusinessRecord[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
} {
  const dataset = loadBundledDataset();
  const page = Math.max(1, Number(params.page) || 1);
  const limit = Math.min(200, Math.max(1, Number(params.limit) || 25));

  const qLower = params.q?.trim().toLowerCase() || "";
  const townLower = params.town?.trim().toLowerCase() || "";
  const pinTrim = params.pin?.trim() || "";
  const groupSet = params.group ? GROUP_SLUGS[params.group] : null;

  const filtered = dataset.businesses.filter((b) => {
    if (params.mandal && params.mandal !== "all" && b.mandal_slug !== params.mandal) {
      return false;
    }
    if (params.category && params.category !== "all" && b.category_slug !== params.category) {
      return false;
    }
    if (groupSet && !groupSet.has(b.category_slug)) {
      return false;
    }
    if (townLower && !(b.town_or_village || "").toLowerCase().includes(townLower)) {
      return false;
    }
    if (pinTrim && b.pin_code !== pinTrim) {
      return false;
    }
    const hasPhoneVal = Boolean(b.phone && b.phone.trim());
    if (params.hasPhone === "true" && !hasPhoneVal) return false;
    if (params.hasPhone === "false" && hasPhoneVal) return false;

    const hasWebsiteVal = Boolean(b.website && b.website.trim());
    if (params.hasWebsite === "true" && !hasWebsiteVal) return false;
    if (params.hasWebsite === "false" && hasWebsiteVal) return false;

    if (params.exportEligible === "true" && b.export_eligible === false) {
      return false;
    }

    if (qLower) {
      const haystack = [
        b.name,
        b.category_name,
        b.address,
        b.town_or_village,
        b.mandal_name,
        b.pin_code,
        b.phone,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      if (!haystack.includes(qLower)) return false;
    }

    return true;
  });

  const total = filtered.length;
  const totalPages = Math.ceil(total / limit);
  const start = (page - 1) * limit;
  const slice = filtered.slice(start, start + limit).map(toBusinessRecord);

  return {
    businesses: slice,
    total,
    page,
    limit,
    totalPages,
  };
}

export function getDatasetBusinessById(id: string): BusinessRecord | null {
  const dataset = loadBundledDataset();
  const found = dataset.businesses.find((b) => b.id === id);
  return found ? toBusinessRecord(found) : null;
}

export function computeDatasetStats(): DirectoryStats {
  const dataset = loadBundledDataset();
  const items = dataset.businesses;

  const mandalMap = new Map<string, number>();
  const categoryMap = new Map<string, number>();
  const townMap = new Map<string, { town: string; mandal_slug: string; mandal_name: string; count: number }>();

  let totalJewellery = 0;
  let totalClothing = 0;
  let totalRetail = 0;
  let totalSupermarkets = 0;
  let totalRestaurants = 0;
  let totalElectronics = 0;
  let totalHospitals = 0;
  let withPhone = 0;
  let withWebsite = 0;
  let withoutWebsite = 0;

  for (const b of items) {
    mandalMap.set(b.mandal_slug, (mandalMap.get(b.mandal_slug) || 0) + 1);
    categoryMap.set(b.category_slug, (categoryMap.get(b.category_slug) || 0) + 1);

    const townName = (b.town_or_village || b.mandal_name || "Unknown").trim();
    const townKey = `${b.mandal_slug}:${townName.toLowerCase()}`;
    const existingTown = townMap.get(townKey);
    if (existingTown) {
      existingTown.count += 1;
    } else {
      townMap.set(townKey, {
        town: townName,
        mandal_slug: b.mandal_slug,
        mandal_name: b.mandal_name,
        count: 1,
      });
    }

    if (b.category_slug === "gold-and-jewellery" || b.category_slug === "silver-and-diamond") {
      totalJewellery++;
    }
    if (
      b.category_slug === "clothing-stores" ||
      b.category_slug === "saree-shops" ||
      b.category_slug === "textile-showrooms"
    ) {
      totalClothing++;
    }
    if (
      b.category_slug === "retail-shops" ||
      b.category_slug === "wholesale-shops" ||
      b.category_slug === "supermarkets" ||
      b.category_slug === "shopping-malls" ||
      b.category_slug === "grocery-stores"
    ) {
      totalRetail++;
    }
    if (b.category_slug === "supermarkets") {
      totalSupermarkets++;
    }
    if (b.category_slug === "restaurants" || b.category_slug === "hotels") {
      totalRestaurants++;
    }
    if (b.category_slug === "electronics-shops" || b.category_slug === "mobile-shops") {
      totalElectronics++;
    }
    if (b.category_slug === "hospitals" || b.category_slug === "medical-stores") {
      totalHospitals++;
    }

    if (b.phone && b.phone.trim()) withPhone++;
    if (b.website && b.website.trim()) withWebsite++;
    else withoutWebsite++;
  }

  const mandalCounts = PRAKASAM_MANDALS.map((m) => ({
    id: m.slug,
    slug: m.slug,
    name: m.name,
    revenue_division: m.revenueDivision,
    headquarters: m.headquarters,
    latitude: m.latitude,
    longitude: m.longitude,
    business_count: mandalMap.get(m.slug) || 0,
  })).sort((a, b) => b.business_count - a.business_count || a.name.localeCompare(b.name));

  const categoryCounts = BUSINESS_CATEGORIES.map((c) => ({
    id: c.slug,
    slug: c.slug,
    name: c.name,
    category_group: c.group,
    icon: c.icon,
    sort_order: c.sortOrder,
    business_count: categoryMap.get(c.slug) || 0,
  }));

  const townCounts = Array.from(townMap.values())
    .map((t) => ({
      town: t.town,
      mandal_slug: t.mandal_slug,
      mandal_name: t.mandal_name,
      business_count: t.count,
    }))
    .sort((a, b) => b.business_count - a.business_count || a.town.localeCompare(b.town));

  const activeCategories = categoryCounts.filter((c) => c.business_count > 0).length;

  return {
    total_businesses: items.length,
    total_jewellery: totalJewellery,
    total_clothing: totalClothing,
    total_retail: totalRetail,
    total_supermarkets: totalSupermarkets,
    total_restaurants: totalRestaurants,
    total_electronics: totalElectronics,
    total_hospitals: totalHospitals,
    total_categories: BUSINESS_CATEGORIES.length,
    active_categories: activeCategories,
    with_phone: withPhone,
    with_website: withWebsite,
    without_website: withoutWebsite,
    last_updated: dataset.meta?.last_updated || null,
    source: dataset.meta?.source || "OpenStreetMap (ODbL)",
    boundary_standard:
      dataset.meta?.boundary_standard || "Official 28 Mandals (Prakasam District)",
    town_counts: townCounts,
    mandal_counts: mandalCounts,
    category_counts: categoryCounts,
  };
}
