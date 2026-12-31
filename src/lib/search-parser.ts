import { BUSINESS_CATEGORIES } from "@/data/categories";
import { PRAKASAM_MANDALS } from "@/data/prakasam-mandals";

const EXCLUDED_FORMER_MANDALS = [
  "markapur",
  "markapuram",
  "kanigiri",
  "giddalur",
  "giddaluru",
  "podili",
  "bestavaripeta",
  "cumbum",
  "yerragondapalem",
  "pamur",
  "dornala",
  "ardhaveedu",
  "tarlupadu",
  "konakanamitla",
  "racherla",
  "komarolu",
  "pullalacheruvu",
  "peda araveedu",
];

export interface ParsedSearchIntent {
  remainingText: string;
  mandalSlug?: string;
  categorySlug?: string;
  group?: "jewellery" | "clothing" | "retail";
  hasWebsite?: "true" | "false";
  hasPhone?: "true" | "false";
  pinCode?: string;
  excludedLocationMention?: string;
}

/**
 * Parses natural-language queries like:
 * - "Gold shops in Ongole"
 * - "Businesses without a recorded website in Ongole"
 * - "Jewellery shops in Prakasam District"
 */
export function parseSearchQuery(rawQuery: string): ParsedSearchIntent {
  let text = rawQuery.trim();
  const lower = text.toLowerCase();
  const result: ParsedSearchIntent = { remainingText: text };

  // Detect 6-digit PIN code
  const pinMatch = text.match(/\b(523\d{3})\b/);
  if (pinMatch) {
    result.pinCode = pinMatch[1];
    text = text.replace(pinMatch[1], " ").trim();
  }

  // Detect website availability intent
  if (/without\s+(a\s+)?(recorded\s+)?website|no\s+website|missing\s+website/i.test(lower)) {
    result.hasWebsite = "false";
    text = text
      .replace(/businesses?\s+without\s+(a\s+)?(recorded\s+)?website/gi, " ")
      .replace(/without\s+(a\s+)?(recorded\s+)?website/gi, " ")
      .replace(/no\s+website/gi, " ")
      .trim();
  } else if (/with\s+(a\s+)?website|has\s+website/i.test(lower)) {
    result.hasWebsite = "true";
    text = text.replace(/with\s+(a\s+)?website/gi, " ").trim();
  }

  // Detect phone intent
  if (/with\s+(a\s+)?phone|has\s+phone|phone\s+number/i.test(lower)) {
    result.hasPhone = "true";
    text = text.replace(/businesses?\s+with\s+(a\s+)?phone(\s+numbers?)?/gi, " ").trim();
  }

  // Check for former Prakasam locations moved to Markapuram District (Dec 2025 G.O. 523/524)
  for (const excluded of EXCLUDED_FORMER_MANDALS) {
    const regex = new RegExp(`\\b${excluded}\\b`, "i");
    if (regex.test(lower)) {
      result.excludedLocationMention = excluded.charAt(0).toUpperCase() + excluded.slice(1);
    }
  }

  // Detect mandal or locality in official 28 mandals
  for (const m of PRAKASAM_MANDALS) {
    const candidates = [m.name, ...m.aliases, ...m.majorLocalities];
    for (const candidate of candidates) {
      if (candidate.length < 4) continue;
      const escaped = candidate.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const rx = new RegExp(`\\b(?:in|near|at)?\\s*${escaped}\\b`, "i");
      if (rx.test(text)) {
        result.mandalSlug = m.slug;
        text = text.replace(rx, " ").trim();
        break;
      }
    }
    if (result.mandalSlug) break;
  }

  // Strip "in Prakasam District"
  text = text.replace(/\b(in\s+)?prakasam(\s+district)?\b/gi, " ").trim();

  // Detect group or category intent
  if (/\b(jewellery|jewelry)\s*(shops?|stores?)?\b/i.test(text) && !/\bsilver|diamond\b/i.test(text)) {
    if (/\bgold\b/i.test(text)) {
      result.categorySlug = "gold-and-jewellery";
    } else {
      result.group = "jewellery";
    }
    text = text.replace(/\b(gold\s+and\s+)?(gold|jewellery|jewelry)\s*(shops?|stores?)?\b/gi, " ").trim();
  } else if (/\bclothing\s*(shops?|stores?)?\b/i.test(text)) {
    result.group = "clothing";
    text = text.replace(/\bclothing\s*(shops?|stores?)?\b/gi, " ").trim();
  } else if (/\bretail\s*(shops?|stores?)?\b/i.test(text)) {
    result.group = "retail";
    text = text.replace(/\bretail\s*(shops?|stores?)?\b/gi, " ").trim();
  } else {
    for (const cat of BUSINESS_CATEGORIES) {
      if (cat.slug === "other-businesses") continue;
      const matchedKw = cat.keywords.find((kw) => new RegExp(`\\b${kw}s?\\b`, "i").test(text));
      if (matchedKw) {
        result.categorySlug = cat.slug;
        text = text
          .replace(new RegExp(`\\b${matchedKw}s?\\s*(shops?|stores?|showrooms?|companies?)?\\b`, "gi"), " ")
          .trim();
        break;
      }
    }
  }

  text = text.replace(/\b(in|at|near|shops?|stores?|businesses?)\b/gi, " ").replace(/\s+/g, " ").trim();
  result.remainingText = text;
  return result;
}
