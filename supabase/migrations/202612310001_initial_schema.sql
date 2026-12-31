-- Prakasam District Business Directory & Lead Finder
-- Initial PostgreSQL Schema + Indexes + RLS + Official 28 Mandals & Categories Seed
-- Reflects official Prakasam District (28 Mandals across Ongole, Kandukur, Addanki divisions)

CREATE EXTENSION IF NOT EXISTS pg_trgm;
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 1. Mandals table
CREATE TABLE IF NOT EXISTS public.mandals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL UNIQUE,
  revenue_division TEXT NOT NULL CHECK (revenue_division IN ('Ongole', 'Kandukur', 'Addanki')),
  headquarters TEXT NOT NULL,
  osm_relation_id BIGINT,
  latitude DOUBLE PRECISION NOT NULL,
  longitude DOUBLE PRECISION NOT NULL,
  primary_pin_codes TEXT[] NOT NULL DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Locations table (towns, villages, localities within Prakasam District)
CREATE TABLE IF NOT EXISTS public.locations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  mandal_id UUID NOT NULL REFERENCES public.mandals(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  location_type TEXT NOT NULL DEFAULT 'locality' CHECK (location_type IN ('town', 'village', 'locality')),
  pin_code TEXT,
  latitude DOUBLE PRECISION,
  longitude DOUBLE PRECISION,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (mandal_id, name)
);

-- 3. Categories table
CREATE TABLE IF NOT EXISTS public.categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL UNIQUE,
  category_group TEXT NOT NULL,
  icon TEXT NOT NULL DEFAULT 'Store',
  sort_order INTEGER NOT NULL DEFAULT 100,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Businesses table
CREATE TABLE IF NOT EXISTS public.businesses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  category_id UUID NOT NULL REFERENCES public.categories(id) ON DELETE RESTRICT,
  mandal_id UUID NOT NULL REFERENCES public.mandals(id) ON DELETE RESTRICT,
  location_id UUID REFERENCES public.locations(id) ON DELETE SET NULL,
  owner_name TEXT,
  phone TEXT,
  whatsapp TEXT,
  email TEXT,
  website TEXT,
  address TEXT,
  town_or_village TEXT,
  pin_code TEXT,
  google_maps_url TEXT,
  latitude DOUBLE PRECISION,
  longitude DOUBLE PRECISION,
  opening_hours TEXT,
  source TEXT NOT NULL DEFAULT 'OpenStreetMap (ODbL)',
  source_id TEXT,
  export_eligible BOOLEAN NOT NULL DEFAULT TRUE,
  dedupe_key TEXT NOT NULL UNIQUE,
  raw_tags JSONB,
  last_updated TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. Saved Leads table
CREATE TABLE IF NOT EXISTS public.saved_leads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id UUID NOT NULL REFERENCES public.businesses(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'New' CHECK (status IN ('New', 'Contacted', 'Interested', 'Follow-up', 'Converted', 'Not Interested')),
  sales_notes TEXT,
  follow_up_date DATE,
  created_by UUID,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (business_id)
);

-- 6. Sync Logs table
CREATE TABLE IF NOT EXISTS public.sync_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  mandal_slug TEXT,
  category_slug TEXT,
  source TEXT NOT NULL DEFAULT 'OpenStreetMap Overpass',
  status TEXT NOT NULL CHECK (status IN ('running', 'completed', 'failed')),
  records_fetched INTEGER NOT NULL DEFAULT 0,
  records_inserted INTEGER NOT NULL DEFAULT 0,
  records_updated INTEGER NOT NULL DEFAULT 0,
  duplicates_skipped INTEGER NOT NULL DEFAULT 0,
  outside_boundary_skipped INTEGER NOT NULL DEFAULT 0,
  error_message TEXT,
  started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  completed_at TIMESTAMPTZ
);

