import { BUSINESS_CATEGORIES } from "@/data/categories";
import {
  buildGoogleMapsUrl,
  computeDedupeKey,
  isPointInPrakasamDistrict,
  normalizeIndianPhone,
  normalizeWebsiteUrl,
  resolvePrakasamMandal,
} from "@/lib/geo";

export interface OsmElement {
  type: "node" | "way" | "relation";
  id: number;
  lat?: number;
  lon?: number;
  center?: { lat: number; lon: number };
  tags?: Record<string, string>;
}

export interface NormalizedBusinessInput {
  name: string;
  category_slug: string;
  owner_name: string | null;
  phone: string | null;
  whatsapp: string | null;
  email: string | null;
  website: string | null;
  address: string | null;
  mandal_slug: string;
  town_or_village: string | null;
  pin_code: string | null;
  google_maps_url: string | null;
  latitude: number | null;
  longitude: number | null;
  opening_hours: string | null;
  source: string;
  source_id: string;
  export_eligible: boolean;
  dedupe_key: string;
  raw_tags?: Record<string, string>;
}

export function classifyCategoryFromTags(tags: Record<string, string>, fallbackSlug?: string): string {
  const nameLower = (tags.name || "").toLowerCase();
  const shop = (tags.shop || "").toLowerCase();
  const amenity = (tags.amenity || "").toLowerCase();
  const tourism = (tags.tourism || "").toLowerCase();
  const office = (tags.office || "").toLowerCase();
  const craft = (tags.craft || "").toLowerCase();
  const manMade = (tags.man_made || "").toLowerCase();

  if (shop === "jewelry" || shop === "jewellery") {
    if (/silver|diamond/.test(nameLower) && !/gold/.test(nameLower)) {
      return "silver-and-diamond";
    }
    return "gold-and-jewellery";
  }

  if (shop === "clothes" || shop === "boutique" || shop === "tailor" || shop === "fabric") {
    if (/saree|sari|silk/.test(nameLower)) return "saree-shops";
    if (shop === "fabric" || /textile|showroom|emporium/.test(nameLower)) return "textile-showrooms";
    return "clothing-stores";
  }

  if (shop === "mall" || shop === "department_store") return "shopping-malls";
  if (shop === "supermarket") return "supermarkets";
  if (shop === "greengrocer" || shop === "grocery" || shop === "kirana") return "grocery-stores";
  if (shop === "wholesale" || tags.wholesale) return "wholesale-shops";
  if (shop === "convenience" || shop === "general" || shop === "variety_store") return "retail-shops";

  if (shop === "mobile_phone") return "mobile-shops";
  if (shop === "electronics" || shop === "computer" || shop === "appliance") return "electronics-shops";
  if (shop === "furniture") return "furniture-shops";
  if (shop === "shoes") return "footwear-shops";
  if (shop === "hardware" || shop === "doityourself" || shop === "paint") return "hardware-shops";
  if (shop === "electrical" || shop === "lighting") return "electrical-shops";

  if (amenity === "pharmacy" || shop === "chemist") return "medical-stores";
  if (amenity === "hospital" || amenity === "clinic" || amenity === "doctors" || amenity === "dentist") {
    return "hospitals";
  }
  if (amenity === "restaurant" || amenity === "fast_food" || amenity === "cafe") return "restaurants";
  if (tourism === "hotel" || tourism === "guest_house" || tourism === "motel") return "hotels";
  if (shop === "bakery" || shop === "pastry" || shop === "confectionery") return "bakeries";

  if (shop === "car" || shop === "motorcycle" || shop === "car_parts" || shop === "tyres") {
    return "automobile-showrooms";
  }
  if (shop === "beauty" || shop === "hairdresser") return "beauty-parlours";
  if (office === "estate_agent" || office === "property_management") return "real-estate";
  if (office === "construction_company" || craft === "builder") return "construction";
  if (office === "architect" || shop === "interior_decoration") return "interior-design";
  if (amenity === "school" || amenity === "college" || amenity === "university") return "schools-and-colleges";
  if (manMade === "works" || tags.industrial) return "manufacturing";

  // Keyword fallback on name
  for (const cat of BUSINESS_CATEGORIES) {
    if (cat.slug === "other-businesses") continue;
    if (cat.keywords.some((kw) => nameLower.includes(kw))) {
      return cat.slug;
    }
  }

  return fallbackSlug || "other-businesses";
}

