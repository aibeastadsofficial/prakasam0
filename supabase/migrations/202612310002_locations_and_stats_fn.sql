-- Seed major towns, villages & localities per mandal + fast runtime stats RPC (security_invoker = true)

-- Seed major localities for every Prakasam mandal
WITH locality_seed(mandal_slug, loc_name, loc_type, pin_code) AS (
  VALUES
    ('ongole-urban', 'Ongole', 'town', '523001'),
    ('ongole-urban', 'Kurnool Road', 'locality', '523002'),
    ('ongole-urban', 'Trunk Road', 'locality', '523001'),
    ('ongole-urban', 'Gandhi Road', 'locality', '523001'),
    ('ongole-urban', 'Rangarayudu Cheruvu', 'locality', '523001'),
    ('ongole-urban', 'Lawyers Colony', 'locality', '523002'),
    ('ongole-urban', 'Bhagyanagar', 'locality', '523001'),
    ('ongole-urban', 'Santhapet', 'locality', '523001'),
    ('ongole-urban', 'Kothapet', 'locality', '523001'),
    ('ongole-urban', 'Anjaiah Road', 'locality', '523002'),
    ('ongole-rural', 'Koppolu', 'village', '523001'),
    ('ongole-rural', 'Pernamitta', 'village', '523225'),
    ('ongole-rural', 'Pelluru', 'village', '523272'),
    ('ongole-rural', 'Mukthinuthalapadu', 'village', '523262'),
    ('ongole-rural', 'Throvagunta', 'village', '523262'),
    ('ongole-rural', 'Karavadi', 'village', '523182'),
    ('kothapatnam', 'Kothapatnam', 'village', '523286'),
    ('kothapatnam', 'Alluru', 'village', '523286'),
    ('kothapatnam', 'Eethamukkala', 'village', '523280'),
    ('kothapatnam', 'Madanuru', 'village', '523280'),
    ('santhanuthalapadu', 'Santhanuthalapadu', 'village', '523225'),
    ('santhanuthalapadu', 'Mynampadu', 'village', '523225'),
    ('santhanuthalapadu', 'Mangamuru', 'village', '523225'),
    ('naguluppalapadu', 'Naguluppalapadu', 'village', '523183'),
    ('naguluppalapadu', 'Uppugunduru', 'village', '523186'),
    ('naguluppalapadu', 'Raparla', 'village', '523183'),
    ('naguluppalapadu', 'Ammanabrolu', 'village', '523186'),
    ('maddipadu', 'Maddipadu', 'village', '523211'),
    ('maddipadu', 'Gundlapalli', 'village', '523211'),
    ('maddipadu', 'Doddavarappadu', 'village', '523211'),
    ('chimakurthi', 'Chimakurthi', 'town', '523226'),
    ('chimakurthi', 'R.L. Puram', 'village', '523226'),
    ('chimakurthi', 'Ilapavuluru', 'village', '523226'),
    ('tangutur', 'Tangutur', 'town', '523274'),
    ('tangutur', 'Karumanchi', 'village', '523274'),
    ('tangutur', 'Valluru', 'village', '523272'),
    ('kondapi', 'Kondapi', 'town', '523270'),
    ('kondapi', 'Peridepi', 'village', '523270'),
    ('kondapi', 'Petluru', 'village', '523270'),
    ('jarugumalli', 'Jarugumalli', 'village', '523274'),
    ('jarugumalli', 'Kamepalli', 'village', '523273'),
    ('singarayakonda', 'Singarayakonda', 'town', '523101'),
    ('singarayakonda', 'Pakala', 'village', '523101'),
    ('singarayakonda', 'Mulaguntapadu', 'village', '523101'),
    ('kandukur', 'Kandukur', 'town', '523105'),
    ('kandukur', 'Oguru', 'village', '523105'),
    ('kandukur', 'Palukuru', 'village', '523105'),
    ('lingasamudram', 'Lingasamudram', 'village', '523114'),
    ('lingasamudram', 'Chinapavani', 'village', '523114'),
    ('gudluru', 'Gudluru', 'village', '523281'),
    ('gudluru', 'Mocherla', 'village', '523281'),
    ('ulavapadu', 'Ulavapadu', 'village', '523292'),
    ('ulavapadu', 'Ramayapatnam', 'village', '523291'),
    ('ulavapadu', 'Karedu', 'village', '523292'),
    ('valetivaripalem', 'Valetivaripalem', 'village', '523116'),
    ('valetivaripalem', 'Pokuru', 'village', '523116'),
    ('marripudi', 'Marripudi', 'village', '523240'),
    ('marripudi', 'Kuchipudi', 'village', '523240'),
    ('ponnaluru', 'Ponnaluru', 'village', '523109'),
    ('ponnaluru', 'Vellaturu', 'village', '523109'),
    ('addanki', 'Addanki', 'town', '523201'),
    ('addanki', 'Singarakonda', 'village', '523201'),
    ('addanki', 'Dharmavaram', 'village', '523201'),
    ('korisapadu', 'Korisapadu', 'village', '523212'),
    ('korisapadu', 'Medarametla', 'town', '523212'),
    ('korisapadu', 'Ravinuthala', 'village', '523213'),
    ('janakavaram-panguluru', 'Janakavaram Panguluru', 'village', '523261'),
    ('janakavaram-panguluru', 'Muppavaram', 'village', '523261'),
    ('ballikurava', 'Ballikurava', 'village', '523301'),
    ('ballikurava', 'Vaidana', 'village', '523301'),
    ('santhamaguluru', 'Santhamaguluru', 'village', '523302'),
    ('santhamaguluru', 'Elchuru', 'village', '523302'),
    ('mundlamuru', 'Mundlamuru', 'village', '523265'),
    ('mundlamuru', 'Marepalli', 'village', '523265'),
    ('tallur', 'Tallur', 'village', '523264'),
    ('tallur', 'East Gangavaram', 'village', '523264'),
    ('darsi', 'Darsi', 'town', '523247'),
    ('darsi', 'Lankojanapalli', 'village', '523247'),
    ('donakonda', 'Donakonda', 'town', '523305'),
    ('donakonda', 'Rudrasamudram', 'village', '523305'),
    ('kurichedu', 'Kurichedu', 'village', '523304'),
    ('kurichedu', 'Potlapadu', 'village', '523304')
)
INSERT INTO public.locations (mandal_id, name, location_type, pin_code)
SELECT m.id, ls.loc_name, ls.loc_type, ls.pin_code
FROM locality_seed ls
JOIN public.mandals m ON m.slug = ls.mandal_slug
ON CONFLICT (mandal_id, name) DO NOTHING;

