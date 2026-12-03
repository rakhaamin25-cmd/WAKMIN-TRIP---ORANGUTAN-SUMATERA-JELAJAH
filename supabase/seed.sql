-- WAKMIN TRIP – Seed Data
-- Run after applying migrations 001 through 004

INSERT INTO public.site_settings (
  id,
  brand_name,
  full_brand_name,
  tagline_id,
  tagline_en,
  contact_email,
  whatsapp_number,
  instagram_url,
  youtube_url,
  address_id,
  address_en,
  bank_name,
  bank_account_number,
  bank_account_holder,
  bank_branch,
  default_locale,
  seo_title_id,
  seo_title_en,
  seo_description_id,
  seo_description_en
) VALUES (
  '00000000-0000-0000-0000-000000000001',
  'WAKMIN TRIP',
  'WAKMIN TRIP – ORANGUTAN SUMATERA JELAJAH',
  'Into the Wild, Beyond the Ordinary.',
  'Into the Wild, Beyond the Ordinary.',
  'hello@wakmintrip.com',
  '+6281200000000',
  'https://instagram.com/wakmintrip',
  'https://youtube.com/@wakmintrip',
  'Medan & Bukit Lawang, Sumatera Utara, Indonesia',
  'Medan & Bukit Lawang, North Sumatra, Indonesia',
  'Bank Mandiri',
  '1050000000000',
  'WAKMIN TRIP INDONESIA',
  'Medan Imam Bonjol',
  'en',
  'WAKMIN TRIP – Orangutan Sumatera Jelajah | Eko-Wisata Sumatera',
  'WAKMIN TRIP – Orangutan Sumatera Jelajah | Sumatra Eco-Travel',
  'Jelajahi hutan hujan Sumatera bersama WAKMIN TRIP. Pengalaman pengamatan orangutan Sumatera yang bertanggung jawab.',
  'Explore Sumatran rainforests with WAKMIN TRIP. Responsible Sumatran orangutan wildlife experiences.'
) ON CONFLICT (id) DO NOTHING;

