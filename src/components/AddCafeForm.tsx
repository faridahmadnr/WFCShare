"use client";

import Link from "next/link";
import { useState } from "react";
import type { LucideIcon } from "lucide-react";
import {
  AlertCircle,
  CheckCircle2,
  Link2,
  MapPin,
  Plug,
  Volume2,
  Wallet,
  Wifi,
} from "lucide-react";
import {
  NOISE_FILTER_OPTIONS,
  OUTLET_FILTER_OPTIONS,
  PRICE_FILTER_OPTIONS,
  WIFI_FILTER_OPTIONS,
  type FilterOption,
} from "@/lib/cafe-filters";
import type { ParsedGoogleMapsUrl } from "@/lib/maps-url";
import type { NoiseLevel, OutletLevel, PriceLevel, WifiLevel } from "@/types/database";

interface SpecSelection {
  wifiLevel: WifiLevel | null;
  outletLevel: OutletLevel | null;
  noiseLevel: NoiseLevel | null;
  priceLevel: PriceLevel | null;
}

const INITIAL_SELECTION: SpecSelection = {
  wifiLevel: null,
  outletLevel: null,
  noiseLevel: null,
  priceLevel: null,
};

interface SpecGroupDescriptor<K extends keyof SpecSelection> {
  key: K;
  label: string;
  icon: LucideIcon;
  options: readonly FilterOption<NonNullable<SpecSelection[K]>>[];
}

const SPEC_GROUPS: readonly [
  SpecGroupDescriptor<"wifiLevel">,
  SpecGroupDescriptor<"outletLevel">,
  SpecGroupDescriptor<"noiseLevel">,
  SpecGroupDescriptor<"priceLevel">,
] = [
  { key: "wifiLevel", label: "Kecepatan Wi-Fi", icon: Wifi, options: WIFI_FILTER_OPTIONS },
  { key: "outletLevel", label: "Ketersediaan colokan", icon: Plug, options: OUTLET_FILTER_OPTIONS },
  { key: "noiseLevel", label: "Suasana ruangan", icon: Volume2, options: NOISE_FILTER_OPTIONS },
  { key: "priceLevel", label: "Kisaran harga", icon: Wallet, options: PRICE_FILTER_OPTIONS },
];

interface ParseLinkResponse {
  parsed?: ParsedGoogleMapsUrl;
  error?: string;
}

interface SubmitCafeResponse {
  cafe?: {
    id: string;
    name: string;
    status: string;
  };
  error?: string;
}

