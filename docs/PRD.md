# PRD dan Rencana Pengerjaan: Direktori Kafe WFC

Nama kerja: **WFCShare** (bisa diganti). Dokumen ini ditulis untuk dua pembaca: AI agent yang mengerjakan kodenya, dan kamu yang belajar sambil memantau. Setiap langkah punya bagian "Kenapa begini" supaya kamu paham alasannya, bukan sekadar menjalankan.

## 1. Cara memakai dokumen ini

- Berikan seluruh dokumen ke AI agent, lalu minta ia mengerjakan **satu langkah saja** per sesi.
- Setelah satu langkah selesai, jalankan aplikasinya, cek bagian "Cek selesai", baru lanjut.
- Minta agent menjelaskan setiap file yang dibuat dengan bahasa sederhana. Kalau belum paham, tanya sebelum lanjut.
- Jangan biarkan agent menambah fitur di luar langkah yang sedang dikerjakan.

Prompt pembuka yang bisa kamu salin ada di bagian terakhir.

## 2. Ringkasan produk

**Masalah.** Google Maps memakai rating bintang yang subjektif dan sering didominasi komentar soal rasa makanan. Orang yang ingin Work From Cafe (WFC) sering zonk: Wi-Fi tidak cukup untuk meeting, colokan terbatas, atau suasana terlalu bising.

**Solusi.** Website direktori berbasis peta yang menampilkan spesifikasi teknis produktivitas, tanpa rating bintang. Datanya berasal dari konsensus komunitas, dan pencarian bisa dilakukan tanpa login.

**Alur inti.** Cari kafe, lihat spesifikasinya, percaya datanya, lalu ikut memperbarui datanya.

## 3. Tujuan dan metrik keberhasilan

- **Utilitas langsung:** pengguna menemukan kafe yang sesuai dalam waktu kurang dari 30 detik tanpa akun.
- **Data awal:** minimal 25 kafe nyata di Yogyakarta saat diluncurkan.
- **Partisipasi:** form kontribusi bisa diisi kurang dari 30 detik.
- **Integritas data:** tidak ada kafe duplikat, dan input iseng tidak merusak data utama.
- **Bukti pemakaian nyata (untuk portofolio):** catat jumlah kafe, jumlah kontributor, dan feedback pengguna, lalu tulis di README dengan angka yang jujur.

## 4. Ruang lingkup

**Masuk MVP**

- Peta interaktif, tampilan daftar, filter (Wi-Fi, colokan, suasana, harga)
- Halaman detail kafe berisi spec-sheet dan tombol "Buka di Google Maps"
- Login Google, form tambah kafe lewat link Google Maps, cek duplikat
- Dashboard admin untuk approve atau reject kafe baru
- Form update spek, agregasi modus dan median, tombol "Masih akurat", timestamp kesegaran

**Ditunda (setelah semua di atas jalan)**

- Rate limit, label "Butuh Update" (data decay), tips pengunjung 100 karakter, Open Graph untuk sharing
- Pencarian radius GPS, upload foto, leaderboard, bot Telegram, geofencing, generator kartu IG

**Dilarang di MVP:** rating bintang, kolom ulasan bebas, scraping Google Maps.

## 5. Tech stack

| Lapisan | Pilihan | Alasan singkat |
| --- | --- | --- |
| Framework | Next.js (App Router) | Frontend dan backend dalam satu proyek; disebut di lowongan |
| Bahasa | TypeScript | Disebut di lowongan; mengurangi bug lewat tipe data |
| Database | Supabase (PostgreSQL) | Database, auth, dan keamanan data dalam satu layanan |
| Login | Google OAuth lewat Supabase Auth | Tanpa membuat sistem password sendiri |
| Peta | Leaflet dan react-leaflet, tile OpenStreetMap | Gratis, ringan, kamu sudah pernah memakai Leaflet |
| Styling | Tailwind CSS | Sudah kamu kuasai |
| Deploy | Vercel untuk demo, Dockerfile di repo | Demo online cepat, Docker memenuhi syarat lowongan |

Keycloak, Deno, Flutter, Kotlin, dan Python sengaja tidak dipakai di proyek ini.

## 6. Arah desain

