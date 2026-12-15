import { NextResponse, type NextRequest } from "next/server";
import { resolveAndParseGoogleMapsUrl } from "@/lib/maps-resolver";
import { createServerSupabaseClient } from "@/lib/supabase/server";

interface ParseLinkBody {
  mapsUrl?: unknown;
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

  let body: ParseLinkBody;
  try {
    body = (await request.json()) as ParseLinkBody;
  } catch {
    return NextResponse.json({ error: "Format permintaan tidak valid." }, { status: 400 });
  }

  if (typeof body.mapsUrl !== "string" || body.mapsUrl.trim().length === 0) {
    return NextResponse.json({ error: "Link Google Maps wajib diisi." }, { status: 400 });
  }

  const parsedResult = await resolveAndParseGoogleMapsUrl(body.mapsUrl);
  if (!parsedResult.ok) {
    return NextResponse.json({ error: parsedResult.error }, { status: 400 });
  }

  const { data: duplicates, error: rpcError } = await supabase.rpc("check_cafe_duplicate", {
    p_place_key: parsedResult.data.googlePlaceKey,
  });

  if (rpcError) {
    return NextResponse.json(
      { error: "Gagal mengecek duplikat di database. Coba lagi." },
      { status: 500 }
    );
  }

  const existing = duplicates?.[0];
  if (existing?.is_duplicate) {
    let message = "Kafe dari link Google Maps ini sudah pernah diajukan sebelumnya.";
    if (existing.existing_status === "approved") {
      const nameSuffix = existing.existing_name ? ` (${existing.existing_name})` : "";
      message = `Kafe ini sudah terdaftar di direktori WFCShare${nameSuffix}.`;
    } else if (existing.existing_status === "pending") {
      message = "Kafe ini sudah diajukan sebelumnya dan sedang menunggu tinjauan admin.";
    }

    return NextResponse.json(
      {
        error: message,
        duplicate: true,
        existingStatus: existing.existing_status,
      },
      { status: 409 }
    );
  }

  return NextResponse.json({ parsed: parsedResult.data }, { status: 200 });
}
