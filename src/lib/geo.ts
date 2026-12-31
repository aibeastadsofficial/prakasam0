import boundaryData from "@/data/prakasam-boundary.json";
import { PRAKASAM_DISTRICT_INFO, PRAKASAM_MANDALS, type MandalDefinition } from "@/data/prakasam-mandals";

type LonLat = [number, number];

interface GeoJsonPolygon {
  type: "Polygon";
  coordinates: LonLat[][];
}

interface GeoJsonMultiPolygon {
  type: "MultiPolygon";
  coordinates: LonLat[][][];
}

const geojson = boundaryData.geojson as GeoJsonPolygon | GeoJsonMultiPolygon;

function pointInRing(lon: number, lat: number, ring: LonLat[]): boolean {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const xi = ring[i][0];
    const yi = ring[i][1];
    const xj = ring[j][0];
    const yj = ring[j][1];

    const intersect =
      yi > lat !== yj > lat &&
      lon < ((xj - xi) * (lat - yi)) / (yj - yi + Number.EPSILON) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

function pointInPolygonRings(lon: number, lat: number, rings: LonLat[][]): boolean {
  if (!rings.length || !pointInRing(lon, lat, rings[0])) {
    return false;
  }
  // Check holes
  for (let i = 1; i < rings.length; i++) {
    if (pointInRing(lon, lat, rings[i])) {
      return false;
    }
  }
  return true;
}

/**
 * Verifies whether a coordinate pair falls inside the official Prakasam District boundary polygon.
 */
export function isPointInPrakasamDistrict(lat: number, lon: number): boolean {
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) return false;

  const bb = PRAKASAM_DISTRICT_INFO.boundingBox;
  if (lat < bb.south || lat > bb.north || lon < bb.west || lon > bb.east) {
    return false;
  }

  if (geojson.type === "Polygon") {
    return pointInPolygonRings(lon, lat, geojson.coordinates);
  }
  if (geojson.type === "MultiPolygon") {
    return geojson.coordinates.some((poly) => pointInPolygonRings(lon, lat, poly));
  }
  return false;
}

export function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function normalizeToken(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]/g, "");
}

/**
 * Resolves an official Prakasam District mandal by name/alias, PIN code, or nearest coordinate.
 */
export function resolvePrakasamMandal(params: {
  mandalName?: string | null;
  townOrVillage?: string | null;
  pinCode?: string | null;
  lat?: number | null;
  lon?: number | null;
}): MandalDefinition | null {
  const rawName = params.mandalName?.trim();
  if (rawName) {
    const token = normalizeToken(rawName);
    for (const m of PRAKASAM_MANDALS) {
      if (
        normalizeToken(m.name) === token ||
        normalizeToken(m.slug) === token ||
        m.aliases.some((a) => normalizeToken(a) === token)
      ) {
        return m;
      }
    }
    // Check substring match for names like "Ongole Mandal"
    for (const m of PRAKASAM_MANDALS) {
      const mNorm = normalizeToken(m.name);
      if (token.includes(mNorm) || m.aliases.some((a) => token.includes(normalizeToken(a)))) {
        return m;
      }
    }
  }

  const townToken = params.townOrVillage ? normalizeToken(params.townOrVillage) : "";
  if (townToken) {
    for (const m of PRAKASAM_MANDALS) {
      if (m.majorLocalities.some((loc) => normalizeToken(loc) === townToken)) {
        return m;
      }
    }
  }

  const pin = params.pinCode?.trim();
  if (pin) {
    const pinMatches = PRAKASAM_MANDALS.filter((m) => m.primaryPinCodes.includes(pin));
    if (pinMatches.length === 1) {
      return pinMatches[0];
    }
    if (pinMatches.length > 1 && params.lat != null && params.lon != null) {
      let best = pinMatches[0];
      let bestDist = haversineKm(params.lat, params.lon, best.latitude, best.longitude);
      for (const candidate of pinMatches.slice(1)) {
        const d = haversineKm(params.lat, params.lon, candidate.latitude, candidate.longitude);
        if (d < bestDist) {
          bestDist = d;
          best = candidate;
        }
      }
      return best;
    }
  }

  if (params.lat != null && params.lon != null && isPointInPrakasamDistrict(params.lat, params.lon)) {
    let closest = PRAKASAM_MANDALS[0];
    let minDist = haversineKm(params.lat, params.lon, closest.latitude, closest.longitude);
    for (const m of PRAKASAM_MANDALS.slice(1)) {
      const dist = haversineKm(params.lat, params.lon, m.latitude, m.longitude);
      if (dist < minDist) {
        minDist = dist;
        closest = m;
      }
    }
    // Special disambiguation between Ongole Urban and Ongole Rural
    if (closest.slug === "ongole-urban" || closest.slug === "ongole-rural") {
      const distUrban = haversineKm(params.lat, params.lon, 15.5058714, 80.0499454);
      return distUrban <= 4.5
        ? PRAKASAM_MANDALS.find((m) => m.slug === "ongole-urban")!
        : PRAKASAM_MANDALS.find((m) => m.slug === "ongole-rural")!;
    }
    return closest;
  }

  return null;
}

