import type { NoiseLevel, OutletLevel, PriceLevel, WifiLevel } from "@/types/database";

const WIFI_LABELS: Record<WifiLevel, string> = {
  1: "Wi-Fi lambat",
  2: "Wi-Fi cukup",
  3: "Wi-Fi kencang",
};

const WIFI_SHORT_LABELS: Record<WifiLevel, string> = {
  1: "Lambat",
  2: "Cukup",
  3: "Kencang",
};

const OUTLET_LABELS: Record<OutletLevel, string> = {
  1: "Colokan terbatas",
  2: "Colokan banyak",
};

const OUTLET_SHORT_LABELS: Record<OutletLevel, string> = {
  1: "Terbatas",
  2: "Banyak",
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

export function formatWifiValue(level: WifiLevel | null): string {
  return level ? WIFI_SHORT_LABELS[level] : "Belum ada data";
}

export function formatOutletLabel(level: OutletLevel | null): string {
  return level ? OUTLET_LABELS[level] : "Colokan belum ada data";
}

export function formatOutletValue(level: OutletLevel | null): string {
  return level ? OUTLET_SHORT_LABELS[level] : "Belum ada data";
}

export function formatNoiseLabel(level: NoiseLevel | null): string {
  return level ? NOISE_LABELS[level] : "Suasana belum ada data";
}

export function formatPriceLabel(level: PriceLevel | null): string {
  return level ? PRICE_LABELS[level] : "Harga belum ada data";
}

export function formatLastConfirmedText(isoDate: string, now: Date = new Date()): string {
  const confirmedAt = new Date(isoDate);
  if (Number.isNaN(confirmedAt.getTime())) {
    return "waktu konfirmasi tidak diketahui";
  }

  const diffMs = Math.max(0, now.getTime() - confirmedAt.getTime());
  const days = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (days === 0) {
    return "hari ini";
  }
  return `${days} hari lalu`;
}

export function formatTransparencyText(
  reportCount: number,
  lastConfirmedAt: string,
  now: Date = new Date()
): string {
  const confirmedText = formatLastConfirmedText(lastConfirmedAt, now);
  return `Berdasarkan ${reportCount} laporan, terakhir dikonfirmasi ${confirmedText}`;
}

export function getSafeMapsUrl(rawUrl: string): string | null {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}