-- Destinations
INSERT INTO public.destinations (
  id, slug, name_id, name_en, region, tagline_id, tagline_en, description_id, description_en,
  activities_id, activities_en, travel_info_id, travel_info_en, cover_image_url, gallery_urls,
  latitude, longitude, is_featured, is_published
) VALUES
(
  '11111111-1111-1111-1111-111111111101',
  'bukit-lawang',
  'Bukit Lawang',
  'Bukit Lawang',
  'Langkat, North Sumatra',
  'Desa tepi sungai yang menjadi gerbang klasik menuju hutan hujan Sumatera.',
  'A riverside village known as a classic gateway to Sumatra’s lowland rainforest.',
  'Terletak di tepi Sungai Bohorok yang jernih, Bukit Lawang menawarkan perpaduan suasana pedesaan yang tenang dan akses menuju jalur hutan hujan tropis dataran rendah.',
  'Set beside the clear waters of the Bohorok River, Bukit Lawang blends tranquil village life with trailheads into lowland tropical rainforest.',
  ARRAY['Trekking hutan hujan berpemandu', 'Pengamatan etis orangutan Sumatera', 'Susur Sungai Bohorok tradisional', 'Kunjungan pasar desa'],
  ARRAY['Guided lowland rainforest trekking', 'Ethical Sumatran orangutan observation', 'Traditional Bohorok river tubing', 'Village market walks'],
  'Sekitar 3–4 jam perjalanan darat dari Medan / Bandara KNO.',
  'Approximately 3–4 hours by road from Medan or Kualanamu Airport (KNO).',
  '/images/dest-bukit-lawang.svg',
  ARRAY['/images/dest-bukit-lawang.svg', '/images/orangutan-canopy.svg'],
  3.553600, 98.144900, TRUE, TRUE
),
(
  '11111111-1111-1111-1111-111111111102',
  'tangkahan',
  'Tangkahan',
  'Tangkahan',
  'Langkat, North Sumatra',
  'Suaka sungai yang tenang di pertemuan aliran air jernih dan rimba lebat.',
  'A serene rainforest river valley where clear streams meet dense tropical forest.',
  'Dikenal sebagai surga tersembunyi di Sumatera Utara, Tangkahan menghadirkan lanskap sungai bening, mata air panas alami, dan jalur hutan yang sepi dari keramaian.',
  'Known as a quiet hidden valley in North Sumatra, Tangkahan features crystal-clear river bends, natural riverside thermal springs, and uncrowded forest trails.',
  ARRAY['Eksplorasi jalur sungai dan air terjun', 'Relaksasi sumber air panas tepi sungai', 'Pengamatan burung dan flora hutan tropis'],
  ARRAY['River valley & waterfall trail exploration', 'Natural riverside hot spring relaxation', 'Forest birding & botanical walks'],
  'Dapat dicapai sekitar 3,5–4,5 jam dari Medan.',
  'Accessible in roughly 3.5–4.5 hours from Medan via rural roads.',
  '/images/dest-tangkahan.svg',
  ARRAY['/images/dest-tangkahan.svg', '/images/eco-trekking.svg'],
  3.685900, 98.074900, TRUE, TRUE
),
(
  '11111111-1111-1111-1111-111111111103',
  'gunung-leuser',
  'Gunung Leuser',
  'Gunung Leuser',
  'Aceh & North Sumatra Ecosystem',
  'Bentang alam hutan hujan tua dengan kekayaan keanekaragaman hayati luar biasa.',
  'Ancient rainforest highlands sheltering remarkable biodiversity across Sumatra.',
  'Kawasan ekosistem Gunung Leuser membentang dari dataran rendah hingga pegunungan berkabut, menjadikannya salah satu bentang alam hutan hujan terpenting di Asia Tenggara.',
  'Stretching from lowland valleys to misted highland ridges, the Gunung Leuser landscape is one of Southeast Asia’s richest rainforest ecosystems.',
  ARRAY['Ekspedisi berkemah rimba multi-hari', 'Interpretasi ekologi hutan', 'Fotografi alam lanskap berkabut'],
  ARRAY['Multi-day rainforest camping expeditions', 'Lowland & montane forest ecology walks', 'Misted canopy landscape photography'],
  'Memerlukan kebugaran baik dan mematuhi seluruh ketentuan izin kawasan yang berlaku.',
  'Requires good walking fitness and strict compliance with applicable park permit requirements.',
  '/images/dest-gunung-leuser.svg',
  ARRAY['/images/dest-gunung-leuser.svg', '/images/conservation-rainforest.svg'],
  3.743600, 97.484700, TRUE, TRUE
)
ON CONFLICT (id) DO NOTHING;

