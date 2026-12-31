# Prakasam District Business Directory & Lead Finder

Production-ready, full-stack business directory and B2B lead finder exclusively for **Prakasam District, Andhra Pradesh, India** (28 official mandals across Ongole, Kandukur, and Addanki revenue divisions).

## Architecture

- **Frontend & Backend API:** Next.js App Router, TypeScript, Tailwind CSS, Lucide Icons, Leaflet (OpenStreetMap tiles), ExcelJS
- **Dataset Storage:** Permanently bundled OpenStreetMap dataset at `data/businesses.json` (ODbL 1.0 attributed), zero external database or login required, zero runtime filesystem writes
- **Deployment:** Vercel-compatible (`npm run build` validates `data/businesses.json` via `prebuild` and fails if missing or empty)

## Manual Data Refresh

Collect fresh genuine OpenStreetMap business records inside the official Prakasam District boundary (`relation/2022278`) in manageable batches with retry handling:

```bash
npm run refresh-data
```

If Overpass fails, the previous `data/businesses.json` is preserved untouched.

## Local & Production Verification

```bash
npm install
npm run validate-data
npm run lint
npm run build
npm run start
```