-- 7. Import Jobs table
CREATE TABLE IF NOT EXISTS public.import_jobs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  file_name TEXT NOT NULL,
  file_type TEXT NOT NULL CHECK (file_type IN ('csv', 'xlsx')),
  status TEXT NOT NULL CHECK (status IN ('processing', 'completed', 'failed')),
  total_rows INTEGER NOT NULL DEFAULT 0,
  processed_rows INTEGER NOT NULL DEFAULT 0,
  inserted_rows INTEGER NOT NULL DEFAULT 0,
  skipped_rows INTEGER NOT NULL DEFAULT 0,
  error_summary TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  completed_at TIMESTAMPTZ
);

-- Indexes for fast filtering, pagination, and trigram text search
CREATE INDEX IF NOT EXISTS idx_businesses_mandal_id ON public.businesses(mandal_id);
CREATE INDEX IF NOT EXISTS idx_businesses_category_id ON public.businesses(category_id);
CREATE INDEX IF NOT EXISTS idx_businesses_pin_code ON public.businesses(pin_code);
CREATE INDEX IF NOT EXISTS idx_businesses_has_phone ON public.businesses((phone IS NOT NULL AND phone <> ''));
CREATE INDEX IF NOT EXISTS idx_businesses_has_website ON public.businesses((website IS NOT NULL AND website <> ''));
CREATE INDEX IF NOT EXISTS idx_businesses_source_id ON public.businesses(source_id) WHERE source_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_businesses_last_updated ON public.businesses(last_updated DESC);
CREATE INDEX IF NOT EXISTS idx_businesses_name_trgm ON public.businesses USING GIN (name gin_trgm_ops);
CREATE INDEX IF NOT EXISTS idx_businesses_town_trgm ON public.businesses USING GIN (town_or_village gin_trgm_ops);
CREATE INDEX IF NOT EXISTS idx_businesses_address_trgm ON public.businesses USING GIN (address gin_trgm_ops);
CREATE INDEX IF NOT EXISTS idx_locations_mandal_id ON public.locations(mandal_id);
CREATE INDEX IF NOT EXISTS idx_saved_leads_status ON public.saved_leads(status);
CREATE INDEX IF NOT EXISTS idx_saved_leads_follow_up ON public.saved_leads(follow_up_date);
CREATE INDEX IF NOT EXISTS idx_sync_logs_started_at ON public.sync_logs(started_at DESC);
CREATE INDEX IF NOT EXISTS idx_import_jobs_created_at ON public.import_jobs(created_at DESC);

-- Enable Row Level Security on all public tables
ALTER TABLE public.mandals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.locations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.businesses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.saved_leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sync_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.import_jobs ENABLE ROW LEVEL SECURITY;

-- Public read-only directory policies
DROP POLICY IF EXISTS "Public read mandals" ON public.mandals;
CREATE POLICY "Public read mandals" ON public.mandals FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "Public read locations" ON public.locations;
CREATE POLICY "Public read locations" ON public.locations FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "Public read categories" ON public.categories;
CREATE POLICY "Public read categories" ON public.categories FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "Public read businesses" ON public.businesses;
CREATE POLICY "Public read businesses" ON public.businesses FOR SELECT TO anon, authenticated USING (true);

-- Authenticated admin / sales team policies for leads and operational logs
DROP POLICY IF EXISTS "Authenticated read saved_leads" ON public.saved_leads;
CREATE POLICY "Authenticated read saved_leads" ON public.saved_leads FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "Authenticated write saved_leads" ON public.saved_leads;
CREATE POLICY "Authenticated insert saved_leads" ON public.saved_leads FOR INSERT TO authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "Authenticated update saved_leads" ON public.saved_leads;
CREATE POLICY "Authenticated update saved_leads" ON public.saved_leads FOR UPDATE TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Authenticated delete saved_leads" ON public.saved_leads;
CREATE POLICY "Authenticated delete saved_leads" ON public.saved_leads FOR DELETE TO authenticated USING (true);

DROP POLICY IF EXISTS "Authenticated read sync_logs" ON public.sync_logs;
CREATE POLICY "Authenticated read sync_logs" ON public.sync_logs FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "Authenticated read import_jobs" ON public.import_jobs;
CREATE POLICY "Authenticated read import_jobs" ON public.import_jobs FOR SELECT TO authenticated USING (true);

-- Explicit role grants for Supabase Data API
GRANT SELECT ON public.mandals, public.locations, public.categories, public.businesses TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.saved_leads TO authenticated;
GRANT SELECT ON public.sync_logs, public.import_jobs TO authenticated;

