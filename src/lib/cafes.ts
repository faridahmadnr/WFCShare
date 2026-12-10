import { connection } from "next/server";
import { createPublicSupabaseClient } from "@/lib/supabase/client";
import type { CafeSpecRow } from "@/types/database";

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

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

export async function getApprovedCafeById(id: string): Promise<CafeSpecRow | null> {
  if (!UUID_PATTERN.test(id)) {
    return null;
  }

  await connection();

  const supabase = createPublicSupabaseClient();
  const { data, error } = await supabase.from("cafe_specs").select("*").eq("id", id).maybeSingle();

  if (error) {
    throw new Error(`Gagal memuat detail kafe: ${error.message}`);
  }

  return data ?? null;
}
