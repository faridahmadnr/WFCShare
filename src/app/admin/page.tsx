import { Suspense } from "react";
import AdminPageLoader from "@/components/AdminPageLoader";

function AdminFallback() {
  return (
    <div className="min-h-dvh bg-background">
      <div className="h-[49px] border-b border-border bg-surface" />
      <main className="mx-auto max-w-3xl px-4 py-8 md:px-6 md:py-12">
        <div className="rounded-[12px] border border-border bg-surface p-6 text-sm text-muted">
          Memeriksa akses admin dan memuat antrean...
        </div>
      </main>
    </div>
  );
}

export default function AdminPage() {
  return (
    <Suspense fallback={<AdminFallback />}>
      <AdminPageLoader />
    </Suspense>
  );
}
