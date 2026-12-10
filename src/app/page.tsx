import { APP_DESCRIPTION, APP_NAME } from "@/lib/config";

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col justify-center px-6 py-16">
      <p className="text-xs font-medium tracking-[0.14em] text-muted uppercase">
        Langkah 0 — Fondasi Proyek
      </p>
      <h1 className="mt-3 text-3xl font-semibold tracking-tight">{APP_NAME}</h1>
      <p className="mt-4 text-base leading-relaxed text-muted">{APP_DESCRIPTION}</p>
      <p className="mt-6 text-sm text-muted">
        Aplikasi Next.js, TypeScript ketat, Tailwind CSS, ESLint, dan Prettier sudah siap.
      </p>
    </main>
  );
}
