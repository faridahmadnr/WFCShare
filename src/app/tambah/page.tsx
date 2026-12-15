import { Suspense } from "react";
import AddCafePageLoader from "@/components/AddCafePageLoader";

function AddCafeFallback() {
  return (
    <div className="min-h-dvh bg-background">
      <div className="h-[49px] border-b border-border bg-surface" />
      <main className="mx-auto max-w-xl px-4 py-8 md:px-6 md:py-12">
        <div className="rounded-[12px] border border-border bg-surface p-6 text-sm text-muted">
          Memuat form tambah kafe...
        </div>
      </main>
    </div>
  );
}

export default function AddCafePage() {
  return (
    <Suspense fallback={<AddCafeFallback />}>
      <AddCafePageLoader />
    </Suspense>
  );
}
