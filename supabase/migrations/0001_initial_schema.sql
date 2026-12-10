-- WFCShare: Skema database awal, view agregasi cafe_specs, dan Row Level Security (RLS)

-- 1. Tabel profiles (terhubung 1-to-1 dengan auth.users)
CREATE TABLE public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name text NOT NULL DEFAULT '',
  role text NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin')),
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 2. Tabel cafes
CREATE TABLE public.cafes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  address_short text NOT NULL,
  lat double precision NOT NULL CHECK (lat BETWEEN -90 AND 90),
  lng double precision NOT NULL CHECK (lng BETWEEN -180 AND 180),
  google_place_key text NOT NULL UNIQUE,
  maps_url text NOT NULL,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  submitted_by uuid NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  last_confirmed_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX cafes_status_idx ON public.cafes (status);

-- 3. Tabel reports (setiap kontribusi disimpan sebagai baris baru, tidak menimpa data lama)
-- wifi_level:   1 = Lambat, 2 = Cukup, 3 = Kencang
-- outlet_level: 1 = Terbatas, 2 = Banyak / Hampir tiap meja
-- noise_level:  1 = Tenang, 2 = Sedang, 3 = Ramai
-- price_level:  1 = Terjangkau, 2 = Menengah, 3 = Tinggi
CREATE TABLE public.reports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  cafe_id uuid NOT NULL REFERENCES public.cafes(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  wifi_level smallint NOT NULL CHECK (wifi_level BETWEEN 1 AND 3),
  outlet_level smallint NOT NULL CHECK (outlet_level BETWEEN 1 AND 2),
  noise_level smallint NOT NULL CHECK (noise_level BETWEEN 1 AND 3),
  price_level smallint NOT NULL CHECK (price_level BETWEEN 1 AND 3),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX reports_cafe_id_idx ON public.reports (cafe_id);
CREATE INDEX reports_user_id_idx ON public.reports (user_id);

-- 4. View agregasi cafe_specs
-- security_invoker = true memastikan view tetap mematuhi RLS milik pemanggil query.
-- Wi-Fi memakai median (percentile_cont 0.5 dibulatkan), sedangkan colokan, suasana, dan harga memakai modus.
CREATE OR REPLACE VIEW public.cafe_specs
WITH (security_invoker = true) AS
SELECT
  c.id,
  c.name,
  c.address_short,
  c.lat,
  c.lng,
  c.google_place_key,
  c.maps_url,
  c.status,
  c.submitted_by,
  c.last_confirmed_at,
  c.created_at,
  COUNT(r.id)::integer AS report_count,
  ROUND(percentile_cont(0.5) WITHIN GROUP (ORDER BY r.wifi_level))::smallint AS wifi_level,
  mode() WITHIN GROUP (ORDER BY r.outlet_level)::smallint AS outlet_level,
  mode() WITHIN GROUP (ORDER BY r.noise_level)::smallint AS noise_level,
  mode() WITHIN GROUP (ORDER BY r.price_level)::smallint AS price_level
FROM public.cafes c
LEFT JOIN public.reports r ON r.cafe_id = c.id
GROUP BY c.id;

GRANT SELECT ON public.cafe_specs TO anon, authenticated;

-- 5. Fungsi helper untuk mengecek role admin tanpa memicu rekursi RLS
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles
    WHERE id = auth.uid() AND role = 'admin'
  );
$$;

-- 6. Aktifkan Row Level Security (RLS) pada semua tabel
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cafes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reports ENABLE ROW LEVEL SECURITY;

-- Kebijakan RLS: profiles
CREATE POLICY "Users can view own profile or admins view all"
  ON public.profiles
  FOR SELECT
  USING (id = auth.uid() OR public.is_admin());

CREATE POLICY "Users can insert own profile with user role"
  ON public.profiles
  FOR INSERT
  WITH CHECK (id = auth.uid() AND role = 'user');

CREATE POLICY "Users can update own display_name without escalating role"
  ON public.profiles
  FOR UPDATE
  USING (id = auth.uid() OR public.is_admin())
  WITH CHECK (
    public.is_admin()
    OR (id = auth.uid() AND role = 'user')
  );

-- Kebijakan RLS: cafes
CREATE POLICY "Public can view approved cafes, submitter and admin view others"
  ON public.cafes
  FOR SELECT
  USING (
    status = 'approved'
    OR submitted_by = auth.uid()
    OR public.is_admin()
  );

CREATE POLICY "Authenticated users can submit pending cafes"
  ON public.cafes
  FOR INSERT
  WITH CHECK (
    auth.uid() IS NOT NULL
    AND submitted_by = auth.uid()
    AND status = 'pending'
  );

CREATE POLICY "Only admins can update cafes"
  ON public.cafes
  FOR UPDATE
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "Only admins can delete cafes"
  ON public.cafes
  FOR DELETE
  USING (public.is_admin());

-- Kebijakan RLS: reports
CREATE POLICY "Public can view reports for approved cafes"
  ON public.reports
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1
      FROM public.cafes c
      WHERE c.id = reports.cafe_id AND c.status = 'approved'
    )
    OR public.is_admin()
  );

CREATE POLICY "Authenticated users can insert reports as themselves"
  ON public.reports
  FOR INSERT
  WITH CHECK (
    auth.uid() IS NOT NULL
    AND user_id = auth.uid()
    AND EXISTS (
      SELECT 1
      FROM public.cafes c
      WHERE c.id = reports.cafe_id
        AND (c.status = 'approved' OR (c.status = 'pending' AND c.submitted_by = auth.uid()))
    )
  );