export function classifyCategoryFromText(categoryText?: string | null, businessName?: string | null): string {
  const combined = `${categoryText || ""} ${businessName || ""}`.toLowerCase();
  for (const cat of BUSINESS_CATEGORIES) {
    if (cat.slug === "other-businesses") continue;
    if (
      combined.includes(cat.name.toLowerCase()) ||
      combined.includes(cat.slug) ||
      cat.keywords.some((kw) => combined.includes(kw))
    ) {
      return cat.slug;
    }
  }
  return "other-businesses";
}

export function mapOsmElementToBusiness(
  el: OsmElement,
  options?: { forcedMandalSlug?: string; fallbackCategorySlug?: string }
): NormalizedBusinessInput | null {
  const tags = el.tags || {};
  const name = (tags.name || tags["name:en"] || tags.brand || "").trim();
  if (!name) return null;

  const lat = el.lat ?? el.center?.lat ?? null;
  const lon = el.lon ?? el.center?.lon ?? null;
  if (lat == null || lon == null) return null;

  // Strict Prakasam District boundary enforcement
  if (!isPointInPrakasamDistrict(lat, lon)) {
    return null;
  }

  const townOrVillage =
    tags["addr:city"] ||
    tags["addr:town"] ||
    tags["addr:village"] ||
    tags["addr:suburb"] ||
    tags["addr:hamlet"] ||
    null;

  const pinCode = tags["addr:postcode"]?.match(/^\d{6}$/)?.[0] || null;

  const mandal =
    (options?.forcedMandalSlug
      ? resolvePrakasamMandal({ mandalName: options.forcedMandalSlug })
      : null) ||
    resolvePrakasamMandal({
      mandalName: tags["addr:subdistrict"] || tags["addr:district"] || null,
      townOrVillage,
      pinCode,
      lat,
      lon,
    });

  if (!mandal) return null;

  const addressParts = [
    tags["addr:housenumber"],
    tags["addr:street"],
    tags["addr:place"] || tags["addr:suburb"] || tags["addr:locality"],
    townOrVillage,
    mandal.name,
    "Prakasam District, Andhra Pradesh",
    pinCode,
  ]
    .map((p) => p?.trim())
    .filter((p): p is string => Boolean(p));

  const fullAddress =
    tags["addr:full"]?.trim() || (addressParts.length > 0 ? Array.from(new Set(addressParts)).join(", ") : null);

  const phone = normalizeIndianPhone(tags.phone || tags["contact:phone"] || tags["phone:IN"]);
  const whatsapp = normalizeIndianPhone(tags["contact:whatsapp"] || tags.whatsapp);
  const email = tags.email?.trim() || tags["contact:email"]?.trim() || null;
  const website = normalizeWebsiteUrl(tags.website || tags["contact:website"] || tags.url);
  const ownerName = tags.owner?.trim() || tags["contact:person"]?.trim() || null;
  const categorySlug = classifyCategoryFromTags(tags, options?.fallbackCategorySlug);

  return {
    name,
    category_slug: categorySlug,
    owner_name: ownerName,
    phone,
    whatsapp,
    email,
    website,
    address: fullAddress,
    mandal_slug: mandal.slug,
    town_or_village: townOrVillage?.trim() || mandal.headquarters,
    pin_code: pinCode || mandal.primaryPinCodes[0] || null,
    google_maps_url: buildGoogleMapsUrl(lat, lon, name),
    latitude: Number(lat.toFixed(7)),
    longitude: Number(lon.toFixed(7)),
    opening_hours: tags.opening_hours?.trim() || null,
    source: "OpenStreetMap (ODbL)",
    source_id: `osm:${el.type}/${el.id}`,
    export_eligible: true,
    dedupe_key: computeDedupeKey(name, mandal.slug, lat, lon, phone),
    raw_tags: tags,
  };
}
