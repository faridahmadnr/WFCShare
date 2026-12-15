"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LogIn, LogOut } from "lucide-react";
import type { CurrentUserSummary } from "@/lib/auth";
import { createBrowserSupabaseClient } from "@/lib/supabase/browser";

interface AuthButtonProps {
  currentUser: CurrentUserSummary | null;
}

export default function AuthButton({ currentUser }: AuthButtonProps) {
  const router = useRouter();
  const [isPending, setIsPending] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function handleSignIn() {
    setIsPending(true);
    setErrorMessage(null);

    try {
      const supabase = createBrowserSupabaseClient();
      const nextPath = `${window.location.pathname}${window.location.search}`;
      document.cookie = `wfc_auth_next=${encodeURIComponent(nextPath)}; path=/; max-age=600; SameSite=Lax`;
      const redirectTo = `${window.location.origin}/auth/callback`;

      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: { redirectTo },
      });

      if (error) {
        setErrorMessage("Gagal memulai login Google. Pastikan provider Google aktif di Supabase.");
        setIsPending(false);
      }
    } catch {
      setErrorMessage("Terjadi kesalahan saat menghubungi layanan login.");
      setIsPending(false);
    }
  }

  async function handleSignOut() {
    setIsPending(true);
    setErrorMessage(null);

    try {
      const supabase = createBrowserSupabaseClient();
      const { error } = await supabase.auth.signOut();
      if (error) {
        setErrorMessage("Gagal keluar dari akun.");
        setIsPending(false);
        return;
      }
      router.refresh();
    } finally {
      setIsPending(false);
    }
  }

  if (currentUser) {
    return (
      <div className="flex shrink-0 items-center gap-2">
        <span
          title={currentUser.email ?? currentUser.displayName}
          className="hidden max-w-[140px] truncate text-xs font-medium text-foreground sm:inline"
        >
          {currentUser.displayName}
        </span>
        <button
          type="button"
          onClick={handleSignOut}
          disabled={isPending}
          aria-label="Keluar dari akun"
          className="inline-flex min-h-[36px] items-center gap-1.5 rounded-[8px] border border-border bg-background px-2.5 text-xs font-medium text-foreground transition-colors duration-150 hover:bg-surface-subtle disabled:opacity-60"
        >
          <LogOut className="h-3.5 w-3.5 text-muted" strokeWidth={1.75} aria-hidden="true" />
          <span>{isPending ? "Keluar..." : "Keluar"}</span>
        </button>
      </div>
    );
  }

  return (
    <div className="relative flex shrink-0 items-center">
      <button
        type="button"
        onClick={handleSignIn}
        disabled={isPending}
        className="inline-flex min-h-[36px] items-center gap-1.5 rounded-[8px] border border-border bg-background px-2.5 text-xs font-medium text-foreground transition-colors duration-150 hover:bg-surface-subtle disabled:opacity-60 sm:px-3"
      >
        <LogIn className="h-3.5 w-3.5 text-muted" strokeWidth={1.75} aria-hidden="true" />
        <span className="hidden sm:inline">
          {isPending ? "Menghubungkan..." : "Masuk dengan Google"}
        </span>
        <span className="sm:hidden">{isPending ? "..." : "Masuk"}</span>
      </button>

      {errorMessage ? (
        <p
          role="alert"
          className="absolute top-full right-0 z-50 mt-2 w-64 rounded-[8px] border border-border bg-surface p-2.5 text-xs text-foreground shadow-sm"
        >
          {errorMessage}
        </p>
      ) : null}
    </div>
  );
}
