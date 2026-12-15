import { NextResponse, type NextRequest } from "next/server";
import { deriveDisplayName } from "@/lib/auth";
import { createServerSupabaseClient } from "@/lib/supabase/server";

function getSafeRedirectPath(rawNext: string | null): string {
  if (!rawNext || !rawNext.startsWith("/") || rawNext.startsWith("//")) {
    return "/";
  }
  return rawNext;
}

function decodeCookieNext(value: string | undefined): string | null {
  if (!value) return null;
  try {
    return decodeURIComponent(value);
  } catch {
    return null;
  }
}

export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const rawNext =
    searchParams.get("next") ?? decodeCookieNext(request.cookies.get("wfc_auth_next")?.value);
  const nextPath = getSafeRedirectPath(rawNext);

  if (!code) {
    return NextResponse.redirect(`${origin}/?auth_error=missing_code`);
  }

  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase.auth.exchangeCodeForSession(code);

  if (error || !data.user) {
    return NextResponse.redirect(`${origin}/?auth_error=callback_failed`);
  }

  const { data: existingProfile } = await supabase
    .from("profiles")
    .select("id")
    .eq("id", data.user.id)
    .maybeSingle();

  if (!existingProfile) {
    await supabase.from("profiles").insert({
      id: data.user.id,
      display_name: deriveDisplayName(data.user),
      role: "user",
    });
  }

  const response = NextResponse.redirect(`${origin}${nextPath}`);
  response.cookies.delete("wfc_auth_next");
  return response;
}
