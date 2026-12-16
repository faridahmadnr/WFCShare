import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { ArrowLeft } from "lucide-react";
import AdminQueue from "@/components/AdminQueue";
import AuthButton from "@/components/AuthButton";
import { getPendingCafesForAdmin } from "@/lib/admin";
import { getCurrentUser } from "@/lib/auth";
import { APP_NAME } from "@/lib/config";

export default async function AdminPageLoader() {
  await connection();
  const currentUser = await getCurrentUser();

  if (!currentUser || currentUser.role !== "admin") {
    redirect("/?admin_denied=1");
  }

  const pendingCafes = await getPendingCafesForAdmin();

  return (
    <div className="min-h-dvh bg-background">
      <header className="border-b border-border bg-surface px-4 py-3 md:px-6">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-foreground transition-opacity duration-150 hover:opacity-75"
          >
            <ArrowLeft className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            Kembali ke peta
          </Link>
          <div className="flex items-center gap-3">
            <span className="hidden font-serif text-base font-semibold text-foreground sm:inline">
              {APP_NAME}
            </span>
            <AuthButton currentUser={currentUser} />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-8 md:px-6 md:py-12">
        <p className="text-[11px] font-medium tracking-[0.12em] text-muted uppercase">
          Moderasi Data
        </p>
        <div className="mt-1.5 flex flex-wrap items-baseline justify-between gap-2">
          <h1 className="font-serif text-2xl font-semibold tracking-tight text-foreground md:text-3xl">
            Antrean Pengajuan Kafe
          </h1>
          <span className="text-xs font-medium text-muted">
            {pendingCafes.length} menunggu tinjauan
          </span>
        </div>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          Periksa lokasi di Google Maps, rapikan nama atau alamat singkat bila perlu, lalu pilih
          setujui atau tolak.
        </p>

        <div className="mt-6">
          <AdminQueue initialItems={pendingCafes} />
        </div>
      </main>
    </div>
  );
}
