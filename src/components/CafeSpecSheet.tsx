import type { LucideIcon } from "lucide-react";
import { ExternalLink, MapPin, Plug, Volume2, Wallet, Wifi } from "lucide-react";
import {
  formatNoiseLabel,
  formatOutletValue,
  formatPriceLabel,
  formatTransparencyText,
  formatWifiValue,
  getSafeMapsUrl,
} from "@/lib/cafe-labels";
import type { CafeSpecRow } from "@/types/database";

interface SpecItem {
  label: string;
  value: string;
  icon: LucideIcon;
}

interface CafeSpecSheetProps {
  cafe: CafeSpecRow;
  headingAs?: "h1" | "h2";
}

export default function CafeSpecSheet({ cafe, headingAs = "h2" }: CafeSpecSheetProps) {
  const safeMapsUrl = getSafeMapsUrl(cafe.maps_url);
  const HeadingTag = headingAs;

  const specItems: readonly SpecItem[] = [
    { label: "Wi-Fi", value: formatWifiValue(cafe.wifi_level), icon: Wifi },
    { label: "Colokan", value: formatOutletValue(cafe.outlet_level), icon: Plug },
    { label: "Suasana", value: formatNoiseLabel(cafe.noise_level), icon: Volume2 },
    { label: "Harga", value: formatPriceLabel(cafe.price_level), icon: Wallet },
  ];

  return (
    <div>
      <HeadingTag
        className={
          headingAs === "h1"
            ? "font-serif text-2xl font-semibold tracking-tight text-foreground md:text-3xl"
            : "font-serif text-xl font-semibold tracking-tight text-foreground"
        }
      >
        {cafe.name}
      </HeadingTag>

      <p className="mt-1.5 flex items-start gap-1.5 text-sm text-muted">
        <MapPin className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
        <span>{cafe.address_short}</span>
      </p>

      <dl className="mt-4 grid grid-cols-2 gap-2.5">
        {specItems.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.label}
              className="rounded-[10px] border border-border bg-background px-3 py-2.5"
            >
              <dt className="flex items-center gap-1.5 text-[11px] font-medium tracking-[0.1em] text-muted uppercase">
                <Icon className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                {item.label}
              </dt>
              <dd className="mt-1 text-sm font-medium text-foreground">{item.value}</dd>
            </div>
          );
        })}
      </dl>

      <p className="mt-4 rounded-[8px] border border-border bg-surface-subtle px-3 py-2 text-xs text-muted">
        {formatTransparencyText(cafe.report_count, cafe.last_confirmed_at)}
      </p>

      {safeMapsUrl ? (
        <div className="mt-4">
          <a
            href={safeMapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex w-full items-center justify-center gap-2 rounded-[10px] bg-accent px-4 py-2.5 text-sm font-medium text-accent-foreground transition-opacity duration-150 hover:opacity-90"
          >
            Buka di Google Maps
            <ExternalLink className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
          </a>
        </div>
      ) : null}
    </div>
  );
}
