import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { SEED_CAFES } from "@/db/seed-data";
import type { UserRole } from "@/types/database";

interface SeedUserSpec {
  email: string;
  displayName: string;
  role: UserRole;
}

const SEED_USERS: readonly SeedUserSpec[] = [
  { email: "seed-contributor-1@wfcshare.local", displayName: "Kontributor Jogja 1", role: "user" },
  { email: "seed-contributor-2@wfcshare.local", displayName: "Kontributor Jogja 2", role: "user" },
  { email: "seed-contributor-3@wfcshare.local", displayName: "Kontributor Jogja 3", role: "user" },
  { email: "seed-admin@wfcshare.local", displayName: "Admin WFCShare", role: "admin" },
];

async function ensureSeedProfiles(): Promise<readonly string[]> {
  const supabase = createAdminSupabaseClient();

  const { data: existingList, error: listError } = await supabase.auth.admin.listUsers({
    page: 1,
    perPage: 100,
  });

  if (listError) {
    throw new Error(`Gagal membaca daftar user Supabase: ${listError.message}`);
  }

  const existingByEmail = new Map<string, string>();
  for (const user of existingList.users) {
    if (user.email) {
      existingByEmail.set(user.email, user.id);
    }
  }

  const profileIds: string[] = [];

  for (const spec of SEED_USERS) {
    let userId = existingByEmail.get(spec.email);

    if (!userId) {
      const { data: created, error: createError } = await supabase.auth.admin.createUser({
        email: spec.email,
        email_confirm: true,
        user_metadata: { display_name: spec.displayName },
      });

      if (createError || !created.user) {
        throw new Error(`Gagal membuat user seed ${spec.email}: ${createError?.message}`);
      }

      userId = created.user.id;
    }

    const { error: profileError } = await supabase.from("profiles").upsert(
      {
        id: userId,
        display_name: spec.displayName,
        role: spec.role,
      },
      { onConflict: "id" }
    );

    if (profileError) {
      throw new Error(`Gagal upsert profile ${spec.email}: ${profileError.message}`);
    }

    profileIds.push(userId);
  }

  return profileIds;
}

async function seed(): Promise<void> {
  const supabase = createAdminSupabaseClient();
  const profileIds = await ensureSeedProfiles();

  const contributorIds = profileIds.slice(0, 3);
  if (contributorIds.length < 3) {
    throw new Error("Minimal 3 profil kontributor seed diperlukan.");
  }

  let insertedReportsCount = 0;

  for (const cafeInput of SEED_CAFES) {
    const submitterId = contributorIds[0];
    if (!submitterId) {
      throw new Error("Submitter seed tidak ditemukan.");
    }

    const { data: cafeRow, error: cafeError } = await supabase
      .from("cafes")
      .upsert(
        {
          name: cafeInput.name,
          address_short: cafeInput.addressShort,
          lat: cafeInput.lat,
          lng: cafeInput.lng,
          google_place_key: cafeInput.googlePlaceKey,
          maps_url: cafeInput.mapsUrl,
          status: cafeInput.status,
          submitted_by: submitterId,
        },
        { onConflict: "google_place_key" }
      )
      .select("id")
      .single();

    if (cafeError || !cafeRow) {
      throw new Error(`Gagal upsert kafe ${cafeInput.name}: ${cafeError?.message}`);
    }

    const { count, error: countError } = await supabase
      .from("reports")
      .select("id", { count: "exact", head: true })
      .eq("cafe_id", cafeRow.id);

    if (countError) {
      throw new Error(`Gagal mengecek laporan kafe ${cafeInput.name}: ${countError.message}`);
    }

    if ((count ?? 0) === 0) {
      const reportRows = cafeInput.reports.map((report) => {
        const userId = contributorIds[report.contributorIndex];
        if (!userId) {
          throw new Error(`Kontributor indeks ${report.contributorIndex} tidak tersedia.`);
        }
        return {
          cafe_id: cafeRow.id,
          user_id: userId,
          wifi_level: report.wifiLevel,
          outlet_level: report.outletLevel,
          noise_level: report.noiseLevel,
          price_level: report.priceLevel,
        };
      });

      const { error: reportError } = await supabase.from("reports").insert(reportRows);
      if (reportError) {
        throw new Error(`Gagal insert laporan kafe ${cafeInput.name}: ${reportError.message}`);
      }

      insertedReportsCount += reportRows.length;
    }
  }

  console.log(
    `Seed selesai: ${SEED_CAFES.length} kafe diproses, ${insertedReportsCount} laporan baru ditambahkan.`
  );
}

seed().catch((err: unknown) => {
  const message = err instanceof Error ? err.message : String(err);
  console.error("Seed gagal:", message);
  process.exit(1);
});