-- Seed Official 28 Mandals of Prakasam District
INSERT INTO public.mandals (slug, name, revenue_division, headquarters, osm_relation_id, latitude, longitude, primary_pin_codes)
VALUES
  ('ongole-urban', 'Ongole Urban', 'Ongole', 'Ongole', 10164936, 15.5058714, 80.0499454, ARRAY['523001', '523002']),
  ('ongole-rural', 'Ongole Rural', 'Ongole', 'Ongole', 10164936, 15.5057021, 80.1006853, ARRAY['523001', '523002', '523286']),
  ('kothapatnam', 'Kothapatnam', 'Ongole', 'Kothapatnam', 10164935, 15.4295338, 80.1353596, ARRAY['523286']),
  ('santhanuthalapadu', 'Santhanuthalapadu', 'Ongole', 'Santhanuthalapadu', 10164933, 15.5193772, 79.9452567, ARRAY['523225']),
  ('naguluppalapadu', 'Naguluppalapadu', 'Ongole', 'Naguluppalapadu', 10164495, 15.6792900, 80.1479712, ARRAY['523183', '523186']),
  ('maddipadu', 'Maddipadu', 'Ongole', 'Maddipadu', 10164937, 15.6290538, 80.0108314, ARRAY['523211']),
  ('chimakurthi', 'Chimakurthi', 'Ongole', 'Chimakurthi', 10164932, 15.5859380, 79.8555439, ARRAY['523226']),
  ('tangutur', 'Tangutur', 'Ongole', 'Tangutur', 10164934, 15.3845014, 80.0060865, ARRAY['523274']),
  ('kondapi', 'Kondapi', 'Ongole', 'Kondapi', 10164995, 15.4153094, 79.8514156, ARRAY['523270']),
  ('jarugumalli', 'Jarugumalli', 'Ongole', 'Jarugumalli', 10169539, 15.3045573, 79.8985219, ARRAY['523274', '523273']),
  ('singarayakonda', 'Singarayakonda', 'Ongole', 'Singarayakonda', 10169541, 15.2536803, 80.0295448, ARRAY['523101']),
  ('kandukur', 'Kandukur', 'Kandukur', 'Kandukur', 10169540, 15.2130000, 79.9071000, ARRAY['523105']),
  ('lingasamudram', 'Lingasamudram', 'Kandukur', 'Lingasamudram', 10169844, 15.0578319, 79.7415429, ARRAY['523114']),
  ('gudluru', 'Gudluru', 'Kandukur', 'Gudluru', 10169846, 15.0609870, 79.9332055, ARRAY['523281']),
  ('ulavapadu', 'Ulavapadu', 'Kandukur', 'Ulavapadu', 10169847, 15.1299149, 79.9916053, ARRAY['523292']),
  ('valetivaripalem', 'Valetivaripalem', 'Kandukur', 'Valetivaripalem', 10169845, 15.1564933, 79.7532052, ARRAY['523116']),
  ('marripudi', 'Marripudi', 'Kandukur', 'Marripudi', 10164996, 15.4699113, 79.6870828, ARRAY['523240']),
  ('ponnaluru', 'Ponnaluru', 'Kandukur', 'Ponnaluru', 10169538, 15.2857227, 79.7590095, ARRAY['523109']),
  ('addanki', 'Addanki', 'Addanki', 'Addanki', 10164897, 15.8087590, 79.9653357, ARRAY['523201']),
  ('korisapadu', 'Korisapadu', 'Addanki', 'Korisapadu', 10228951, 15.7297443, 80.0577919, ARRAY['523212', '523213']),
  ('janakavaram-panguluru', 'Janakavaram Panguluru', 'Addanki', 'Janakavaram Panguluru', 10169870, 15.8293047, 80.0908577, ARRAY['523261']),
  ('ballikurava', 'Ballikurava', 'Addanki', 'Ballikurava', 10164900, 16.0010873, 79.9879513, ARRAY['523301']),
  ('santhamaguluru', 'Santhamaguluru', 'Addanki', 'Santhamaguluru', 10164901, 16.0736869, 79.9575037, ARRAY['523302']),
  ('mundlamuru', 'Mundlamuru', 'Addanki', 'Mundlamuru', 10164898, 15.8363717, 79.8179698, ARRAY['523265']),
  ('tallur', 'Tallur', 'Addanki', 'Tallur', 10164931, 15.6979847, 79.8177016, ARRAY['523264']),
  ('darsi', 'Darsi', 'Addanki', 'Darsi', 10164954, 15.7341804, 79.6714192, ARRAY['523247']),
  ('donakonda', 'Donakonda', 'Addanki', 'Donakonda', 10164999, 15.8145808, 79.4378938, ARRAY['523305']),
  ('kurichedu', 'Kurichedu', 'Addanki', 'Kurichedu', 10164953, 15.9028041, 79.5553950, ARRAY['523304'])
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  revenue_division = EXCLUDED.revenue_division,
  headquarters = EXCLUDED.headquarters,
  osm_relation_id = EXCLUDED.osm_relation_id,
  latitude = EXCLUDED.latitude,
  longitude = EXCLUDED.longitude,
  primary_pin_codes = EXCLUDED.primary_pin_codes;

