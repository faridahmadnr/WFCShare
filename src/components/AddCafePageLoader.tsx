import Link from "next/link";
import { connection } from "next/server";
import { ArrowLeft } from "lucide-react";
import AddCafeForm from "@/components/AddCafeForm";
import AuthButton from "@/components/AuthButton";
import { getCurrentUser } from "@/lib/auth";
import { APP_NAME } from "@/lib/config";

export default async function AddCafePageLoader() {
  await connection();
  const currentUser = await getCurrentUser();

  return (
    <div className="min-h-dvh bg-background">
      <header className="border-b border-border bg-surface px-4 py-3 md:px-6">
        <div className="mx-auto flex max-w-xl items-center justify-between gap-3">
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

      <main className="mx-auto max-w-xl px-4 py-8 md:px-6 md:py-12">
        <p className="text-[11px] font-medium tracking-[0.12em] text-muted uppercase">
          Kontribusi Data
        </p>
        <h1 className="mt-1.5 font-serif text-2xl font-semibold tracking-tight text-foreground md:text-3xl">
          Tambah kafe baru
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          Tempel link Google Maps dan pilih empat kondisi kafe. Pengajuan akan ditinjau admin
          sebelum muncul di peta publik.
        </p>

        <div className="mt-6">
          {currentUser ? (
            <AddCafeForm />
          ) : (
            <div className="space-y-4 rounded-[12px] border border-border bg-surface p-6">
              <p className="text-sm leading-relaxed text-foreground">
                Masuk dengan akun Google terlebih dahulu untuk menambahkan kafe baru dan mengirim
                laporan kondisi pertama.
              </p>
              <AuthButton currentUser={null} />
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