export default function AddCafeForm() {
  const [mapsUrl, setMapsUrl] = useState("");
  const [parsedLink, setParsedLink] = useState<ParsedGoogleMapsUrl | null>(null);
  const [name, setName] = useState("");
  const [addressShort, setAddressShort] = useState("");
  const [specs, setSpecs] = useState<SpecSelection>(INITIAL_SELECTION);

  const [isCheckingLink, setIsCheckingLink] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [submittedCafeName, setSubmittedCafeName] = useState<string | null>(null);

  async function handleCheckLink(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);
    setIsCheckingLink(true);

    try {
      const response = await fetch("/api/cafes/parse-link", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mapsUrl }),
      });

      const payload = (await response.json()) as ParseLinkResponse;
      if (!response.ok || !payload.parsed) {
        setErrorMessage(payload.error ?? "Gagal memproses link Google Maps.");
        return;
      }

      setParsedLink(payload.parsed);
      setMapsUrl(payload.parsed.canonicalUrl);
      if (payload.parsed.suggestedName && !name.trim()) {
        setName(payload.parsed.suggestedName);
      }
    } catch {
      setErrorMessage("Koneksi terputus saat mengecek link. Silakan coba lagi.");
    } finally {
      setIsCheckingLink(false);
    }
  }

  async function handleSubmitCafe(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!parsedLink) return;

    if (!specs.wifiLevel || !specs.outletLevel || !specs.noiseLevel || !specs.priceLevel) {
      setErrorMessage("Pilih semua empat spesifikasi terlebih dahulu.");
      return;
    }

    setErrorMessage(null);
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/cafes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mapsUrl: parsedLink.canonicalUrl,
          name,
          addressShort,
          wifiLevel: specs.wifiLevel,
          outletLevel: specs.outletLevel,
          noiseLevel: specs.noiseLevel,
          priceLevel: specs.priceLevel,
        }),
      });

      const payload = (await response.json()) as SubmitCafeResponse;
      if (!response.ok || !payload.cafe) {
        setErrorMessage(payload.error ?? "Gagal mengirim data kafe.");
        return;
      }

      setSubmittedCafeName(payload.cafe.name);
    } catch {
      setErrorMessage("Koneksi terputus saat menyimpan kafe. Silakan coba lagi.");
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleResetForm() {
    setMapsUrl("");
    setParsedLink(null);
    setName("");
    setAddressShort("");
    setSpecs(INITIAL_SELECTION);
    setErrorMessage(null);
    setSubmittedCafeName(null);
  }

  function renderSpecGroup<K extends keyof SpecSelection>(group: SpecGroupDescriptor<K>) {
    const Icon = group.icon;
    const selectedValue = specs[group.key];

    return (
      <fieldset key={group.key} className="space-y-2">
        <legend className="flex items-center gap-1.5 text-xs font-medium tracking-[0.06em] text-muted uppercase">
          <Icon className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
          {group.label}
        </legend>
        <div className={`grid gap-2 ${group.options.length === 2 ? "grid-cols-2" : "grid-cols-3"}`}>
          {group.options.map((option) => {
            const isSelected = selectedValue === option.value;
            return (
              <button
                key={option.value}
                type="button"
                aria-pressed={isSelected}
                onClick={() =>
                  setSpecs((prev) => ({
                    ...prev,
                    [group.key]: option.value,
                  }))
                }
                className={`min-h-[42px] rounded-[8px] border px-3 py-2 text-xs font-medium transition-colors duration-150 ${
                  isSelected
                    ? "border-accent bg-accent text-accent-foreground"
                    : "border-border bg-background text-foreground hover:bg-surface-subtle"
                }`}
              >
                {option.label}
              </button>
            );
          })}
        </div>
      </fieldset>
    );
  }

  if (submittedCafeName) {
    return (
      <div className="rounded-[12px] border border-border bg-surface p-6">
        <div className="flex items-start gap-3">
          <CheckCircle2
            className="mt-0.5 h-5 w-5 shrink-0 text-accent"
            strokeWidth={1.75}
            aria-hidden="true"
          />
          <div>
            <h2 className="font-serif text-xl font-semibold text-foreground">
              Pengajuan kafe terkirim
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              <strong className="font-medium text-foreground">{submittedCafeName}</strong> sudah
              disimpan dengan status menunggu tinjauan admin sebelum tampil di peta publik.
            </p>
            <div className="mt-5 flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={handleResetForm}
                className="rounded-[10px] border border-border bg-background px-4 py-2.5 text-xs font-medium text-foreground transition-colors duration-150 hover:bg-surface-subtle"
              >
                Tambah kafe lain
              </button>
              <Link
                href="/"
                className="rounded-[10px] bg-accent px-4 py-2.5 text-xs font-medium text-accent-foreground transition-opacity duration-150 hover:opacity-90"
              >
                Kembali ke peta
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {errorMessage ? (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-[10px] border border-border bg-surface-subtle px-3.5 py-3 text-xs leading-relaxed text-foreground"
        >
          <AlertCircle
            className="mt-0.5 h-4 w-4 shrink-0 text-muted"
            strokeWidth={1.75}
            aria-hidden="true"
          />
          <span>{errorMessage}</span>
        </div>
      ) : null}

      {!parsedLink ? (
        <form
          onSubmit={handleCheckLink}
          className="space-y-4 rounded-[12px] border border-border bg-surface p-5 md:p-6"
        >
          <div>
            <label
              htmlFor="maps-url"
              className="flex items-center gap-1.5 text-xs font-medium tracking-[0.06em] text-muted uppercase"
            >
              <Link2 className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
              Link Google Maps
            </label>
            <input
              id="maps-url"
              type="url"
              required
              value={mapsUrl}
              onChange={(event) => setMapsUrl(event.target.value)}
              placeholder="https://maps.app.goo.gl/... atau https://www.google.com/maps/place/..."
              className="mt-2 w-full rounded-[8px] border border-border bg-background px-3 py-2.5 text-sm text-foreground placeholder:text-muted/70 focus:border-accent focus:outline-none"
            />
            <p className="mt-2 text-xs leading-relaxed text-muted">
              Buka tempat di Google Maps, pilih Bagikan lalu Salin link, dan tempel di sini. Server
              akan mengecek koordinat serta duplikat secara otomatis.
            </p>
          </div>

          <button
            type="submit"
            disabled={isCheckingLink}
            className="w-full rounded-[10px] bg-accent px-4 py-2.5 text-sm font-medium text-accent-foreground transition-opacity duration-150 hover:opacity-90 disabled:opacity-60"
          >
            {isCheckingLink ? "Mengecek link dan duplikat..." : "Cek link Google Maps"}
          </button>
        </form>
      ) : (
        <form
          onSubmit={handleSubmitCafe}
          className="space-y-5 rounded-[12px] border border-border bg-surface p-5 md:p-6"
        >
          <div className="flex items-center justify-between gap-3 rounded-[8px] border border-border bg-surface-subtle px-3 py-2.5 text-xs">
            <div className="flex items-center gap-2 text-foreground">
              <MapPin
                className="h-4 w-4 shrink-0 text-accent"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <span>
                Koordinat terdeteksi: {parsedLink.lat}, {parsedLink.lng}
              </span>
            </div>
            <button
              type="button"
              onClick={() => {
                setParsedLink(null);
                setErrorMessage(null);
              }}
              className="shrink-0 font-medium text-accent hover:underline"
            >
              Ganti link
            </button>
          </div>

          <div className="space-y-3.5">
            <div>
              <label
                htmlFor="cafe-name"
                className="block text-xs font-medium tracking-[0.06em] text-muted uppercase"
              >
                Nama kafe
              </label>
              <input
                id="cafe-name"
                type="text"
                required
                minLength={2}
                maxLength={100}
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Contoh: Melu Cafe"
                className="mt-1.5 w-full rounded-[8px] border border-border bg-background px-3 py-2.5 text-sm text-foreground placeholder:text-muted/70 focus:border-accent focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="cafe-address"
                className="block text-xs font-medium tracking-[0.06em] text-muted uppercase"
              >
                Alamat singkat
              </label>
              <input
                id="cafe-address"
                type="text"
                required
                minLength={5}
                maxLength={180}
                value={addressShort}
                onChange={(event) => setAddressShort(event.target.value)}
                placeholder="Contoh: Jl. Suroto, Kotabaru, Yogyakarta"
                className="mt-1.5 w-full rounded-[8px] border border-border bg-background px-3 py-2.5 text-sm text-foreground placeholder:text-muted/70 focus:border-accent focus:outline-none"
              />
            </div>
          </div>

          <div className="space-y-4 border-t border-border pt-4">
            {SPEC_GROUPS.map((group) => renderSpecGroup(group))}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-[10px] bg-accent px-4 py-2.5 text-sm font-medium text-accent-foreground transition-opacity duration-150 hover:opacity-90 disabled:opacity-60"
          >
            {isSubmitting ? "Mengirim..." : "Kirim pengajuan kafe"}
          </button>
        </form>
      )}
    </div>
  );
}