Tujuannya terlihat modern dan elegan, tenang, dan tidak tampak seperti hasil generator AI. Ciri yang harus dihindari ada di daftar bawah.

**Prinsip**

- Ruang kosong lega, tipografi yang kuat, sedikit elemen dekoratif.
- Fungsi dulu: peta dan filter adalah bintangnya, bukan hiasan.
- Konsisten: satu gaya sudut, satu gaya bayangan, satu skala jarak.

**Warna.** Netral hangat dengan satu warna aksen. Contoh arah: latar putih tulang (`#FAF8F5`), teks arang (`#1C1B19`), garis halus (`#E7E3DC`), aksen hijau zaitun tua (`#3F5B45`) untuk tombol utama dan pin terpilih. Sediakan mode gelap dengan pasangan warna yang sepadan, dan definisikan semuanya sebagai CSS variable di satu tempat.

**Tipografi.** Satu keluarga huruf sans yang bersih untuk isi (misalnya Inter atau Geist) dan satu huruf serif untuk judul besar (misalnya Fraunces atau Newsreader). Hierarki jelas: judul besar, subjudul, isi, label kecil huruf kapital dengan jarak antarhuruf.

**Bentuk dan gerak.** Sudut membulat sedang (8 sampai 12 px), bayangan sangat tipis atau tanpa bayangan dengan garis tepi 1 px, transisi 150 sampai 200 ms yang halus.

**Ikon.** Pakai satu set ikon garis, yaitu Lucide, dengan ketebalan seragam.

**Daftar hal yang dihindari**

- Emoji di antarmuka, tombol, judul, atau teks.
- Gradien ungu atau biru, efek glow, glassmorphism berlebihan.
- Kartu yang semuanya identik dengan ikon di lingkaran berwarna.
- Teks pemasaran generik seperti "Temukan pengalaman terbaik" atau "Revolusi cara kamu bekerja".
- Animasi yang tidak berguna dan dekorasi tanpa fungsi.

**Penulisan teks antarmuka.** Bahasa Indonesia yang ringkas dan natural, langsung ke hal yang berguna. Contoh: "Wi-Fi kencang, colokan hampir tiap meja", bukan "Nikmati koneksi internet yang luar biasa".

**Mobile-first.** Dirancang untuk satu tangan. Di ponsel, peta memenuhi layar dan filter berada di baris yang bisa digeser di atas; detail kafe muncul sebagai drawer dari bawah. Di desktop, daftar di kiri dan peta di kanan.

## 7. Model data

Agent boleh menyempurnakan detail kolom, tetapi hubungan antartabel harus tetap seperti ini.

**profiles**: `id` (sama dengan id Supabase Auth), `display_name`, `role` (`user` atau `admin`), `created_at`.

**cafes**: `id`, `name`, `address_short`, `lat`, `lng`, `google_place_key` (ID unik dari link Maps, **unik**, dipakai untuk mencegah duplikat), `maps_url`, `status` (`pending`, `approved`, `rejected`), `submitted_by` (relasi ke profiles), `last_confirmed_at`, `created_at`.

**reports**: `id`, `cafe_id`, `user_id`, `wifi_level` (1 sampai 3), `outlet_level` (1 sampai 2), `noise_level` (1 sampai 3), `price_level` (1 sampai 3), `created_at`. Setiap laporan adalah satu baris, bukan menimpa data lama, supaya bisa dihitung ulang.

**cafe\_specs (view atau fungsi)**: hasil agregasi per kafe, yaitu jumlah laporan, nilai Wi-Fi memakai **median**, dan nilai colokan, suasana, harga memakai **modus**.

Aturan akses (Row Level Security): publik hanya boleh membaca kafe berstatus `approved`; user login boleh menambah kafe (otomatis `pending`) dan menambah laporan atas nama dirinya; hanya `admin` yang boleh mengubah status kafe.

## 8. Aturan kerja untuk AI agent

