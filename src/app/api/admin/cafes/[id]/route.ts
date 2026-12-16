import { NextResponse, type NextRequest } from "next/server";
import { UUID_PATTERN } from "@/lib/admin";
import { createServerSupabaseClient } from "@/lib/supabase/server";

type ModerationAction = "approve" | "reject" | "edit";

interface ModerateCafeBody {
  action?: unknown;
  name?: unknown;
  addressShort?: unknown;
  rejectionReason?: unknown;
}

function isModerationAction(value: unknown): value is ModerationAction {
  return value === "approve" || value === "reject" || value === "edit";
}

export async function PATCH(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  if (!UUID_PATTERN.test(id)) {
    return NextResponse.json({ error: "ID kafe tidak valid." }, { status: 400 });
  }

  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return NextResponse.json({ error: "Silakan masuk terlebih dahulu." }, { status: 401 });
  }

  // Lapisan 1: verifikasi role admin di server API sebelum menyentuh tabel.
  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();

  if (profileError || profile?.role !== "admin") {
    return NextResponse.json(
      { error: "Akses ditolak. Hanya admin yang dapat memoderasi kafe." },
      { status: 403 }
    );
  }

  let body: ModerateCafeBody;
  try {
    body = (await request.json()) as ModerateCafeBody;
  } catch {
    return NextResponse.json({ error: "Format permintaan tidak valid." }, { status: 400 });
  }

  if (!isModerationAction(body.action)) {
    return NextResponse.json({ error: "Aksi moderasi tidak dikenal." }, { status: 400 });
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

  const rawReason = typeof body.rejectionReason === "string" ? body.rejectionReason.trim() : "";
  if (rawReason.length > 300) {
    return NextResponse.json({ error: "Alasan penolakan maksimal 300 karakter." }, { status: 400 });
  }

  const updatePayload: {
    name: string;
    address_short: string;
    status?: "approved" | "rejected";
    rejection_reason?: string | null;
    last_confirmed_at?: string;
  } = {
    name,
    address_short: addressShort,
  };

  if (body.action === "approve") {
    updatePayload.status = "approved";
    updatePayload.rejection_reason = null;
    updatePayload.last_confirmed_at = new Date().toISOString();
  } else if (body.action === "reject") {
    updatePayload.status = "rejected";
    updatePayload.rejection_reason = rawReason || null;
  }

  // Lapisan 2: update dijalankan memakai sesi user (tunduk pada RLS public.is_admin()).
  const { data: updatedCafe, error: updateError } = await supabase
    .from("cafes")
    .update(updatePayload)
    .eq("id", id)
    .select("id, name, address_short, status, rejection_reason")
    .maybeSingle();

  if (updateError) {
    return NextResponse.json(
      { error: `Gagal memperbarui status kafe: ${updateError.message}` },
      { status: 500 }
    );
  }

  if (!updatedCafe) {
    return NextResponse.json({ error: "Kafe tidak ditemukan." }, { status: 404 });
  }

  return NextResponse.json({ cafe: updatedCafe }, { status: 200 });
}
