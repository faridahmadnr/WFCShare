import { Suspense } from "react";
import CafeDetailLoader from "@/components/CafeDetailLoader";

function DetailFallback() {
  return (
    <div className="min-h-dvh bg-background">
      <div className="h-[49px] border-b border-border bg-surface" />
      <main className="mx-auto max-w-2xl px-4 py-8 md:px-6 md:py-12">
        <div className="rounded-[12px] border border-border bg-surface p-5 text-sm text-muted md:p-7">
          Memuat detail kafe...
        </div>
      </main>
    </div>
  );
}

export default function CafeDetailPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<DetailFallback />}>
      <CafeDetailLoader params={params} />
    </Suspense>
  );
}
