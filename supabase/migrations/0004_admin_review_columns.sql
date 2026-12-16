-- Menambahkan kolom alasan penolakan opsional untuk moderasi admin di tabel cafes.

ALTER TABLE public.cafes
  ADD COLUMN IF NOT EXISTS rejection_reason text;
