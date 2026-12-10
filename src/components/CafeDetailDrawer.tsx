"use client";

import Link from "next/link";
import { useEffect } from "react";
import { ArrowUpRight, X } from "lucide-react";
import CafeSpecSheet from "@/components/CafeSpecSheet";
import type { CafeSpecRow } from "@/types/database";

interface CafeDetailDrawerProps {
  cafe: CafeSpecRow;
  onClose: () => void;
}

export default function CafeDetailDrawer({ cafe, onClose }: CafeDetailDrawerProps) {
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onClose();
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  return (
    <>
      <div
        aria-hidden="true"
        onClick={onClose}
        className="fixed inset-0 z-[900] bg-black/25 md:hidden"
      />

      <div
        role="dialog"
        aria-label={`Detail ${cafe.name}`}
        className="fixed inset-x-0 bottom-0 z-[1000] max-h-[80dvh] overflow-y-auto rounded-t-[16px] border-t border-border bg-surface p-4 pb-6 shadow-lg md:absolute md:inset-x-auto md:bottom-4 md:left-4 md:max-h-[calc(100%-2rem)] md:w-[390px] md:rounded-[12px] md:border md:p-5"
      >
        <div
          className="mx-auto mb-3 h-1 w-10 rounded-full bg-border md:hidden"
          aria-hidden="true"
        />

        <div className="mb-2 flex items-center justify-between gap-2">
          <Link
            href={`/cafe/${cafe.id}`}
            className="inline-flex items-center gap-1 text-xs font-medium text-accent transition-opacity duration-150 hover:opacity-80"
          >
            Lihat halaman kafe
            <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
          </Link>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup detail kafe"
            className="inline-flex h-8 w-8 items-center justify-center rounded-[8px] border border-border bg-background text-muted transition-colors duration-150 hover:text-foreground"
          >
            <X className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
          </button>
        </div>

        <CafeSpecSheet cafe={cafe} headingAs="h2" />
      </div>
    </>
  );
}