-- Packages
INSERT INTO public.packages (
  id, slug, destination_id, title_id, title_en, subtitle_id, subtitle_en,
  overview_id, overview_en, duration_days, duration_nights, difficulty,
  price_idr, price_usd, max_participants, meeting_point_id, meeting_point_en,
  included_id, included_en, excluded_id, excluded_en,
  preparation_id, preparation_en, guidelines_id, guidelines_en,
  cover_image_url, is_featured, is_published
) VALUES
(
  '22222222-2222-2222-2222-222222222201',
  'bukit-lawang-orangutan-sanctuary-trek-2d1n',
  '11111111-1111-1111-1111-111111111101',
  'Jelajah Kanopi Orangutan Bukit Lawang (2H1M)',
  'Bukit Lawang Orangutan Canopy Trek (2D1N)',
  'Trekking hutan hujan berpemandu & bermalam di tepi sungai dengan etika pengamatan ketat.',
  'Guided lowland rainforest trek & riverside overnight camp with strict ethical wildlife distance.',
  'Selama dua hari dan satu malam, pemandu lokal kami mengajak Anda menelusuri punggung bukit hijau dan mengamati satwa liar dari jarak aman.',
  'Over two days and one night, local guides lead you across green ridges to observe wild Sumatran orangutans from an ethical distance.',
  2, 1, 'moderate', 2650000, 175, 6,
  'Bukit Lawang Village Bridge',
  'Bukit Lawang Village Bridge',
  ARRAY['Pemandu hutan lokal', '1 malam kemah tepi sungai', 'Makan selama trekking', 'Retribusi jalur wisata'],
  ARRAY['Licensed local forest guide', '1 night riverside camp stay', 'Trail & camp meals', 'Applicable trail fees'],
  ARRAY['Transportasi Medan', 'Asuransi perjalanan', 'Pengeluaran pribadi'],
  ARRAY['Medan transfers', 'Personal travel insurance', 'Personal expenses'],
  ARRAY['Sepatu trekking anti-selip', 'Jas hujan tipis', 'Botol minum isi ulang'],
  ARRAY['Non-slip trekking shoes', 'Packable rain jacket', 'Reusable water bottle'],
  ARRAY['Jaga jarak minimal 10 meter dari satwa', 'Dilarang memberi makan satwa liar', 'Bawa keluar seluruh sampah'],
  ARRAY['Keep minimum 10m distance from wildlife', 'Never feed wild animals', 'Pack out all non-organic waste'],
  '/images/orangutan-canopy.svg', TRUE, TRUE
),
(
  '22222222-2222-2222-2222-222222222202',
  'tangkahan-hidden-valley-retreat-3d2n',
  '11111111-1111-1111-1111-111111111102',
  'Retret Lembah Sunyi Tangkahan (3H2M)',
  'Tangkahan Hidden Valley Retreat (3D2N)',
  'Perjalanan ramah keluarga menikmati lembah sungai jernih, hutan pakis, dan mata air panas alami.',
  'A gentle eco-retreat along crystal-clear streams, fern trails, and natural riverside hot springs.',
  'Ideal bagi pencinta alam yang menginginkan eksplorasi ringan namun mendalam di lembah Tangkahan.',
  'Ideal for nature lovers seeking gentle yet immersive exploration in Tangkahan valley.',
  3, 2, 'easy', 3450000, 225, 8,
  'Gerbang Jembatan Gantung Tangkahan',
  'Tangkahan Suspension Bridge Trailhead',
  ARRAY['2 malam pondok eko-wisata', 'Pemandu alam lokal', 'Sarapan & 2x makan siang'],
  ARRAY['2 nights riverside eco-lodge', 'Local nature guide', 'Daily breakfast & 2 picnic lunches'],
  ARRAY['Transportasi antar kota', 'Makan malam di luar jadwal'],
  ARRAY['Inter-city transfers', 'Unlisted dinners'],
  ARRAY['Sandal gunung tahan air', 'Topi matahari', 'Lampu senter kecil'],
  ARRAY['Water-friendly sandals', 'Sun hat', 'Small headlamp'],
  ARRAY['Gunakan produk ramah lingkungan di sungai', 'Hormati ketenangan desa'],
  ARRAY['Use biodegradable products near streams', 'Respect village quiet hours'],
  '/images/dest-tangkahan.svg', TRUE, TRUE
),
(
  '22222222-2222-2222-2222-222222222203',
  'gunung-leuser-deep-rainforest-expedition-4d3n',
  '11111111-1111-1111-1111-111111111103',
  'Ekspedisi Rimba Dalam Gunung Leuser (4H3M)',
  'Gunung Leuser Deep Rainforest Expedition (4D3N)',
  'Trekking mendalam bagi penjelajah berpengalaman melintasi punggung bukit berkabut dan lembah purba.',
  'An immersive wilderness trek for seasoned walkers across misted ridges and primary canopy valleys.',
  'Ekspedisi empat hari tiga malam untuk menyingkap keheningan ekosistem Gunung Leuser.',
  'A four-day, three-night wilderness journey into quieter sectors of the Gunung Leuser landscape.',
  4, 3, 'challenging', 5200000, 340, 4,
  'Basecamp Bukit Lawang / Gerbang Leuser',
  'Bukit Lawang / Leuser Trailhead Basecamp',
  ARRAY['Pemandu senior & juru masak kemah', '3 malam kemah rimba', 'Seluruh makan selama ekspedisi'],
  ARRAY['Senior guide & camp cook', '3 nights wilderness camp', 'All expedition meals'],
  ARRAY['Porter pribadi', 'Asuransi evakuasi', 'Transportasi bandara'],
  ARRAY['Personal porter', 'Evacuation insurance', 'Airport transfers'],
  ARRAY['Kebugaran fisik baik', 'Pelindung lintah', 'Tas kedap air'],
  ARRAY['Strong walking stamina', 'Leech socks', 'Dry bags'],
  ARRAY['Patuhi jarak aman satwa', 'Jaga ketenangan jalur'],
  ARRAY['Maintain wildlife buffer distance', 'Keep trail noise low'],
  '/images/dest-gunung-leuser.svg', TRUE, TRUE
)
ON CONFLICT (id) DO NOTHING;

