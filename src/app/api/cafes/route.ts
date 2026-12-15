import { NextResponse, type NextRequest } from "next/server";
import { resolveAndParseGoogleMapsUrl } from "@/lib/maps-resolver";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { NoiseLevel, OutletLevel, PriceLevel, WifiLevel } from "@/types/database";

interface SubmitCafeBody {
  mapsUrl?: unknown;
  name?: unknown;
  addressShort?: unknown;
  wifiLevel?: unknown;
  outletLevel?: unknown;
  noiseLevel?: unknown;
  priceLevel?: unknown;
}

function parseLevel<T extends number>(value: unknown, allowed: readonly T[]): T | null {
  if (typeof value !== "number" || !Number.isInteger(value)) return null;
  return allowed.find((item) => item === value) ?? null;
}

export async function POST(request: NextRequest) {
  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return NextResponse.json(
      { error: "Silakan masuk dengan Google terlebih dahulu." },
      { status: 401 }
    );
  }

  let body: SubmitCafeBody;
  try {
    body = (await request.json()) as SubmitCafeBody;
  } catch {
    return NextResponse.json({ error: "Format permintaan tidak valid." }, { status: 400 });
  }

  if (typeof body.mapsUrl !== "string" || body.mapsUrl.trim().length === 0) {
    return NextResponse.json({ error: "Link Google Maps wajib diisi." }, { status: 400 });
  }

  const name = typeof body.name === "string" ? body.name.trim() : "";
  if (name.length < 2 || name.length > 100) {
    return NextResponse.json(
      { error: "Nama kafe harus diisi antara 2 sampai 100 karakter." },
      { status: 400 }
    );
  }

  const addressShort = typeof body.addressShort === "string" ? body.addressShort.trim() : "";
  if (addressShort.length < 5 || addressShort.length > 180) {
    return NextResponse.json(
      { error: "Alamat singkat harus diisi antara 5 sampai 180 karakter." },
      { status: 400 }
    );
  }

  const wifiLevel = parseLevel<WifiLevel>(body.wifiLevel, [1, 2, 3]);
  const outletLevel = parseLevel<OutletLevel>(body.outletLevel, [1, 2]);
  const noiseLevel = parseLevel<NoiseLevel>(body.noiseLevel, [1, 2, 3]);
  const priceLevel = parseLevel<PriceLevel>(body.priceLevel, [1, 2, 3]);

  if (!wifiLevel || !outletLevel || !noiseLevel || !priceLevel) {
    return NextResponse.json(
      { error: "Semua pilihan spesifikasi (Wi-Fi, colokan, suasana, harga) wajib dipilih." },
      { status: 400 }
    );
  }

  // Validasi ulang link Maps langsung di server (tidak mempercayai koordinat/key dari klien).
  const parsedResult = await resolveAndParseGoogleMapsUrl(body.mapsUrl);
  if (!parsedResult.ok) {
    return NextResponse.json({ error: parsedResult.error }, { status: 400 });
  }

  const { data: duplicates, error: rpcError } = await supabase.rpc("check_cafe_duplicate", {
    p_place_key: parsedResult.data.googlePlaceKey,
  });

  if (rpcError) {
    return NextResponse.json(
      { error: "Gagal memverifikasi keunikan kafe di database." },
      { status: 500 }
    );
  }

  if (duplicates?.[0]?.is_duplicate) {
    return NextResponse.json(
      {
        error:
          "Kafe dari link Google Maps ini sudah terdaftar atau sedang menunggu tinjauan admin.",
      },
      { status: 409 }
    );
  }

  const { data: createdCafe, error: cafeError } = await supabase
    .from("cafes")
    .insert({
      name,
      address_short: addressShort,
      lat: parsedResult.data.lat,
      lng: parsedResult.data.lng,
      google_place_key: parsedResult.data.googlePlaceKey,
      maps_url: parsedResult.data.canonicalUrl,
      status: "pending",
      submitted_by: user.id,
    })
    .select("id, name, status")
    .single();

  if (cafeError || !createdCafe) {
    if (cafeError?.code === "23505") {
      return NextResponse.json(
        { error: "Kafe ini sudah terdaftar atau sedang menunggu tinjauan admin." },
        { status: 409 }
      );
    }

    return NextResponse.json(
      { error: "Gagal menyimpan pengajuan kafe. Coba lagi." },
      { status: 500 }
    );
  }

  const { error: reportError } = await supabase.from("reports").insert({
    cafe_id: createdCafe.id,
    user_id: user.id,
    wifi_level: wifiLevel,
    outlet_level: outletLevel,
    noise_level: noiseLevel,
    price_level: priceLevel,
  });

  if (reportError) {
    return NextResponse.json(
      { error: "Kafe tersimpan tetapi laporan awal gagal disimpan." },
      { status: 500 }
    );
  }

  return NextResponse.json({ cafe: createdCafe }, { status: 201 });
}
