"use client";

import type { LucideIcon } from "lucide-react";
import { ChevronDown, Plug, Volume2, Wallet, Wifi, X } from "lucide-react";
import {
  hasActiveFilters,
  NOISE_FILTER_OPTIONS,
  OUTLET_FILTER_OPTIONS,
  PRICE_FILTER_OPTIONS,
  WIFI_FILTER_OPTIONS,
  type CafeFilters,
  type FilterOption,
} from "@/lib/cafe-filters";

interface FilterControlDescriptor<K extends keyof CafeFilters> {
  key: K;
  label: string;
  icon: LucideIcon;
  options: readonly FilterOption<NonNullable<CafeFilters[K]>>[];
}

const FILTER_CONTROLS: readonly [
  FilterControlDescriptor<"wifi">,
  FilterControlDescriptor<"outlet">,
  FilterControlDescriptor<"noise">,
  FilterControlDescriptor<"price">,
] = [
  { key: "wifi", label: "Wi-Fi", icon: Wifi, options: WIFI_FILTER_OPTIONS },
  { key: "outlet", label: "Colokan", icon: Plug, options: OUTLET_FILTER_OPTIONS },
  { key: "noise", label: "Suasana", icon: Volume2, options: NOISE_FILTER_OPTIONS },
  { key: "price", label: "Harga", icon: Wallet, options: PRICE_FILTER_OPTIONS },
];

interface CafeFilterBarProps {
  filters: CafeFilters;
  onChange: (nextFilters: CafeFilters) => void;
  onReset: () => void;
}

function applyFilterChange(filters: CafeFilters, key: keyof CafeFilters, raw: string): CafeFilters {
  const num = raw === "" ? null : Number(raw);
  switch (key) {
    case "wifi":
      return { ...filters, wifi: num === 1 || num === 2 || num === 3 ? num : null };
    case "outlet":
      return { ...filters, outlet: num === 1 || num === 2 ? num : null };
    case "noise":
      return { ...filters, noise: num === 1 || num === 2 || num === 3 ? num : null };
    case "price":
      return { ...filters, price: num === 1 || num === 2 || num === 3 ? num : null };
  }
}

export default function CafeFilterBar({ filters, onChange, onReset }: CafeFilterBarProps) {
  const active = hasActiveFilters(filters);

  function renderSelect<K extends keyof CafeFilters>(control: FilterControlDescriptor<K>) {
    const Icon = control.icon;
    const currentValue = filters[control.key];
    const isSelected = currentValue !== null;
    const selectId = `filter-${control.key}`;

    return (
      <div key={control.key} className="relative shrink-0">
        <label htmlFor={selectId} className="sr-only">
          Filter {control.label}
        </label>
        <Icon
          className={`pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 ${
            isSelected ? "text-accent" : "text-muted"
          }`}
          strokeWidth={1.75}
          aria-hidden="true"
        />
        <select
          id={selectId}
          aria-label={`Filter ${control.label}`}
          value={currentValue === null ? "" : String(currentValue)}
          onChange={(event) =>
            onChange(applyFilterChange(filters, control.key, event.target.value))
          }
          className={`min-h-[36px] cursor-pointer appearance-none rounded-[8px] border py-1.5 pr-7 pl-7 text-xs font-medium transition-colors duration-150 focus:outline-2 focus:outline-offset-1 focus:outline-accent ${
            isSelected
              ? "border-accent bg-surface-subtle text-foreground"
              : "border-border bg-background text-foreground hover:border-muted/50"
          }`}
        >
          <option value="">{control.label}: Semua</option>
          {control.options.map((option) => (
            <option key={option.value} value={String(option.value)}>
              {control.label}: {option.label}
            </option>
          ))}
        </select>
        <ChevronDown
          className="pointer-events-none absolute top-1/2 right-2 h-3.5 w-3.5 -translate-y-1/2 text-muted"
          strokeWidth={1.75}
          aria-hidden="true"
        />
      </div>
    );
  }

  return (
    <div
      role="region"
      aria-label="Filter kafe"
      className="flex shrink-0 items-center gap-2 overflow-x-auto border-b border-border bg-surface px-4 py-2.5 md:px-6"
    >
      {FILTER_CONTROLS.map((control) => renderSelect(control))}

      {active ? (
        <button
          type="button"
          onClick={onReset}
          className="inline-flex min-h-[36px] shrink-0 items-center gap-1 rounded-[8px] border border-border bg-background px-2.5 text-xs font-medium text-muted transition-colors duration-150 hover:border-muted/50 hover:text-foreground"
        >
          <X className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
          Reset
        </button>
      ) : null}
    </div>
  );
}
