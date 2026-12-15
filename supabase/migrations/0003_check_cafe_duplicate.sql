-- Fungsi aman untuk mengecek apakah google_place_key sudah terdaftar (termasuk yang masih pending/rejected)
-- tanpa membocorkan detail pengajuan milik user lain.

CREATE OR REPLACE FUNCTION public.check_cafe_duplicate(p_place_key text)
RETURNS TABLE (
  is_duplicate boolean,
  existing_status text,
  existing_name text
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT
    true AS is_duplicate,
    c.status AS existing_status,
    CASE WHEN c.status = 'approved' THEN c.name ELSE NULL END AS existing_name
  FROM public.cafes c
  WHERE c.google_place_key = p_place_key
  LIMIT 1;
$$;

REVOKE ALL ON FUNCTION public.check_cafe_duplicate(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.check_cafe_duplicate(text) TO authenticated;
