"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import {
  List,
  Map as MapIcon,
  MapPin,
  Plug,
  Plus,
  Shield,
  Volume2,
  Wallet,
  Wifi,
  X,
} from "lucide-react";
import AuthButton from "@/components/AuthButton";
import CafeDetailDrawer from "@/components/CafeDetailDrawer";
import CafeFilterBar from "@/components/CafeFilterBar";
import CafeMapDynamic from "@/components/CafeMapDynamic";
import type { CurrentUserSummary } from "@/lib/auth";
import {
  EMPTY_FILTERS,
  filterCafes,
  hasActiveFilters,
  parseFiltersFromSearchParams,
  serializeFiltersToSearchParams,
  type CafeFilters,
} from "@/lib/cafe-filters";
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
  currentUser: CurrentUserSummary | null;
}

export default function CafeDirectory({ cafes, currentUser }: CafeDirectoryProps) {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [selectedCafeId, setSelectedCafeId] = useState<string | null>(null);
  const [mobileView, setMobileView] = useState<MobileView>("map");

  const authError = searchParams.get("auth_error");
  const adminDenied = searchParams.get("admin_denied");

  const filters = useMemo(() => parseFiltersFromSearchParams(searchParams), [searchParams]);

  const filteredCafes = useMemo(() => filterCafes(cafes, filters), [cafes, filters]);

  const selectedCafe = useMemo(
    () =>
      selectedCafeId ? (filteredCafes.find((cafe) => cafe.id === selectedCafeId) ?? null) : null,
    [filteredCafes, selectedCafeId]
  );

  const activeSelectedCafeId = selectedCafe?.id ?? null;
  const isFiltering = hasActiveFilters(filters);

  function updateUrlFilters(nextFilters: CafeFilters) {
    const query = serializeFiltersToSearchParams(nextFilters).toString();
    const nextUrl = query ? `${pathname}?${query}` : pathname;
    window.history.replaceState(null, "", nextUrl);
  }

  function dismissQueryParam(param: "auth_error" | "admin_denied") {
    const nextParams = new URLSearchParams(searchParams.toString());
    nextParams.delete(param);
    const query = nextParams.toString();
    window.history.replaceState(null, "", query ? `${pathname}?${query}` : pathname);
  }

  function handleResetFilters() {
    updateUrlFilters(EMPTY_FILTERS);
    setSelectedCafeId(null);
  }

  function handleSelectFromList(cafeId: string) {
    setSelectedCafeId(cafeId);
    setMobileView("map");
  }

  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-background">
      <header className="flex shrink-0 items-center justify-between gap-2 border-b border-border bg-surface px-4 py-3 md:gap-4 md:px-6">
        <div className="min-w-0">
          <h1 className="font-serif text-xl font-semibold tracking-tight text-foreground md:text-2xl">
            {APP_NAME}
          </h1>
          <p className="truncate text-xs text-muted">
            {isFiltering
              ? `${filteredCafes.length} dari ${cafes.length} kafe di Yogyakarta`
              : `Direktori WFC Yogyakarta · ${cafes.length} kafe`}
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-2 md:gap-3">
          <div
            role="group"
            aria-label="Pilih tampilan"
            className="inline-flex shrink-0 rounded-[10px] border border-border bg-surface-subtle p-0.5 md:hidden"
          >
            <button
              type="button"
              aria-pressed={mobileView === "map"}
              onClick={() => setMobileView("map")}
              className={`inline-flex min-h-[36px] items-center gap-1 rounded-[8px] px-2.5 text-xs font-medium transition-colors duration-150 ${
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
              className={`inline-flex min-h-[36px] items-center gap-1 rounded-[8px] px-2.5 text-xs font-medium transition-colors duration-150 ${
                mobileView === "list"
                  ? "bg-accent text-accent-foreground"
                  : "text-muted hover:text-foreground"
              }`}
            >
              <List className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
              Daftar
            </button>
          </div>

          {currentUser?.role === "admin" ? (
            <Link
              href="/admin"
              aria-label="Dashboard admin"
              className="inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-[8px] border border-border bg-background px-2.5 text-xs font-medium text-foreground transition-colors duration-150 hover:bg-surface-subtle sm:px-3"
            >
              <Shield className="h-3.5 w-3.5 text-accent" strokeWidth={1.75} aria-hidden="true" />
              <span className="hidden sm:inline">Admin</span>
            </Link>
          ) : null}

          <Link
            href="/tambah"
            aria-label="Tambah kafe"
            className="inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-[8px] bg-accent px-2.5 text-xs font-medium text-accent-foreground transition-opacity duration-150 hover:opacity-90 sm:px-3"
          >
            <Plus className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
            <span className="hidden sm:inline">Tambah kafe</span>
          </Link>

          <AuthButton currentUser={currentUser} />
        </div>
      </header>

      <CafeFilterBar filters={filters} onChange={updateUrlFilters} onReset={handleResetFilters} />

      {authError ? (
        <div
          role="alert"
          className="flex shrink-0 items-center justify-between gap-3 border-b border-border bg-surface-subtle px-4 py-2 text-xs text-foreground md:px-6"
        >
          <span>Login Google gagal diselesaikan. Silakan coba lagi.</span>
          <button
            type="button"
            onClick={() => dismissQueryParam("auth_error")}
            aria-label="Tutup pesan error login"
            className="rounded p-1 text-muted hover:text-foreground"
          >
            <X className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
          </button>
        </div>
      ) : null}

      {adminDenied ? (
        <div
          role="alert"
          className="flex shrink-0 items-center justify-between gap-3 border-b border-border bg-surface-subtle px-4 py-2 text-xs text-foreground md:px-6"
        >
          <span>Akses ditolak: halaman admin hanya dapat dibuka oleh akun admin.</span>
          <button
            type="button"
            onClick={() => dismissQueryParam("admin_denied")}
            aria-label="Tutup pesan akses ditolak"
            className="rounded p-1 text-muted hover:text-foreground"
          >
            <X className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
          </button>
        </div>
      ) : null}

      <div className="relative flex min-h-0 flex-1 flex-col md:flex-row">
        <aside
          aria-label="Daftar kafe"
          className={`${
            mobileView === "list" ? "flex flex-1" : "hidden"
          } min-h-0 flex-col overflow-y-auto bg-background md:flex md:w-[390px] md:flex-none md:border-r md:border-border lg:w-[430px]`}
        >
          {filteredCafes.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center gap-3 p-6 text-center">
              <p className="text-sm text-muted">
                {isFiltering
                  ? "Tidak ada kafe yang sesuai kombinasi filter ini."
                  : "Belum ada kafe yang disetujui untuk ditampilkan."}
              </p>
              {isFiltering ? (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="rounded-[8px] border border-border bg-surface px-3.5 py-2 text-xs font-medium text-foreground transition-colors duration-150 hover:bg-surface-subtle"
                >
                  Reset filter
                </button>
              ) : null}
            </div>
          ) : (
            <ul className="space-y-2.5 p-3 md:p-4">
              {filteredCafes.map((cafe) => {
                const isSelected = cafe.id === activeSelectedCafeId;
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
            cafes={filteredCafes}
            selectedCafeId={activeSelectedCafeId}
            onSelectCafe={setSelectedCafeId}
            isVisible={mobileView === "map"}
          />

          {selectedCafe ? (
            <CafeDetailDrawer cafe={selectedCafe} onClose={() => setSelectedCafeId(null)} />
          ) : null}

          {isFiltering && filteredCafes.length === 0 ? (
            <div className="pointer-events-none absolute inset-x-4 top-4 z-10 flex justify-center">
              <div className="pointer-events-auto flex items-center gap-3 rounded-[10px] border border-border bg-surface px-4 py-2.5 text-xs shadow-sm">
                <span className="text-muted">Tidak ada kafe yang cocok dengan filter ini.</span>
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="font-medium text-accent hover:underline"
                >
                  Reset
                </button>
              </div>
            </div>
          ) : null}
        </section>
      </div>
    </div>
  );
}
