# WFCShare

Direktori kafe Work From Cafe (WFC) berbasis peta yang menampilkan spesifikasi teknis produktivitas dari konsensus komunitas, tanpa rating bintang.

## Tech Stack

- **Framework:** Next.js (App Router)
- **Bahasa:** TypeScript (strict mode)
- **Styling:** Tailwind CSS
- **Database & Auth:** Supabase (PostgreSQL dan Google OAuth)
- **Peta:** Leaflet dan react-leaflet (akan ditambahkan pada tahap pengembangan peta)
- **Kualitas kode:** ESLint dan Prettier

## Prasyarat

- Node.js 20 atau lebih baru
- npm

## Menjalankan Secara Lokal

1. Pasang dependensi:

   ```bash
   npm install
   ```

2. Salin berkas contoh environment variable:

   ```bash
   cp .env.example .env.local
   ```

   Isi `NEXT_PUBLIC_SUPABASE_URL` dan `NEXT_PUBLIC_SUPABASE_ANON_KEY` dari dashboard proyek Supabase milikmu.

3. Jalankan server pengembangan:

   ```bash
   npm run dev
   ```

   Buka `http://localhost:3000` di browser.

## Skrip Tersedia

- `npm run dev` — menjalankan server pengembangan
- `npm run build` — membangun aplikasi untuk produksi
- `npm run start` — menjalankan hasil build produksi
- `npm run lint` — memeriksa aturan ESLint
- `npm run typecheck` — memeriksa tipe TypeScript tanpa menghasilkan file output
- `npm run format` — memformat kode dengan Prettier
- `npm run format:check` — memeriksa format kode tanpa mengubah file

## Struktur Proyek

- `docs/PRD.md` — dokumen rencana produk dan tahapan pengerjaan
- `src/app/` — halaman dan layout Next.js App Router
- `src/lib/` — konfigurasi dan utilitas bersama (`src/lib/config.ts` menyimpan nama tampilan aplikasi)
