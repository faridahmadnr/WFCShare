import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function CafeNotFound() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-lg flex-col items-start justify-center px-6 py-16">
      <p className="text-[11px] font-medium tracking-[0.12em] text-muted uppercase">404</p>
      <h1 className="mt-2 font-serif text-2xl font-semibold text-foreground">
        Kafe tidak ditemukan
      </h1>
      <p className="mt-2 text-sm leading-relaxed text-muted">
        Kafe yang kamu cari tidak tersedia atau belum disetujui untuk ditampilkan di direktori
        publik.
      </p>
      <Link
        href="/"
        className="mt-6 inline-flex items-center gap-1.5 rounded-[10px] border border-border bg-surface px-4 py-2.5 text-sm font-medium text-foreground transition-colors duration-150 hover:bg-surface-subtle"
      >
        <ArrowLeft className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
        Kembali ke direktori
      </Link>
    </main>
  );
}