-- Itineraries
INSERT INTO public.itineraries (package_id, day_number, title_id, title_en, description_id, description_en, meals, accommodation_id, accommodation_en)
VALUES
  ('22222222-2222-2222-2222-222222222201', 1, 'Memasuki Kanopi Bukit Lawang', 'Entering Bukit Lawang Canopy', 'Pengarahan etika satwa dan pendakian menyusuri punggungan hijau menuju kemah tepi sungai.', 'Morning wildlife ethics briefing and ridge hike to riverside camp.', 'Lunch, Dinner', 'Kemah Tepi Sungai', 'Riverside Jungle Camp'),
  ('22222222-2222-2222-2222-222222222201', 2, 'Pagi di Rimba & Susur Sungai', 'Dawn Forest Walk & River Float', 'Sarapan hangat tepi sungai dan perjalanan pulang menuju desa.', 'Warm camp breakfast and forest return to the village.', 'Breakfast, Lunch', 'Selesai di Bukit Lawang', 'Concludes in Bukit Lawang'),
  ('22222222-2222-2222-2222-222222222202', 1, 'Kedatangan di Lembah Tangkahan', 'Arrival in Tangkahan Valley', 'Check-in pondok tepi sungai dan jalan sore.', 'Eco-lodge check-in and gentle stream walk.', 'Lunch', 'Pondok Eko Tepi Sungai', 'Riverside Eco-Lodge'),
  ('22222222-2222-2222-2222-222222222202', 2, 'Hutan Pakis & Air Panas Alami', 'Fern Forest & Hot Springs', 'Jalan pagi menyusuri hutan pakis dan berendam di sumber air panas alami.', 'Botanical walk and natural riverside thermal springs.', 'Breakfast, Lunch', 'Pondok Eko Tepi Sungai', 'Riverside Eco-Lodge'),
  ('22222222-2222-2222-2222-222222222202', 3, 'Pagi Berkabus & Kepulangan', 'Misty Morning & Departure', 'Kopi pagi tepi sungai sebelum kepulangan.', 'Morning Sumatran coffee before departure.', 'Breakfast', 'Selesai', 'Concludes'),
  ('22222222-2222-2222-2222-222222222203', 1, 'Pendakian Awal & Kemah Hulu', 'Initial Ridge & Upper Camp', 'Memasuki hutan primer menuju kemah anak sungai.', 'Ascent into primary forest camp.', 'Lunch, Dinner', 'Kemah Rimba Hulu', 'Upper Tributary Camp'),
  ('22222222-2222-2222-2222-222222222203', 2, 'Punggungan Kanopi & Primata', 'High Canopy Ridge', 'Pengamatan suara siamang dan orangutan di pohon pakan.', 'Listening for gibbons and observing wild orangutans.', 'Breakfast, Lunch, Dinner', 'Kemah Lembah Dalam', 'Deep Valley Camp'),
  ('22222222-2222-2222-2222-222222222203', 3, 'Koridor Sungai Purba', 'Ancient River Corridor', 'Mengamati flora hutan hujan dan pohon raksasa.', 'Rainforest botany and strangler fig corridors.', 'Breakfast, Lunch, Dinner', 'Kemah Tepi Sungai Bawah', 'Lower Riverbank Camp'),
  ('22222222-2222-2222-2222-222222222203', 4, 'Kembali ke Gerbang Desa', 'Return to Trailhead', 'Perjalanan keluar menuju basecamp dan penutupan.', 'Final forest walk back to trailhead.', 'Breakfast, Lunch', 'Selesai', 'Concludes')
ON CONFLICT (package_id, day_number) DO NOTHING;

-- Departures
INSERT INTO public.package_departures (id, package_id, departure_date, total_capacity, reserved_seats, booked_seats, status)
VALUES
  ('33333333-3333-3333-3333-333333333301', '22222222-2222-2222-2222-222222222201', '2027-01-15', 6, 0, 0, 'open'),
  ('33333333-3333-3333-3333-333333333302', '22222222-2222-2222-2222-222222222201', '2027-02-05', 6, 0, 0, 'open'),
  ('33333333-3333-3333-3333-333333333303', '22222222-2222-2222-2222-222222222202', '2027-01-22', 8, 0, 0, 'open'),
  ('33333333-3333-3333-3333-333333333304', '22222222-2222-2222-2222-222222222203', '2027-02-18', 4, 0, 0, 'open')