1. Kerjakan satu langkah per sesi, jangan melompat.
2. Sebelum menulis kode, jelaskan rencana langkah itu dalam beberapa kalimat.
3. Setelah selesai, jelaskan setiap file baru: fungsinya, dan kenapa dibuat begitu.
4. Gunakan TypeScript ketat. Hindari tipe `any`.
5. Satu fitur satu branch Git (`feat/nama-fitur`), commit kecil dengan format `feat:`, `fix:`, `chore:`, `docs:`. Buat deskripsi PR yang jelas.
6. Jangan menambah fitur di luar langkah yang sedang dikerjakan.
7. Rahasia (kunci Supabase dan sejenisnya) hanya di `.env.local`, tidak pernah di-commit. Sediakan `.env.example`.
8. Ikuti bagian "Arah desain" di dokumen ini, termasuk larangan emoji.
9. Jika ada keputusan yang ambigu, tanya dulu, jangan menebak.

## 9. Rencana langkah demi langkah

### Tahap A: Pencari bisa memakai (tanpa login)

**Langkah 0. Persiapan proyek**

- Tugas: buat repo Git, proyek Next.js dengan TypeScript dan Tailwind, tambahkan ESLint dan Prettier, buat proyek Supabase, siapkan `.env.example`, tulis README awal.
- Kenapa begini: fondasi yang rapi sejak awal membuat riwayat Git dan struktur folder terlihat profesional.
- Cek selesai: `npm run dev` menampilkan halaman awal, dan repo sudah punya commit pertama di branch `main`.

**Langkah 1. Skema database dan data awal**

- Tugas: buat tabel `profiles`, `cafes`, `reports`, view agregasi, dan aturan RLS dasar. Buat skrip seed berisi minimal 25 kafe nyata di Yogyakarta beserta beberapa laporan per kafe.
- Kenapa begini: semua fitur bersandar pada data, dan RLS memastikan keamanan ditegakkan di database, bukan hanya di tampilan.
- Cek selesai: query di Supabase mengembalikan kafe berstatus approved lengkap dengan spesifikasi agregat.

**Langkah 2. Peta dan daftar kafe**

- Tugas: halaman utama dengan peta Leaflet dan daftar kafe, bisa beralih tampilan di ponsel, dengan pin dari database. Terapkan sistem desain (warna, huruf, spasi) pada langkah ini.
- Kenapa begini: ini wajah produk. Menetapkan gaya visual di awal mencegah tampilan tambal sulam.
- Cek selesai: pin muncul sesuai data, tampilan rapi di lebar 375 px dan desktop.

**Langkah 3. Filter cepat**

- Tugas: filter Wi-Fi, colokan, suasana, dan harga. Status filter disimpan di URL (query string) agar bisa dibagikan.
- Kenapa begini: menyimpan filter di URL membuat hasil pencarian bisa dikirim ke teman dan tetap ada saat halaman dimuat ulang.
- Cek selesai: memilih filter mengubah pin dan daftar sekaligus, dan membuka URL yang sama menampilkan hasil yang sama.

**Langkah 4. Detail kafe dan spec-sheet**

- Tugas: drawer atau halaman detail berisi nama, alamat, ringkasan spesifikasi, teks transparansi "Berdasarkan X laporan, terakhir dikonfirmasi Y hari lalu", dan tombol "Buka di Google Maps". Buat URL per kafe (`/cafe/[id]`).
- Kenapa begini: transparansi sumber data adalah pembeda utama produk ini dari rating bintang.
- Cek selesai: klik pin membuka detail, dan URL detail bisa dibuka langsung.

**Langkah 5. Deploy pertama**

- Tugas: deploy ke Vercel, hubungkan environment variable, uji di ponsel sungguhan.
- Kenapa begini: ini titik aman. Setelah langkah ini kamu sudah punya produk yang bisa dilampirkan ke lamaran, apa pun yang terjadi pada langkah berikutnya.
- Cek selesai: link publik bisa dibuka dari ponsel dan memuat dalam waktu kurang dari 2 detik.

### Tahap B: Data bisa tumbuh

**Langkah 6. Login Google**

- Tugas: Supabase Auth dengan Google OAuth, tombol masuk dan keluar, pembuatan baris `profiles` otomatis saat pertama login.
- Kenapa begini: login hanya dibutuhkan untuk berkontribusi, bukan untuk mencari, sehingga pencarian tetap tanpa hambatan.
- Cek selesai: login dan logout berjalan, profil tercipta, halaman publik tetap terbuka tanpa login.

**Langkah 7. Form tambah kafe**

