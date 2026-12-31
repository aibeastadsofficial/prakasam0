import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const dataPath = path.join(root, "data", "businesses.json");

if (!fs.existsSync(dataPath)) {
  console.error("BUILD ABORTED: Required dataset data/businesses.json is missing.");
  console.error("Run `npm run refresh-data` first to collect Prakasam District business records.");
  process.exit(1);
}

let parsed;
try {
  const raw = fs.readFileSync(dataPath, "utf8");
  parsed = JSON.parse(raw);
} catch (err) {
  console.error("BUILD ABORTED: data/businesses.json is not valid JSON:", err.message);
  process.exit(1);
}

if (!parsed || !Array.isArray(parsed.businesses) || parsed.businesses.length === 0) {
  console.error("BUILD ABORTED: data/businesses.json contains 0 business records.");
  console.error("Run `npm run refresh-data` to populate genuine Prakasam District business data.");
  process.exit(1);
}

console.log(
  `Dataset validated: ${parsed.businesses.length} verified Prakasam District businesses (last updated: ${parsed.meta?.last_updated || "unknown"}).`
);
