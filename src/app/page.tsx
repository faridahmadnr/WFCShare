import { Suspense } from "react";
import CafeDirectoryLoader from "@/components/CafeDirectoryLoader";
import { APP_NAME } from "@/lib/config";

function DirectoryFallback() {
  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-background">
      <header className="flex shrink-0 items-center justify-between border-b border-border bg-surface px-4 py-3 md:px-6">
        <div>
          <h1 className="font-serif text-xl font-semibold tracking-tight text-foreground md:text-2xl">
            {APP_NAME}
          </h1>
          <p className="text-xs text-muted">Memuat data kafe Yogyakarta...</p>
        </div>
      </header>
      <div className="h-[57px] shrink-0 border-b border-border bg-surface" />
      <div className="flex min-h-0 flex-1 flex-col md:flex-row">
        <div className="hidden w-[390px] shrink-0 border-r border-border bg-background p-4 md:block lg:w-[430px]" />
        <div className="flex flex-1 items-center justify-center bg-surface-subtle text-sm text-muted">
          Memuat peta dan daftar kafe...
        </div>
      </div>
    </div>
  );
}

export default function Home() {
  return (
    <Suspense fallback={<DirectoryFallback />}>
      <CafeDirectoryLoader />
    </Suspense>
  );
}
