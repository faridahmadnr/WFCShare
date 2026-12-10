"use client";

import { useState } from "react";
import { List, Map as MapIcon, MapPin, Plug, Volume2, Wallet, Wifi } from "lucide-react";
import CafeMapDynamic from "@/components/CafeMapDynamic";
import {
  formatNoiseLabel,
  formatOutletLabel,
  formatPriceLabel,
  formatWifiLabel,
} from "@/lib/cafe-labels";
import { APP_NAME } from "@/lib/config";
import type { CafeSpecRow } from "@/types/database";

type MobileView = "map" | "list";

interface CafeDirectoryProps {
  cafes: readonly CafeSpecRow[];
}

export default function CafeDirectory({ cafes }: CafeDirectoryProps) {
  const [selectedCafeId, setSelectedCafeId] = useState<string | null>(null);
  const [mobileView, setMobileView] = useState<MobileView>("map");

  function handleSelectFromList(cafeId: string) {
    setSelectedCafeId(cafeId);
    setMobileView("map");
  }

  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-background">
      <header className="flex shrink-0 items-center justify-between gap-3 border-b border-border bg-surface px-4 py-3 md:px-6">
        <div className="min-w-0">
          <h1 className="font-serif text-xl font-semibold tracking-tight text-foreground md:text-2xl">
            {APP_NAME}
          </h1>
          <p className="truncate text-xs text-muted">
            Direktori WFC Yogyakarta · {cafes.length} kafe
          </p>
        </div>

        <p className="hidden text-xs font-medium tracking-[0.12em] text-muted uppercase md:block">
          Yogyakarta
        </p>

        <div
          role="group"
          aria-label="Pilih tampilan"
          className="inline-flex shrink-0 rounded-[10px] border border-border bg-surface-subtle p-0.5 md:hidden"
        >
          <button
            type="button"
            aria-pressed={mobileView === "map"}
            onClick={() => setMobileView("map")}
            className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-[8px] px-3 text-xs font-medium transition-colors duration-150 ${
              mobileView === "map"
                ? "bg-accent text-accent-foreground"
                : "text-muted hover:text-foreground"
            }`}
          >
            <MapIcon className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
            Peta
          </button>
          <button
            type="button"
            aria-pressed={mobileView === "list"}
            onClick={() => setMobileView("list")}
            className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-[8px] px-3 text-xs font-medium transition-colors duration-150 ${
              mobileView === "list"
                ? "bg-accent text-accent-foreground"
                : "text-muted hover:text-foreground"
            }`}
          >
            <List className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
            Daftar
          </button>
        </div>
      </header>

      <div className="relative flex min-h-0 flex-1 flex-col md:flex-row">
        <aside
          aria-label="Daftar kafe"
          className={`${
            mobileView === "list" ? "flex flex-1" : "hidden"
          } min-h-0 flex-col overflow-y-auto bg-background md:flex md:w-[390px] md:flex-none md:border-r md:border-border lg:w-[430px]`}
        >
          {cafes.length === 0 ? (
            <div className="flex flex-1 items-center justify-center p-6 text-center text-sm text-muted">
              Belum ada kafe yang disetujui untuk ditampilkan.
            </div>
          ) : (
            <ul className="space-y-2.5 p-3 md:p-4">
              {cafes.map((cafe) => {
                const isSelected = cafe.id === selectedCafeId;
                return (
                  <li key={cafe.id}>
                    <button
                      type="button"
                      onClick={() => handleSelectFromList(cafe.id)}
                      className={`w-full rounded-[10px] border p-3.5 text-left transition-colors duration-150 ${
                        isSelected
                          ? "border-accent bg-surface-subtle"
                          : "border-border bg-surface hover:border-muted/40 hover:bg-surface-subtle/60"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <h2 className="text-[15px] font-medium leading-snug text-foreground">
                          {cafe.name}
                        </h2>
                        <span className="shrink-0 text-xs text-muted">
                          {cafe.report_count} laporan
                        </span>
                      </div>

                      <p className="mt-1 flex items-center gap-1.5 text-xs text-muted">
                        <MapPin
                          className="h-3.5 w-3.5 shrink-0"
                          strokeWidth={1.75}
                          aria-hidden="true"
                        />
                        <span className="truncate">{cafe.address_short}</span>
                      </p>

                      <div className="mt-3 flex flex-wrap gap-x-3.5 gap-y-1.5 text-xs text-foreground/85">
                        <span className="inline-flex items-center gap-1">
                          <Wifi
                            className="h-3.5 w-3.5 shrink-0 text-muted"
                            strokeWidth={1.75}
                            aria-hidden="true"
                          />
                          {formatWifiLabel(cafe.wifi_level)}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Plug
                            className="h-3.5 w-3.5 shrink-0 text-muted"
                            strokeWidth={1.75}
                            aria-hidden="true"
                          />
                          {formatOutletLabel(cafe.outlet_level)}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Volume2
                            className="h-3.5 w-3.5 shrink-0 text-muted"
                            strokeWidth={1.75}
                            aria-hidden="true"
                          />
                          {formatNoiseLabel(cafe.noise_level)}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Wallet
                            className="h-3.5 w-3.5 shrink-0 text-muted"
                            strokeWidth={1.75}
                            aria-hidden="true"
                          />
                          {formatPriceLabel(cafe.price_level)}
                        </span>
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </aside>

        <section
          aria-label="Peta kafe"
          className={`${
            mobileView === "map" ? "flex-1" : "hidden"
          } relative min-h-0 md:block md:flex-1`}
        >
          <CafeMapDynamic
            cafes={cafes}
            selectedCafeId={selectedCafeId}
            onSelectCafe={setSelectedCafeId}
            isVisible={mobileView === "map"}
          />
        </section>
      </div>
    </div>
  );
}
