import type { User } from "@supabase/supabase-js";
import { connection } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { UserRole } from "@/types/database";

export interface CurrentUserSummary {
  id: string;
  displayName: string;
  email: string | null;
  role: UserRole;
}

export function deriveDisplayName(user: Pick<User, "email" | "user_metadata">): string {
  const metadata = user.user_metadata;
  const fullName = typeof metadata?.full_name === "string" ? metadata.full_name.trim() : "";
  if (fullName) return fullName;

  const name = typeof metadata?.name === "string" ? metadata.name.trim() : "";
  if (name) return name;

  const emailPrefix = user.email?.split("@")[0]?.trim();
  if (emailPrefix) return emailPrefix;

  return "Pengguna";
}

export async function getCurrentUser(): Promise<CurrentUserSummary | null> {
  await connection();

  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    return null;
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("display_name, role")
    .eq("id", user.id)
    .maybeSingle();

  return {
    id: user.id,
    displayName: profile?.display_name.trim() || deriveDisplayName(user),
    email: user.email ?? null,
    role: profile?.role ?? "user",
  };
}
