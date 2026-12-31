import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const boundaryPath = path.join(root, "src", "data", "prakasam-boundary.json");
const outDir = path.join(root, "data");
const outPath = path.join(outDir, "businesses.json");
const tmpPath = path.join(outDir, "businesses.json.tmp");

const boundary = JSON.parse(fs.readFileSync(boundaryPath, "utf8"));
const geojson = boundary.geojson;

const OVERPASS_ENDPOINTS = [
  "https://overpass-api.de/api/interpreter",
  "https://overpass.kumi.systems/api/interpreter",
  "https://maps.mail.ru/osm/tools/overpass/api/interpreter",
];

// Official 28 Mandals of Prakasam District (Ongole, Kandukur, Addanki Divisions)
const MANDALS = [
  { slug: "ongole-urban", name: "Ongole Urban", aliases: ["ongole", "ongole urban", "ongole town", "ongole city"], division: "Ongole", hq: "Ongole", osmId: 10164936, lat: 15.5058714, lon: 80.0499454, pins: ["523001", "523002"], localities: ["ongole", "kurnool road", "trunk road", "gandhi road", "bhagyanagar", "santhapet", "kothapet", "anjaiah road", "lawyers colony"] },
  { slug: "ongole-rural", name: "Ongole Rural", aliases: ["ongole rural", "koppolu", "pernamitta", "pelluru"], division: "Ongole", hq: "Ongole", osmId: 10164936, lat: 15.5057021, lon: 80.1006853, pins: ["523001", "523002", "523286"], localities: ["koppolu", "pernamitta", "pelluru", "mukthinuthalapadu", "throvagunta", "karavadi"] },
  { slug: "kothapatnam", name: "Kothapatnam", aliases: ["kotha patnam", "kothapatnam"], division: "Ongole", hq: "Kothapatnam", osmId: 10164935, lat: 15.4295338, lon: 80.1353596, pins: ["523286"], localities: ["kothapatnam", "alluru", "eethamukkala", "madanuru", "padarthi"] },
  { slug: "santhanuthalapadu", name: "Santhanuthalapadu", aliases: ["santhanuthala padu", "sn padu"], division: "Ongole", hq: "Santhanuthalapadu", osmId: 10164933, lat: 15.5193772, lon: 79.9452567, pins: ["523225"], localities: ["santhanuthalapadu", "mynampadu", "mangamuru", "rudravaram"] },
  { slug: "naguluppalapadu", name: "Naguluppalapadu", aliases: ["naguluppala padu", "ng padu"], division: "Ongole", hq: "Naguluppalapadu", osmId: 10164495, lat: 15.67929, lon: 80.1479712, pins: ["523183", "523186"], localities: ["naguluppalapadu", "uppugunduru", "raparla", "ammanabrolu", "chadalawada"] },
  { slug: "maddipadu", name: "Maddipadu", aliases: ["maddipadu"], division: "Ongole", hq: "Maddipadu", osmId: 10164937, lat: 15.6290538, lon: 80.0108314, pins: ["523211"], localities: ["maddipadu", "gundlapalli", "doddavarappadu", "vellampalli"] },
  { slug: "chimakurthi", name: "Chimakurthi", aliases: ["chimakurthy", "chimakurthi"], division: "Ongole", hq: "Chimakurthi", osmId: 10164932, lat: 15.585938, lon: 79.8555439, pins: ["523226"], localities: ["chimakurthi", "rl puram", "ilapavuluru", "bandlamudi"] },
  { slug: "tangutur", name: "Tangutur", aliases: ["tanguturu", "tangutur"], division: "Ongole", hq: "Tangutur", osmId: 10164934, lat: 15.3845014, lon: 80.0060865, pins: ["523274"], localities: ["tangutur", "karumanchi", "valluru", "ananthavaram"] },
  { slug: "kondapi", name: "Kondapi", aliases: ["kondapi"], division: "Ongole", hq: "Kondapi", osmId: 10164995, lat: 15.4153094, lon: 79.8514156, pins: ["523270"], localities: ["kondapi", "peridepi", "petluru", "vennuru"] },
  { slug: "jarugumalli", name: "Jarugumalli", aliases: ["zarugumilli", "jarugumilli", "jarugumalli"], division: "Ongole", hq: "Jarugumalli", osmId: 10169539, lat: 15.3045573, lon: 79.8985219, pins: ["523274", "523273"], localities: ["jarugumalli", "kamepalli", "paletipadu", "patchava"] },
  { slug: "singarayakonda", name: "Singarayakonda", aliases: ["singarayakonda", "s konda"], division: "Ongole", hq: "Singarayakonda", osmId: 10169541, lat: 15.2536803, lon: 80.0295448, pins: ["523101"], localities: ["singarayakonda", "somarajupalli", "pakala", "mulaguntapadu"] },
  { slug: "kandukur", name: "Kandukur", aliases: ["kandukuru", "kandukur"], division: "Kandukur", hq: "Kandukur", osmId: 10169540, lat: 15.213, lon: 79.9071, pins: ["523105"], localities: ["kandukur", "oguru", "machavaram", "palukuru", "kovuru"] },
  { slug: "lingasamudram", name: "Lingasamudram", aliases: ["lingasamudram"], division: "Kandukur", hq: "Lingasamudram", osmId: 10169844, lat: 15.0578319, lon: 79.7415429, pins: ["523114"], localities: ["lingasamudram", "pental", "chinapavani"] },
  { slug: "gudluru", name: "Gudluru", aliases: ["gudlur", "gudluru"], division: "Kandukur", hq: "Gudluru", osmId: 10169846, lat: 15.060987, lon: 79.9332055, pins: ["523281"], localities: ["gudluru", "chevuru", "mocherla"] },
  { slug: "ulavapadu", name: "Ulavapadu", aliases: ["ulavapadu"], division: "Kandukur", hq: "Ulavapadu", osmId: 10169847, lat: 15.1299149, lon: 79.9916053, pins: ["523292"], localities: ["ulavapadu", "chagollu", "karedu", "ramayapatnam"] },
  { slug: "valetivaripalem", name: "Valetivaripalem", aliases: ["voletivaripalem", "valetivaripalem"], division: "Kandukur", hq: "Valetivaripalem", osmId: 10169845, lat: 15.1564933, lon: 79.7532052, pins: ["523116"], localities: ["valetivaripalem", "pokuru", "nukavaram"] },
  { slug: "marripudi", name: "Marripudi", aliases: ["marripudi"], division: "Kandukur", hq: "Marripudi", osmId: 10164996, lat: 15.4699113, lon: 79.6870828, pins: ["523240"], localities: ["marripudi", "kuchipudi", "garlapadu"] },
  { slug: "ponnaluru", name: "Ponnaluru", aliases: ["ponnalur", "ponnaluru"], division: "Kandukur", hq: "Ponnaluru", osmId: 10169538, lat: 15.2857227, lon: 79.7590095, pins: ["523109"], localities: ["ponnaluru", "vellaturu", "choutapalem"] },
  { slug: "addanki", name: "Addanki", aliases: ["addanki"], division: "Addanki", hq: "Addanki", osmId: 10164897, lat: 15.808759, lon: 79.9653357, pins: ["523201"], localities: ["addanki", "singarakonda", "dharmavaram", "kalavakur"] },
  { slug: "korisapadu", name: "Korisapadu", aliases: ["korisapadu", "medarametla"], division: "Addanki", hq: "Korisapadu", osmId: 10228951, lat: 15.7297443, lon: 80.0577919, pins: ["523212", "523213"], localities: ["korisapadu", "medarametla", "ravinuthala", "tammavaram"] },
  { slug: "janakavaram-panguluru", name: "Janakavaram Panguluru", aliases: ["j panguluru", "janakavaram panguluru", "panguluru"], division: "Addanki", hq: "Janakavaram Panguluru", osmId: 10169870, lat: 15.8293047, lon: 80.0908577, pins: ["523261"], localities: ["janakavaram panguluru", "budavada", "muppavaram", "reningavaram"] },
  { slug: "ballikurava", name: "Ballikurava", aliases: ["ballikurava"], division: "Addanki", hq: "Ballikurava", osmId: 10164900, lat: 16.0010873, lon: 79.9879513, pins: ["523301"], localities: ["ballikurava", "vaidana", "kopperapadu", "uppumaguluru"] },
  { slug: "santhamaguluru", name: "Santhamaguluru", aliases: ["santhamaguluru", "s maguluru"], division: "Addanki", hq: "Santhamaguluru", osmId: 10164901, lat: 16.0736869, lon: 79.9575037, pins: ["523302"], localities: ["santhamaguluru", "puttavaripalem", "elchuru"] },
  { slug: "mundlamuru", name: "Mundlamuru", aliases: ["mundlamuru"], division: "Addanki", hq: "Mundlamuru", osmId: 10164898, lat: 15.8363717, lon: 79.8179698, pins: ["523265"], localities: ["mundlamuru", "marepalli", "polavaram"] },
  { slug: "tallur", name: "Tallur", aliases: ["thallur", "talluru", "tallur"], division: "Addanki", hq: "Tallur", osmId: 10164931, lat: 15.6979847, lon: 79.8177016, pins: ["523264"], localities: ["tallur", "bodikurapadu", "east gangavaram"] },
  { slug: "darsi", name: "Darsi", aliases: ["darsi"], division: "Addanki", hq: "Darsi", osmId: 10164954, lat: 15.7341804, lon: 79.6714192, pins: ["523247"], localities: ["darsi", "lankojanapalli", "pothakamuru"] },
  { slug: "donakonda", name: "Donakonda", aliases: ["donakonda"], division: "Addanki", hq: "Donakonda", osmId: 10164999, lat: 15.8145808, lon: 79.4378938, pins: ["523305"], localities: ["donakonda", "rudrasamudram", "badapuram"] },
  { slug: "kurichedu", name: "Kurichedu", aliases: ["kurichedu"], division: "Addanki", hq: "Kurichedu", osmId: 10164953, lat: 15.9028041, lon: 79.555395, pins: ["523304"], localities: ["kurichedu", "potlapadu", "west gangavaram"] },
];

