import { connection } from "next/server";
import { createPublicSupabaseClient } from "@/lib/supabase/client";
import type { CafeSpecRow } from "@/types/database";

export async function getApprovedCafes(): Promise<CafeSpecRow[]> {
  await connection();

  const supabase = createPublicSupabaseClient();
  const { data, error } = await supabase
    .from("cafe_specs")
    .select("*")
    .order("name", { ascending: true });

  if (error) {
    throw new Error(`Gagal memuat daftar kafe: ${error.message}`);
  }

  return data ?? [];
}