ON CONFLICT (id) DO NOTHING;

-- Gallery
INSERT INTO public.gallery (id, title_id, title_en, caption_id, caption_en, alt_id, alt_en, category, image_url, is_featured, is_published, sort_order)
VALUES
  ('44444444-4444-4444-4444-444444444401', 'Orangutan di Kanopi Pagi', 'Orangutan in the Morning Canopy', 'Orangutan Sumatera beristirahat di dahan tinggi.', 'Sumatran orangutan resting calmly in the morning canopy.', 'Orangutan Sumatera di kanopi', 'Sumatran orangutan in canopy', 'Wildlife', '/images/orangutan-canopy.svg', TRUE, TRUE, 1),
  ('44444444-4444-4444-4444-444444444402', 'Aliran Sungai Bohorok', 'Bohorok River Bend', 'Jembatan gantung di Bukit Lawang.', 'Suspension bridge in Bukit Lawang.', 'Sungai Bohorok Bukit Lawang', 'Bohorok River Bukit Lawang', 'Destinations', '/images/dest-bukit-lawang.svg', TRUE, TRUE, 2),
  ('44444444-4444-4444-4444-444444444403', 'Jejak Eko-Trekking', 'Small-Group Eco-Trekking', 'Berjalan tenang bersama pemandu lokal.', 'Walking quietly with a local guide.', 'Eko-trekking Sumatera', 'Sumatra eco-trekking', 'Expeditions', '/images/eco-trekking.svg', TRUE, TRUE, 3),
  ('44444444-4444-4444-4444-444444444404', 'Kabut Pegunungan Leuser', 'Misted Ridges of Leuser', 'Kanopi berkabut di pagi hari.', 'Morning mist over rainforest canopy.', 'Gunung Leuser berkabut', 'Misted Gunung Leuser', 'Destinations', '/images/dest-gunung-leuser.svg', TRUE, TRUE, 4)
ON CONFLICT (id) DO NOTHING;

-- Journal Categories & Posts
INSERT INTO public.journal_categories (id, slug, name_id, name_en)
VALUES
  ('55555555-5555-5555-5555-555555555501', 'wildlife-ecology', 'Ekologi Satwa', 'Wildlife Ecology'),
  ('55555555-5555-5555-5555-555555555502', 'responsible-travel', 'Wisata Bertanggung Jawab', 'Responsible Travel'),
  ('55555555-5555-5555-5555-555555555503', 'field-preparation', 'Persiapan Lapangan', 'Field Preparation')
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.journal_posts (id, slug, category_id, author_name, author_role, cover_image_url, reading_time_minutes, is_featured, is_published, published_at)
VALUES
  ('66666666-6666-6666-6666-666666666601', 'why-ethical-distance-matters-when-observing-sumatran-orangutans', '55555555-5555-5555-5555-555555555502', 'Rizal Harahap', 'Lead Field Guide', '/images/orangutan-canopy.svg', 5, TRUE, TRUE, '2026-02-10T08:00:00Z'),
  ('66666666-6666-6666-6666-666666666602', 'understanding-sumatran-rainforest-canopy-layers', '55555555-5555-5555-5555-555555555501', 'Sari Nasution', 'Conservation Educator', '/images/journal-habitat.svg', 6, TRUE, TRUE, '2026-02-22T08:00:00Z')
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.journal_translations (post_id, locale, title, excerpt, content, seo_title, seo_description)
VALUES
  (
    '66666666-6666-6666-6666-666666666601', 'en',
    'Why Ethical Distance Matters When Observing Sumatran Orangutans',
    'Keeping at least 10 meters away protects wild primates from human illness and stress.',
    'Maintaining a calm, respectful buffer of at least 10 meters allows wild orangutans to continue foraging naturally without stress or dependency.',
    'Ethical Orangutan Observation Guidelines | WAKMIN TRIP',
    'Learn why maintaining safe distance protects Sumatran orangutans.'
  ),
  (
    '66666666-6666-6666-6666-666666666601', 'id',
    'Mengapa Jarak Aman Penting Saat Mengamati Orangutan Sumatera',
    'Menjaga jarak minimal 10 meter melindungi primata liar dari penularan penyakit dan stres.',
    'Menjaga jarak aman minimal 10 meter membiarkan orangutan tetap mencari makan secara alami tanpa ketergantungan.',
    'Etika Mengamati Orangutan Sumatera | WAKMIN TRIP',
    'Pahami pentingnya menjaga jarak aman demi kesehatan orangutan Sumatera.'
  ),
  (
    '66666666-6666-6666-6666-666666666602', 'en',
    'Understanding the Canopy Layers of Sumatra’s Rainforest',
    'Each vertical tier from forest floor to emergent crown supports specialized tropical life.',
    'Protecting intact forest corridors means preserving the continuous connectivity of the rainforest canopy.',
    'Sumatran Rainforest Canopy Ecology | WAKMIN TRIP',
    'Explore the vertical layers of Sumatra’s rainforest.'
  ),
  (
    '66666666-6666-6666-6666-666666666602', 'id',
    'Mengenal Lapisan Kanopi Hutan Hujan Sumatera',
    'Setiap lapisan vertikal hutan hujan menopang kehidupan tropis yang saling terhubung.',
    'Menjaga keutuhan koridor hutan berarti menjaga kesinambungan tajuk pohon agar satwa tetap berpindah aman.',
    'Ekologi Kanopi Hutan Hujan Sumatera | WAKMIN TRIP',
    'Pelajari peran lapisan vertikal hutan hujan Sumatera.'
  )