const CATEGORIES = {
  "gold-and-jewellery": { name: "Gold and jewellery shops", group: "Jewellery", icon: "Gem" },
  "silver-and-diamond": { name: "Silver and diamond shops", group: "Jewellery", icon: "Sparkles" },
  "clothing-stores": { name: "Clothing stores", group: "Clothing", icon: "Shirt" },
  "saree-shops": { name: "Saree shops", group: "Clothing", icon: "ShoppingBag" },
  "textile-showrooms": { name: "Textile showrooms", group: "Clothing", icon: "Layers" },
  "retail-shops": { name: "Retail shops", group: "Retail", icon: "Store" },
  "wholesale-shops": { name: "Wholesale shops", group: "Retail", icon: "Package" },
  supermarkets: { name: "Supermarkets", group: "Retail", icon: "ShoppingCart" },
  "shopping-malls": { name: "Shopping malls", group: "Retail", icon: "Building2" },
  "grocery-stores": { name: "Grocery stores", group: "Retail", icon: "Apple" },
  "mobile-shops": { name: "Mobile shops", group: "Electronics & Home", icon: "Smartphone" },
  "electronics-shops": { name: "Electronics shops", group: "Electronics & Home", icon: "Cpu" },
  "furniture-shops": { name: "Furniture shops", group: "Electronics & Home", icon: "Armchair" },
  "footwear-shops": { name: "Footwear shops", group: "Clothing", icon: "Footprints" },
  "hardware-shops": { name: "Hardware shops", group: "Electronics & Home", icon: "Wrench" },
  "electrical-shops": { name: "Electrical shops", group: "Electronics & Home", icon: "Zap" },
  "medical-stores": { name: "Medical stores", group: "Health & Food", icon: "Pill" },
  hospitals: { name: "Hospitals", group: "Health & Food", icon: "Hospital" },
  restaurants: { name: "Restaurants", group: "Health & Food", icon: "Utensils" },
  hotels: { name: "Hotels", group: "Health & Food", icon: "Hotel" },
  bakeries: { name: "Bakeries", group: "Health & Food", icon: "Cake" },
  "automobile-showrooms": { name: "Automobile showrooms", group: "Services & Industry", icon: "Car" },
  "beauty-parlours": { name: "Beauty parlours", group: "Services & Industry", icon: "Scissors" },
  "real-estate": { name: "Real estate companies", group: "Services & Industry", icon: "Building2" },
  construction: { name: "Construction companies", group: "Services & Industry", icon: "HardHat" },
  "interior-design": { name: "Interior design companies", group: "Services & Industry", icon: "Palette" },
  "schools-and-colleges": { name: "Schools and colleges", group: "Services & Industry", icon: "GraduationCap" },
  manufacturing: { name: "Manufacturing companies", group: "Services & Industry", icon: "Factory" },
  "other-businesses": { name: "Other local businesses", group: "Services & Industry", icon: "Briefcase" },
};

