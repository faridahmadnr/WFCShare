import { createPublicSupabaseClient } from "@/lib/supabase/client";

async function verify(): Promise<void> {
  const supabase = createPublicSupabaseClient();

  const { data: specs, error } = await supabase
    .from("cafe_specs")
    .select(
      "id, name, address_short, status, report_count, wifi_level, outlet_level, noise_level, price_level"
    )
    .order("name", { ascending: true });

  if (error) {
    throw new Error(`Query cafe_specs gagal: ${error.message}`);
  }

  const rows = specs ?? [];
  const nonApproved = rows.filter((row) => row.status !== "approved");

  console.log(`Total baris cafe_specs yang terbaca publik: ${rows.length}`);
  console.log(`Jumlah kafe non-approved yang bocor ke publik: ${nonApproved.length}`);

  if (rows.length < 25) {
    throw new Error(`Diharapkan minimal 25 kafe approved, tetapi ditemukan ${rows.length}.`);
  }

  if (nonApproved.length > 0) {
    throw new Error("Pelanggaran RLS: ada kafe non-approved yang terbaca oleh akses publik.");
  }

  console.log("Contoh 5 baris pertama:");
  for (const row of rows.slice(0, 5)) {
    console.log(
      `- ${row.name} (${row.address_short}) | laporan: ${row.report_count}, wifi: ${row.wifi_level}, colokan: ${row.outlet_level}, suasana: ${row.noise_level}, harga: ${row.price_level}`
    );
  }
}

verify().catch((err: unknown) => {
  const message = err instanceof Error ? err.message : String(err);
  console.error("Verifikasi database gagal:", message);
  process.exit(1);
});
