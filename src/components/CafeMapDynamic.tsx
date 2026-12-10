"use client";

import dynamic from "next/dynamic";
import type { CafeMapProps } from "@/components/CafeMap";

const CafeMap = dynamic(() => import("@/components/CafeMap"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full w-full items-center justify-center bg-surface-subtle text-sm text-muted">
      Memuat peta Yogyakarta...
    </div>
  ),
});

export default function CafeMapDynamic(props: CafeMapProps) {
  return <CafeMap {...props} />;
}