function pointInRing(lon, lat, ring) {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const xi = ring[i][0], yi = ring[i][1];
    const xj = ring[j][0], yj = ring[j][1];
    const intersect = yi > lat !== yj > lat && lon < ((xj - xi) * (lat - yi)) / (yj - yi + Number.EPSILON) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

function isInPrakasam(lat, lon) {
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) return false;
  if (lat < 14.9641165 || lat > 16.1643014 || lon < 79.3124481 || lon > 80.2734196) return false;
  if (geojson.type === "Polygon") {
    return pointInRing(lon, lat, geojson.coordinates[0]);
  }
  return false;
}

function haversineKm(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

const norm = (s) => (s || "").toLowerCase().replace(/[^a-z0-9]/g, "");

function resolveMandal(tags, lat, lon, forcedSlug) {
  if (forcedSlug && forcedSlug !== "ongole-urban" && forcedSlug !== "ongole-rural") {
    return MANDALS.find((m) => m.slug === forcedSlug) || null;
  }
  const sub = norm(tags["addr:subdistrict"] || tags["addr:district"] || "");
  if (sub) {
    const found = MANDALS.find((m) => norm(m.name) === sub || m.aliases.some((a) => norm(a) === sub));
    if (found) return found;
  }
  const town = norm(tags["addr:city"] || tags["addr:town"] || tags["addr:village"] || "");
  if (town) {
    const found = MANDALS.find((m) => m.localities.some((l) => norm(l) === town));
    if (found) return found;
  }
  const pin = tags["addr:postcode"]?.match(/^\d{6}$/)?.[0];
  if (pin) {
    const pinMatches = MANDALS.filter((m) => m.pins.includes(pin));
    if (pinMatches.length === 1) return pinMatches[0];
  }
  let closest = MANDALS[0];
  let best = haversineKm(lat, lon, closest.lat, closest.lon);
  for (const m of MANDALS.slice(1)) {
    const d = haversineKm(lat, lon, m.lat, m.lon);
    if (d < best) {
      best = d;
      closest = m;
    }
  }
  if (closest.slug === "ongole-urban" || closest.slug === "ongole-rural") {
    const dUrban = haversineKm(lat, lon, 15.5058714, 80.0499454);
    return dUrban <= 4.5
      ? MANDALS.find((m) => m.slug === "ongole-urban")
      : MANDALS.find((m) => m.slug === "ongole-rural");
  }
  return closest;
}

function classify(tags) {
  const name = (tags.name || "").toLowerCase();
  const shop = (tags.shop || "").toLowerCase();
  const amenity = (tags.amenity || "").toLowerCase();
  const tourism = (tags.tourism || "").toLowerCase();
  const office = (tags.office || "").toLowerCase();
  const craft = (tags.craft || "").toLowerCase();
  const manMade = (tags.man_made || "").toLowerCase();

  if (shop === "jewelry" || shop === "jewellery" || craft === "jeweller") {
    return /silver|diamond/.test(name) && !/gold/.test(name)
      ? "silver-and-diamond"
      : "gold-and-jewellery";
  }
  if (shop === "clothes" || shop === "boutique" || shop === "tailor" || shop === "fabric" || craft === "tailor") {
    if (/saree|sari|silk/.test(name)) return "saree-shops";
    if (shop === "fabric" || /textile|showroom|emporium/.test(name)) return "textile-showrooms";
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
  if (amenity === "hospital" || amenity === "clinic" || amenity === "doctors" || amenity === "dentist") return "hospitals";
  if (amenity === "restaurant" || amenity === "fast_food" || amenity === "cafe") return "restaurants";
  if (tourism === "hotel" || tourism === "guest_house" || tourism === "motel" || tourism === "resort") return "hotels";
  if (shop === "bakery" || shop === "pastry" || shop === "confectionery") return "bakeries";
  if (shop === "car" || shop === "motorcycle" || shop === "car_parts" || shop === "tyres") return "automobile-showrooms";
  if (shop === "beauty" || shop === "hairdresser") return "beauty-parlours";
  if (office === "estate_agent" || office === "property_management") return "real-estate";
  if (office === "construction_company" || craft === "builder") return "construction";
  if (office === "architect" || shop === "interior_decoration") return "interior-design";
  if (amenity === "school" || amenity === "college" || amenity === "university") return "schools-and-colleges";
  if (manMade === "works" || tags.industrial) return "manufacturing";

  if (/jewel|gold|ornament/.test(name)) return "gold-and-jewellery";
  if (/saree|silk/.test(name)) return "saree-shops";
  if (/textile|garment|cloth|fashion/.test(name)) return "clothing-stores";
  if (/super\s?market|mart/.test(name)) return "supermarkets";
  if (/mobile|cell/.test(name)) return "mobile-shops";
  if (/electronic|computer|laptop/.test(name)) return "electronics-shops";
  if (/hardware|plywood|paint|steel/.test(name)) return "hardware-shops";
  if (/medical|pharmacy|pharma/.test(name)) return "medical-stores";
  if (/hospital|clinic|dental|diagnostic/.test(name)) return "hospitals";
  if (/restaurant|biryani|tiffin|hotel|mess|cafe/.test(name)) return "restaurants";
  if (/bakery|sweets|cake/.test(name)) return "bakeries";
  if (/motors|auto|tractors|tyres/.test(name)) return "automobile-showrooms";

  return "other-businesses";
}

function normalizePhone(raw) {
  if (!raw) return null;
  const first = raw.split(/[;,/]/)[0]?.trim();
  if (!first) return null;
  const digits = first.replace(/\D/g, "");
  if (digits.length < 7 || digits.length > 13) return null;
  if (digits.length === 10 && /^[6-9]/.test(digits)) return `+91 ${digits.slice(0, 5)} ${digits.slice(5)}`;
  if (digits.length === 12 && digits.startsWith("91")) {
    const local = digits.slice(2);
    return `+91 ${local.slice(0, 5)} ${local.slice(5)}`;
  }
  return first;
}

function normalizeWebsite(raw) {
  if (!raw) return null;
  const t = raw.trim();
  if (!t) return null;
  if (/^https?:\/\//i.test(t)) return t;
  if (/^[a-z0-9.-]+\.[a-z]{2,}/i.test(t)) return `https://${t}`;
  return null;
}

async function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function queryOverpassWithRetry(query, label) {
  for (let attempt = 0; attempt < 4; attempt++) {
    const endpoint = OVERPASS_ENDPOINTS[attempt % OVERPASS_ENDPOINTS.length];
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 45000);
      const res = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8",
          Accept: "application/json",
          "User-Agent": "PrakasamBusinessDirectory/1.0",
        },
        body: new URLSearchParams({ data: query }).toString(),
        signal: controller.signal,
      });
      clearTimeout(timer);

      if (res.ok) {
        const json = await res.json();
        return json.elements || [];
      }
      console.warn(`  [${label}] ${endpoint} returned HTTP ${res.status}, retrying...`);
    } catch (err) {
      console.warn(`  [${label}] ${endpoint} error: ${err.message}, retrying...`);
    }
    await sleep(1500 * (attempt + 1));
  }
  throw new Error(`All Overpass endpoints failed for ${label}`);
}

