import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { NoiseLevel, OutletLevel, PriceLevel, WifiLevel } from "@/types/database";

export interface PendingCafeReportSummary {
  wifiLevel: WifiLevel;
  outletLevel: OutletLevel;
  noiseLevel: NoiseLevel;
  priceLevel: PriceLevel;
}

export interface PendingCafeItem {
  id: string;
  name: string;
  addressShort: string;
  lat: number;
  lng: number;
  mapsUrl: string;
  createdAt: string;
  submitterName: string;
  initialReport: PendingCafeReportSummary | null;
}

export const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function getPendingCafesForAdmin(): Promise<PendingCafeItem[]> {
  const supabase = await createServerSupabaseClient();

  const { data: cafes, error: cafesError } = await supabase
    .from("cafes")
    .select("id, name, address_short, lat, lng, maps_url, submitted_by, created_at")
    .eq("status", "pending")
    .order("created_at", { ascending: true });

  if (cafesError) {
    throw new Error(`Gagal memuat antrean kafe pending: ${cafesError.message}`);
  }

  if (!cafes || cafes.length === 0) {
    return [];
  }

  const cafeIds = cafes.map((cafe) => cafe.id);
  const submitterIds = Array.from(new Set(cafes.map((cafe) => cafe.submitted_by)));

  const [{ data: reports }, { data: profiles }] = await Promise.all([
    supabase
      .from("reports")
      .select("cafe_id, wifi_level, outlet_level, noise_level, price_level, created_at")
      .in("cafe_id", cafeIds)
      .order("created_at", { ascending: true }),
    supabase.from("profiles").select("id, display_name").in("id", submitterIds),
  ]);

  const reportByCafeId = new Map<string, PendingCafeReportSummary>();
  for (const report of reports ?? []) {
    if (!reportByCafeId.has(report.cafe_id)) {
      reportByCafeId.set(report.cafe_id, {
        wifiLevel: report.wifi_level,
        outletLevel: report.outlet_level,
        noiseLevel: report.noise_level,
        priceLevel: report.price_level,
      });
    }
  }

  const nameByProfileId = new Map<string, string>();
  for (const profile of profiles ?? []) {
    const trimmed = profile.display_name.trim();
    if (trimmed) {
      nameByProfileId.set(profile.id, trimmed);
    }
  }

  return cafes.map((cafe) => ({
    id: cafe.id,
    name: cafe.name,
    addressShort: cafe.address_short,
    lat: cafe.lat,
    lng: cafe.lng,
    mapsUrl: cafe.maps_url,
    createdAt: cafe.created_at,
    submitterName: nameByProfileId.get(cafe.submitted_by) ?? "Kontributor",
    initialReport: reportByCafeId.get(cafe.id) ?? null,
  }));
}
