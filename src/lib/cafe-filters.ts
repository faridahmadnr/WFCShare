import type { CafeSpecRow, NoiseLevel, OutletLevel, PriceLevel, WifiLevel } from "@/types/database";

export interface CafeFilters {
  wifi: WifiLevel | null;
  outlet: OutletLevel | null;
  noise: NoiseLevel | null;
  price: PriceLevel | null;
}

export const EMPTY_FILTERS: CafeFilters = {
  wifi: null,
  outlet: null,
  noise: null,
  price: null,
};

export interface FilterOption<T extends number> {
  value: T;
  label: string;
}

export const WIFI_FILTER_OPTIONS: readonly FilterOption<WifiLevel>[] = [
  { value: 3, label: "Kencang" },
  { value: 2, label: "Cukup" },
  { value: 1, label: "Lambat" },
];

export const OUTLET_FILTER_OPTIONS: readonly FilterOption<OutletLevel>[] = [
  { value: 2, label: "Banyak" },
  { value: 1, label: "Terbatas" },
];

export const NOISE_FILTER_OPTIONS: readonly FilterOption<NoiseLevel>[] = [
  { value: 1, label: "Tenang" },
  { value: 2, label: "Sedang" },
  { value: 3, label: "Ramai" },
];

export const PRICE_FILTER_OPTIONS: readonly FilterOption<PriceLevel>[] = [
  { value: 1, label: "Terjangkau" },
  { value: 2, label: "Menengah" },
  { value: 3, label: "Tinggi" },
];

function parseLevel<T extends number>(raw: string | null, validValues: readonly T[]): T | null {
  if (!raw) return null;
  const parsed = Number(raw);
  if (!Number.isInteger(parsed)) return null;
  const match = validValues.find((value) => value === parsed);
  return match ?? null;
}

export function parseFiltersFromSearchParams(params: Pick<URLSearchParams, "get">): CafeFilters {
  return {
    wifi: parseLevel<WifiLevel>(params.get("wifi"), [1, 2, 3]),
    outlet: parseLevel<OutletLevel>(params.get("outlet"), [1, 2]),
    noise: parseLevel<NoiseLevel>(params.get("noise"), [1, 2, 3]),
    price: parseLevel<PriceLevel>(params.get("price"), [1, 2, 3]),
  };
}

export function serializeFiltersToSearchParams(filters: CafeFilters): URLSearchParams {
  const params = new URLSearchParams();
  if (filters.wifi !== null) params.set("wifi", String(filters.wifi));
  if (filters.outlet !== null) params.set("outlet", String(filters.outlet));
  if (filters.noise !== null) params.set("noise", String(filters.noise));
  if (filters.price !== null) params.set("price", String(filters.price));
  return params;
}

export function hasActiveFilters(filters: CafeFilters): boolean {
  return (
    filters.wifi !== null ||
    filters.outlet !== null ||
    filters.noise !== null ||
    filters.price !== null
  );
}

export function filterCafes(cafes: readonly CafeSpecRow[], filters: CafeFilters): CafeSpecRow[] {
  if (!hasActiveFilters(filters)) {
    return [...cafes];
  }

  return cafes.filter((cafe) => {
    if (filters.wifi !== null && cafe.wifi_level !== filters.wifi) return false;
    if (filters.outlet !== null && cafe.outlet_level !== filters.outlet) return false;
    if (filters.noise !== null && cafe.noise_level !== filters.noise) return false;
    if (filters.price !== null && cafe.price_level !== filters.price) return false;
    return true;
  });
}
