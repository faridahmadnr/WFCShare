import type { NoiseLevel, OutletLevel, PriceLevel, WifiLevel } from "@/types/database";

const WIFI_LABELS: Record<WifiLevel, string> = {
  1: "Wi-Fi lambat",
  2: "Wi-Fi cukup",
  3: "Wi-Fi kencang",
};

const OUTLET_LABELS: Record<OutletLevel, string> = {
  1: "Colokan terbatas",
  2: "Colokan banyak",
};

const NOISE_LABELS: Record<NoiseLevel, string> = {
  1: "Tenang",
  2: "Sedang",
  3: "Ramai",
};

const PRICE_LABELS: Record<PriceLevel, string> = {
  1: "Terjangkau",
  2: "Menengah",
  3: "Tinggi",
};

export function formatWifiLabel(level: WifiLevel | null): string {
  return level ? WIFI_LABELS[level] : "Wi-Fi belum ada data";
}

export function formatOutletLabel(level: OutletLevel | null): string {
  return level ? OUTLET_LABELS[level] : "Colokan belum ada data";
}

export function formatNoiseLabel(level: NoiseLevel | null): string {
  return level ? NOISE_LABELS[level] : "Suasana belum ada data";
}

export function formatPriceLabel(level: PriceLevel | null): string {
  return level ? PRICE_LABELS[level] : "Harga belum ada data";
}