ON CONFLICT (post_id, locale) DO NOTHING;

-- Conservation Programs
INSERT INTO public.conservation_programs (id, slug, title_id, title_en, summary_id, summary_en, content_id, content_en, category, cover_image_url, is_published, sort_order)
VALUES
  (
    '77777777-7777-7777-7777-777777777701',
    'sumatran-orangutan-ecology',
    'Mengenal Orangutan Sumatera (Pongo abelii)',
    'Understanding the Sumatran Orangutan (Pongo abelii)',
    'Primata arboreal cerdas yang berperan sebagai penyebar biji alami di hutan hujan Sumatera.',
    'An intelligent arboreal great ape playing a vital role as a rainforest seed disperser.',
    'Orangutan Sumatera menghabiskan hampir seluruh hidupnya di kanopi pohon dan membantu regenerasi hutan secara alami.',
    'Sumatran orangutans spend nearly their entire lives in the canopy, dispersing seeds across the forest.',
    'Species Education',
    '/images/orangutan-canopy.svg',
    TRUE, 1
  ),
  (
    '77777777-7777-7777-7777-777777777702',
    'habitat-connectivity-and-challenges',
    'Habitat Hutan Hujan & Tantangan Pelestarian',
    'Rainforest Habitat & Conservation Challenges',
    'Fragmentasi tutupan hutan menjadi tantangan utama bagi pergerakan satwa liar.',
    'Habitat fragmentation remains a critical challenge for canopy wildlife movement.',
    'Wisata yang tertib membantu membangun kesadaran jangka panjang bagi masyarakat dan pengunjung.',
    'Thoughtful, law-abiding tourism helps sustain awareness among visitors and local communities.',
    'Habitat & Pressures',
    '/images/conservation-rainforest.svg',
    TRUE, 2
  ),
  (
    '77777777-7777-7777-7777-777777777703',
    'zero-waste-responsible-visitor-initiative',
    'Inisiatif Jalur Bersih & Wisata Bertanggung Jawab',
    'Clean-Trail & Responsible Visitor Initiative',
    'Komitmen operasional untuk membawa keluar seluruh sampah dan menjaga jarak aman satwa.',
    'Operational commitment to pack-out waste discipline and strict wildlife distancing.',
    'Setiap perjalanan menerapkan pembatasan kelompok kecil, botol isi ulang, dan pengarahan etika satwa.',
    'Every departure enforces small group caps, reusable bottles, and mandatory wildlife briefings.',
    'Field Stewardship',
    '/images/eco-trekking.svg',
    TRUE, 3
  )
ON CONFLICT (id) DO NOTHING;