-- Seed 28 Business Categories
INSERT INTO public.categories (slug, name, category_group, icon, sort_order)
VALUES
  ('gold-and-jewellery', 'Gold and jewellery shops', 'Jewellery', 'Gem', 1),
  ('silver-and-diamond', 'Silver and diamond shops', 'Jewellery', 'Sparkles', 2),
  ('clothing-stores', 'Clothing stores', 'Clothing', 'Shirt', 3),
  ('saree-shops', 'Saree shops', 'Clothing', 'ShoppingBag', 4),
  ('textile-showrooms', 'Textile showrooms', 'Clothing', 'Layers', 5),
  ('retail-shops', 'Retail shops', 'Retail', 'Store', 6),
  ('wholesale-shops', 'Wholesale shops', 'Retail', 'Package', 7),
  ('supermarkets', 'Supermarkets', 'Retail', 'ShoppingCart', 8),
  ('grocery-stores', 'Grocery stores', 'Retail', 'Apple', 9),
  ('mobile-shops', 'Mobile shops', 'Electronics & Home', 'Smartphone', 10),
  ('electronics-shops', 'Electronics shops', 'Electronics & Home', 'Cpu', 11),
  ('furniture-shops', 'Furniture shops', 'Electronics & Home', 'Armchair', 12),
  ('footwear-shops', 'Footwear shops', 'Clothing', 'Footprints', 13),
  ('hardware-shops', 'Hardware shops', 'Electronics & Home', 'Wrench', 14),
  ('electrical-shops', 'Electrical shops', 'Electronics & Home', 'Zap', 15),
  ('medical-stores', 'Medical stores', 'Health & Food', 'Pill', 16),
  ('hospitals', 'Hospitals', 'Health & Food', 'Hospital', 17),
  ('restaurants', 'Restaurants', 'Health & Food', 'Utensils', 18),
  ('hotels', 'Hotels', 'Health & Food', 'Hotel', 19),
  ('bakeries', 'Bakeries', 'Health & Food', 'Cake', 20),
  ('automobile-showrooms', 'Automobile showrooms', 'Services & Industry', 'Car', 21),
  ('beauty-parlours', 'Beauty parlours', 'Services & Industry', 'Scissors', 22),
  ('real-estate', 'Real estate companies', 'Services & Industry', 'Building2', 23),
  ('construction', 'Construction companies', 'Services & Industry', 'HardHat', 24),
  ('interior-design', 'Interior design companies', 'Services & Industry', 'Palette', 25),
  ('schools-and-colleges', 'Schools and colleges', 'Services & Industry', 'GraduationCap', 26),
  ('manufacturing', 'Manufacturing companies', 'Services & Industry', 'Factory', 27),
  ('other-businesses', 'Other local businesses', 'Services & Industry', 'Briefcase', 28)
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  category_group = EXCLUDED.category_group,
  icon = EXCLUDED.icon,
  sort_order = EXCLUDED.sort_order;