- Tugas: form tempel link Google Maps. Server mengekstrak ID unik dan koordinat dari URL (tanpa scraping), mengecek duplikat, lalu menampilkan empat pilihan klik (Wi-Fi, colokan, suasana, harga). Kafe baru disimpan berstatus `pending` bersama laporan pertama.
- Kenapa begini: pengecekan duplikat memakai kolom unik di database sehingga aman walau ada dua orang mengirim bersamaan. Validasi tetap dilakukan di server, jangan hanya di tampilan.
- Cek selesai: mengirim link yang sama dua kali ditolak dengan pesan jelas, dan kafe baru tidak muncul di peta publik.

**Langkah 8. Dashboard admin**

- Tugas: halaman `/admin` yang hanya bisa dibuka role `admin`, berisi antrean `pending` dengan link ke Google Maps, tombol Approve dan Reject (alasan opsional), serta pengeditan info dasar kafe.
- Kenapa begini: perlindungan dilakukan di dua lapis, yaitu pengalihan halaman dan RLS di database, supaya tidak bisa ditembus hanya dengan mengetik URL.
- Cek selesai: akun biasa ditolak mengakses `/admin`, dan approve membuat kafe langsung tampil di peta.

### Tahap C: Data bisa dipercaya

**Langkah 9. Update spek dan agregasi**

- Tugas: form update spek untuk kafe yang sudah ada (empat pilihan klik), disimpan sebagai laporan baru. Perhitungan agregat memakai median untuk Wi-Fi dan modus untuk kategori lain, dikerjakan di database (view atau fungsi SQL). Tambahkan uji otomatis untuk logika agregasi.
- Kenapa begini: dengan agregasi, satu atau dua input iseng tidak mengubah hasil. Ini bagian yang paling menunjukkan kemampuan engineering, jadi tulis uji dan jelaskan di README.
- Cek selesai: tiga laporan "Kencang" dan satu "Lambat" tetap menghasilkan "Kencang"; ada uji yang membuktikannya.

**Langkah 10. Tombol "Masih akurat"**

- Tugas: tombol satu klik yang memperbarui `last_confirmed_at`, dengan batas satu konfirmasi per akun per kafe per 30 hari.
- Kenapa begini: ini cara termurah menjaga data tetap segar, dan sekaligus menjadi bentuk rate limit pertama yang kamu buat.
- Cek selesai: teks "terakhir dikonfirmasi" berubah setelah klik, dan klik kedua dalam waktu dekat ditolak.

### Tahap D: Penyelesaian

**Langkah 11. Docker dan README**

- Tugas: Dockerfile (dan opsional `docker-compose.yml`) yang bisa menjalankan aplikasi, README lengkap berisi masalah yang diselesaikan, screenshot atau GIF, link demo, skema database, keputusan teknis penting, dan cara menjalankan dengan Docker.
- Kenapa begini: lowongan menyebut Docker, dan README adalah hal pertama yang dibaca recruiter.
- Cek selesai: orang lain bisa menjalankan proyek hanya dengan mengikuti README.

**Langkah 12. Uji ke pengguna nyata**

- Tugas: bagikan ke 5 sampai 10 orang (teman kuliah, komunitas WFC di Jogja), minta mereka mencoba mencari dan menambah kafe. Catat masukan dan perbaiki hal yang paling mengganggu.
- Kenapa begini: ini yang mengubah proyek dari latihan menjadi produk yang dipakai. Tulis angka sebenarnya di README.
- Cek selesai: ada catatan jumlah kafe, jumlah kontributor, dan minimal tiga perbaikan dari masukan nyata.

**Setelah semua selesai:** baru kerjakan rate limit harian, label "Butuh Update", tips pengunjung, dan Open Graph, satu per satu.

## 10. Definisi selesai (untuk portofolio)

- Demo online berjalan dengan 25 kafe nyata atau lebih.
- Riwayat Git rapi: ada branch fitur, PR dengan deskripsi, dan commit yang konsisten.
- Uji otomatis untuk logika agregasi dan ekstraksi ID dari link Maps.
- RLS aktif dan terdokumentasi.
- README lengkap dengan angka pemakaian yang jujur.
- Tidak ada rahasia di repo.

## 