export function buildGoogleMapsUrl(lat?: number | null, lon?: number | null, name?: string | null): string | null {
  if (lat != null && lon != null && Number.isFinite(lat) && Number.isFinite(lon)) {
    return `https://www.google.com/maps/search/?api=1&query=${lat},${lon}`;
  }
  if (name) {
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${name}, Prakasam District, Andhra Pradesh`)}`;
  }
  return null;
}

export function normalizeIndianPhone(raw?: string | null): string | null {
  if (!raw) return null;
  // Take first number if multiple separated by ; or , or /
  const first = raw.split(/[;,/]/)[0]?.trim();
  if (!first) return null;
  const digits = first.replace(/[^\d+]/g, "");
  if (!digits) return null;
  const cleanDigits = digits.replace(/^\+/, "");
  if (cleanDigits.length < 7 || cleanDigits.length > 13) return null;
  if (cleanDigits.length === 10 && /^[6-9]/.test(cleanDigits)) {
    return `+91 ${cleanDigits.slice(0, 5)} ${cleanDigits.slice(5)}`;
  }
  if (cleanDigits.length === 12 && cleanDigits.startsWith("91")) {
    const local = cleanDigits.slice(2);
    return `+91 ${local.slice(0, 5)} ${local.slice(5)}`;
  }
  return first;
}

export function extractWhatsAppDigits(raw?: string | null): string | null {
  if (!raw) return null;
  const digits = raw.replace(/\D/g, "");
  if (digits.length === 10 && /^[6-9]/.test(digits)) {
    return `91${digits}`;
  }
  if (digits.length === 12 && digits.startsWith("91") && /^[6-9]/.test(digits.slice(2))) {
    return digits;
  }
  return null;
}

export function normalizeWebsiteUrl(raw?: string | null): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  if (/^[a-z0-9.-]+\.[a-z]{2,}/i.test(trimmed)) return `https://${trimmed}`;
  return null;
}

export function computeDedupeKey(name: string, mandalSlug: string, lat?: number | null, lon?: number | null, phone?: string | null): string {
  const normName = name.toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 40);
  if (phone) {
    const phoneDigits = phone.replace(/\D/g, "").slice(-10);
    if (phoneDigits.length >= 8) {
      return `${mandalSlug}:${normName}:p:${phoneDigits}`;
    }
  }
  if (lat != null && lon != null) {
    // ~110m grid bucket to catch duplicates with tiny coordinate jitter
    const latBucket = lat.toFixed(3);
    const lonBucket = lon.toFixed(3);
    return `${mandalSlug}:${normName}:g:${latBucket},${lonBucket}`;
  }
  return `${mandalSlug}:${normName}`;
}