const BATCHES = [
  {
    label: "Shops (Jewellery, Clothing, Retail, Electronics, Malls, Hardware, etc.)",
    query: '[out:json][timeout:60];area(3602022278)->.p;(nwr["shop"](area.p););out center tags;',
  },
  {
    label: "Health & Food (Hospitals, Clinics, Pharmacies, Restaurants, Cafes, Hotels)",
    query: '[out:json][timeout:60];area(3602022278)->.p;(nwr["amenity"~"pharmacy|hospital|clinic|doctors|dentist|restaurant|fast_food|cafe|fuel|bank"](area.p);nwr["tourism"~"hotel|guest_house|motel|resort"](area.p););out center tags;',
  },
  {
    label: "Education, Offices, Crafts & Commercial Establishments",
    query: '[out:json][timeout:60];area(3602022278)->.p;(nwr["amenity"~"school|college|university"](area.p);nwr["office"](area.p);nwr["craft"](area.p);nwr["man_made"="works"](area.p);nwr["industrial"](area.p););out center tags;',
  },
];

async function main() {
  console.log("Collecting genuine OpenStreetMap businesses for Prakasam District (relation/2022278)...");

  const allElements = [];
  let batchesSucceeded = 0;
  let batchesFailed = 0;

  for (const batch of BATCHES) {
    console.log(`Fetching batch: ${batch.label}...`);
    try {
      const elements = await queryOverpassWithRetry(batch.query, batch.label);
      console.log(`  -> Received ${elements.length} raw OSM elements`);
      allElements.push(...elements);
      batchesSucceeded++;
    } catch (err) {
      console.error(`  -> Batch failed: ${err.message}`);
      batchesFailed++;
    }
    await sleep(1200);
  }

  if (batchesSucceeded === 0 || allElements.length === 0) {
    console.error("ERROR: All Overpass batches failed or returned 0 elements.");
    if (fs.existsSync(outPath)) {
      console.error("Preserving existing data/businesses.json untouched.");
    }
    process.exit(1);
  }

  const now = new Date().toISOString();
  const deduped = new Map();
  let outsideSkipped = 0;
  let unnamedSkipped = 0;
  let duplicatesSkipped = 0;

  for (const el of allElements) {
    const tags = el.tags || {};
    const name = (tags.name || tags["name:en"] || tags.brand || "").trim();
    if (!name) {
      unnamedSkipped++;
      continue;
    }

    const lat = el.lat ?? el.center?.lat ?? null;
    const lon = el.lon ?? el.center?.lon ?? null;
    if (lat == null || lon == null || !isInPrakasam(lat, lon)) {
      outsideSkipped++;
      continue;
    }

    const mandal = resolveMandal(tags, lat, lon);
    if (!mandal) {
      outsideSkipped++;
      continue;
    }

    const catSlug = classify(tags);
    const catMeta = CATEGORIES[catSlug] || CATEGORIES["other-businesses"];
    const phone = normalizePhone(tags.phone || tags["contact:phone"] || tags["phone:IN"]);
    const whatsapp = normalizePhone(tags["contact:whatsapp"] || tags.whatsapp);
    const email = tags.email?.trim() || tags["contact:email"]?.trim() || null;
    const website = normalizeWebsite(tags.website || tags["contact:website"] || tags.url);
    const ownerName = tags.owner?.trim() || tags["contact:person"]?.trim() || null;
    const townOrVillage =
      (
        tags["addr:city"] ||
        tags["addr:town"] ||
        tags["addr:village"] ||
        tags["addr:suburb"] ||
        tags["addr:hamlet"] ||
        ""
      ).trim() || mandal.hq;
    const pinCode = tags["addr:postcode"]?.match(/^\d{6}$/)?.[0] || mandal.pins[0] || null;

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
      .filter(Boolean);
    const fullAddress =
      tags["addr:full"]?.trim() || (addressParts.length ? Array.from(new Set(addressParts)).join(", ") : null);

    const normName = name.toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 40);
    const phoneKey = phone ? phone.replace(/\D/g, "").slice(-10) : "";
    const dedupeKey =
      phoneKey.length >= 8
        ? `${mandal.slug}:${normName}:p:${phoneKey}`
        : `${mandal.slug}:${normName}:g:${lat.toFixed(3)},${lon.toFixed(3)}`;

    if (deduped.has(dedupeKey)) {
      duplicatesSkipped++;
      continue;
    }

    const latFixed = Number(lat.toFixed(7));
    const lonFixed = Number(lon.toFixed(7));

    deduped.set(dedupeKey, {
      id: `osm-${el.type}-${el.id}`,
      name,
      category_slug: catSlug,
      category_name: catMeta.name,
      category_group: catMeta.group,
      category_icon: catMeta.icon,
      owner_name: ownerName,
      phone,
      whatsapp,
      email,
      website,
      address: fullAddress,
      town_or_village: townOrVillage,
      mandal_slug: mandal.slug,
      mandal_name: mandal.name,
      revenue_division: mandal.division,
      pin_code: pinCode,
      latitude: latFixed,
      longitude: lonFixed,
      google_maps_url: `https://www.google.com/maps/search/?api=1&query=${latFixed},${lonFixed}`,
      opening_hours: tags.opening_hours?.trim() || null,
      source: "OpenStreetMap (ODbL)",
      source_id: `osm:${el.type}/${el.id}`,
      export_eligible: true,
      last_updated: now,
    });
  }

  const businesses = Array.from(deduped.values()).sort((a, b) => a.name.localeCompare(b.name));

  if (businesses.length === 0) {
    console.error("ERROR: 0 valid businesses remained after boundary/name validation.");
    if (fs.existsSync(outPath)) {
      console.error("Preserving existing data/businesses.json untouched.");
    }
    process.exit(1);
  }

  const mandalsCovered = new Set(businesses.map((b) => b.mandal_slug)).size;
  const payload = {
    meta: {
      district: "Prakasam",
      state: "Andhra Pradesh",
      country: "India",
      boundary_osm_relation_id: 2022278,
      boundary_standard: "Official 28 Mandals (Ongole, Kandukur, Addanki Divisions)",
      source: "OpenStreetMap contributors (ODbL 1.0) via Overpass API",
      last_updated: now,
      total_businesses: businesses.length,
      mandals_covered: mandalsCovered,
      batches_succeeded: batchesSucceeded,
      batches_failed: batchesFailed,
      outside_boundary_skipped: outsideSkipped,
      duplicates_skipped: duplicatesSkipped,
    },
    businesses,
  };

  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(tmpPath, JSON.stringify(payload, null, 2), "utf8");
  fs.renameSync(tmpPath, outPath);

  console.log("========================================");
  console.log(`Saved ${businesses.length} verified Prakasam District businesses -> data/businesses.json`);
  console.log(`Mandals covered: ${mandalsCovered}/28 | Unnamed skipped: ${unnamedSkipped} | Outside skipped: ${outsideSkipped} | Duplicates skipped: ${duplicatesSkipped}`);
}

main().catch((err) => {
  console.error("Fatal refresh error:", err);
  process.exit(1);
});