-- Fast database-computed directory statistics function (security_invoker respects RLS)
CREATE OR REPLACE FUNCTION public.get_directory_stats()
RETURNS JSONB
LANGUAGE sql
STABLE
SECURITY INVOKER
AS $$
  SELECT jsonb_build_object(
    'total_businesses', (SELECT COUNT(*) FROM public.businesses),
    'total_jewellery', (
      SELECT COUNT(*) FROM public.businesses b
      JOIN public.categories c ON c.id = b.category_id
      WHERE c.slug IN ('gold-and-jewellery', 'silver-and-diamond')
    ),
    'total_clothing', (
      SELECT COUNT(*) FROM public.businesses b
      JOIN public.categories c ON c.id = b.category_id
      WHERE c.slug IN ('clothing-stores', 'saree-shops', 'textile-showrooms')
    ),
    'total_retail', (
      SELECT COUNT(*) FROM public.businesses b
      JOIN public.categories c ON c.id = b.category_id
      WHERE c.slug IN ('retail-shops', 'wholesale-shops', 'grocery-stores')
    ),
    'total_supermarkets', (
      SELECT COUNT(*) FROM public.businesses b
      JOIN public.categories c ON c.id = b.category_id
      WHERE c.slug = 'supermarkets'
    ),
    'total_electronics', (
      SELECT COUNT(*) FROM public.businesses b
      JOIN public.categories c ON c.id = b.category_id
      WHERE c.slug IN ('electronics-shops', 'mobile-shops')
    ),
    'total_hospitals', (
      SELECT COUNT(*) FROM public.businesses b
      JOIN public.categories c ON c.id = b.category_id
      WHERE c.slug = 'hospitals'
    ),
    'with_phone', (
      SELECT COUNT(*) FROM public.businesses
      WHERE phone IS NOT NULL AND BTRIM(phone) <> ''
    ),
    'with_website', (
      SELECT COUNT(*) FROM public.businesses
      WHERE website IS NOT NULL AND BTRIM(website) <> ''
    ),
    'without_website', (
      SELECT COUNT(*) FROM public.businesses
      WHERE website IS NULL OR BTRIM(website) = ''
    ),
    'mandal_counts', COALESCE((
      SELECT jsonb_agg(row_to_json(mc) ORDER BY mc.business_count DESC, mc.name ASC)
      FROM (
        SELECT
          m.id,
          m.slug,
          m.name,
          m.revenue_division,
          m.headquarters,
          m.latitude,
          m.longitude,
          COUNT(b.id)::INTEGER AS business_count
        FROM public.mandals m
        LEFT JOIN public.businesses b ON b.mandal_id = m.id
        GROUP BY m.id, m.slug, m.name, m.revenue_division, m.headquarters, m.latitude, m.longitude
      ) mc
    ), '[]'::jsonb),
    'category_counts', COALESCE((
      SELECT jsonb_agg(row_to_json(cc) ORDER BY cc.sort_order ASC)
      FROM (
        SELECT
          c.id,
          c.slug,
          c.name,
          c.category_group,
          c.icon,
          c.sort_order,
          COUNT(b.id)::INTEGER AS business_count
        FROM public.categories c
        LEFT JOIN public.businesses b ON b.category_id = c.id
        GROUP BY c.id, c.slug, c.name, c.category_group, c.icon, c.sort_order
      ) cc
    ), '[]'::jsonb)
  );
$$;

GRANT EXECUTE ON FUNCTION public.get_directory_stats() TO anon, authenticated;
