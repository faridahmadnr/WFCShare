"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, CheckCircle2, ExternalLink, MapPin, Save, X } from "lucide-react";
import type { PendingCafeItem } from "@/lib/admin";
import {
  formatNoiseLabel,
  formatOutletLabel,
  formatPriceLabel,
  formatWifiLabel,
  getSafeMapsUrl,
} from "@/lib/cafe-labels";

interface AdminQueueProps {
  initialItems: readonly PendingCafeItem[];
}

interface ModerateResponse {
  cafe?: {
    id: string;
    name: string;
    address_short: string;
    status: string;
  };
  error?: string;
}

interface AdminCafeCardProps {
  item: PendingCafeItem;
  onRemoved: (id: string, message: string) => void;
}

function AdminCafeCard({ item, onRemoved }: AdminCafeCardProps) {
  const [name, setName] = useState(item.name);
  const [addressShort, setAddressShort] = useState(item.addressShort);
  const [rejectionReason, setRejectionReason] = useState("");
  const [isBusy, setIsBusy] = useState(false);
  const [cardMessage, setCardMessage] = useState<string | null>(null);
  const [cardError, setCardError] = useState<string | null>(null);

  const safeMapsUrl = getSafeMapsUrl(item.mapsUrl);

  async function runAction(action: "approve" | "reject" | "edit") {
    setIsBusy(true);
    setCardError(null);
    setCardMessage(null);

    try {
      const response = await fetch(`/api/admin/cafes/${item.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action,
          name,
          addressShort,
          rejectionReason,
        }),
      });

      const payload = (await response.json()) as ModerateResponse;
      if (!response.ok || !payload.cafe) {
        setCardError(payload.error ?? "Gagal memproses aksi moderasi.");
        return;
      }

      if (action === "approve") {
        onRemoved(item.id, `${payload.cafe.name} disetujui dan langsung tampil di peta publik.`);
      } else if (action === "reject") {
        onRemoved(item.id, `${payload.cafe.name} ditolak.`);
      } else {
        setName(payload.cafe.name);
        setAddressShort(payload.cafe.address_short);
        setCardMessage("Perubahan info dasar tersimpan.");
      }
    } catch {
      setCardError("Koneksi terputus saat menyimpan perubahan.");
    } finally {
      setIsBusy(false);
    }
  }

  return (
    <article className="space-y-4 rounded-[12px] border border-border bg-surface p-5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="space-y-1">
          <p className="text-xs text-muted">
            Diajukan oleh{" "}
            <strong className="font-medium text-foreground">{item.submitterName}</strong>
          </p>
          <p className="flex items-center gap-1.5 text-xs text-muted">
            <MapPin className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
            <span>
              {item.lat}, {item.lng}
            </span>
          </p>
        </div>

        {safeMapsUrl ? (
          <a
            href={safeMapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-[8px] border border-border bg-background px-3 py-1.5 text-xs font-medium text-foreground transition-colors duration-150 hover:bg-surface-subtle"
          >
            Buka di Google Maps
            <ExternalLink
              className="h-3.5 w-3.5 text-muted"
              strokeWidth={1.75}
              aria-hidden="true"
            />
          </a>
        ) : null}
      </div>

      {item.initialReport ? (
        <div className="flex flex-wrap gap-2 rounded-[8px] border border-border bg-surface-subtle px-3 py-2 text-xs text-foreground">
          <span>{formatWifiLabel(item.initialReport.wifiLevel)}</span>
          <span className="text-muted">·</span>
          <span>{formatOutletLabel(item.initialReport.outletLevel)}</span>
          <span className="text-muted">·</span>
          <span>Suasana {formatNoiseLabel(item.initialReport.noiseLevel).toLowerCase()}</span>
          <span className="text-muted">·</span>
          <span>Harga {formatPriceLabel(item.initialReport.priceLevel).toLowerCase()}</span>
        </div>
      ) : null}

      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label
            htmlFor={`name-${item.id}`}
            className="block text-[11px] font-medium tracking-[0.06em] text-muted uppercase"
          >
            Nama kafe
          </label>
          <input
            id={`name-${item.id}`}
            type="text"
            value={name}
            onChange={(event) => setName(event.target.value)}
            disabled={isBusy}
            className="mt-1 w-full rounded-[8px] border border-border bg-background px-3 py-2 text-sm text-foreground focus:border-accent focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor={`address-${item.id}`}
            className="block text-[11px] font-medium tracking-[0.06em] text-muted uppercase"
          >
            Alamat singkat
          </label>
          <input
            id={`address-${item.id}`}
            type="text"
            value={addressShort}
            onChange={(event) => setAddressShort(event.target.value)}
            disabled={isBusy}
            className="mt-1 w-full rounded-[8px] border border-border bg-background px-3 py-2 text-sm text-foreground focus:border-accent focus:outline-none"
          />
        </div>
      </div>

      <div>
        <label
          htmlFor={`reason-${item.id}`}
          className="block text-[11px] font-medium tracking-[0.06em] text-muted uppercase"
        >
          Alasan penolakan (opsional)
        </label>
        <input
          id={`reason-${item.id}`}
          type="text"
          value={rejectionReason}
          onChange={(event) => setRejectionReason(event.target.value)}
          disabled={isBusy}
          placeholder="Isi jika menolak, misalnya lokasi bukan kafe atau di luar area"
          className="mt-1 w-full rounded-[8px] border border-border bg-background px-3 py-2 text-xs text-foreground placeholder:text-muted/70 focus:border-accent focus:outline-none"
        />
      </div>

      {cardError ? (
        <p role="alert" className="text-xs text-foreground">
          {cardError}
        </p>
      ) : null}
      {cardMessage ? <p className="text-xs text-accent">{cardMessage}</p> : null}

      <div className="flex flex-wrap items-center gap-2 pt-1">
        <button
          type="button"
          onClick={() => runAction("approve")}
          disabled={isBusy}
          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-[8px] bg-accent px-3.5 py-2 text-xs font-medium text-accent-foreground transition-opacity duration-150 hover:opacity-90 disabled:opacity-60"
        >
          <Check className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
          Approve &amp; Tampilkan
        </button>

        <button
          type="button"
          onClick={() => runAction("edit")}
          disabled={isBusy}
          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-[8px] border border-border bg-background px-3 py-2 text-xs font-medium text-foreground transition-colors duration-150 hover:bg-surface-subtle disabled:opacity-60"
        >
          <Save className="h-3.5 w-3.5 text-muted" strokeWidth={1.75} aria-hidden="true" />
          Simpan info
        </button>

        <button
          type="button"
          onClick={() => runAction("reject")}
          disabled={isBusy}
          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-[8px] border border-border bg-background px-3 py-2 text-xs font-medium text-muted transition-colors duration-150 hover:bg-surface-subtle hover:text-foreground disabled:opacity-60"
        >
          <X className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
          Tolak
        </button>
      </div>
    </article>
  );
}

export default function AdminQueue({ initialItems }: AdminQueueProps) {
  const router = useRouter();
  const [items, setItems] = useState<readonly PendingCafeItem[]>(initialItems);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);

  function handleRemoved(id: string, message: string) {
    setItems((prev) => prev.filter((item) => item.id !== id));
    setStatusNotice(message);
    router.refresh();
  }

  return (
    <div className="space-y-4">
      {statusNotice ? (
        <div
          role="status"
          className="flex items-center justify-between gap-3 rounded-[10px] border border-border bg-surface-subtle px-4 py-2.5 text-xs text-foreground"
        >
          <span className="flex items-center gap-2">
            <CheckCircle2
              className="h-4 w-4 shrink-0 text-accent"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            {statusNotice}
          </span>
          <button
            type="button"
            onClick={() => setStatusNotice(null)}
            aria-label="Tutup notifikasi"
            className="rounded p-1 text-muted hover:text-foreground"
          >
            <X className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
          </button>
        </div>
      ) : null}

      {items.length === 0 ? (
        <div className="rounded-[12px] border border-border bg-surface p-6 text-sm text-muted">
          Tidak ada kafe berstatus pending saat ini. Semua pengajuan sudah ditinjau.
        </div>
      ) : (
        <div className="space-y-4">
          {items.map((item) => (
            <AdminCafeCard key={item.id} item={item} onRemoved={handleRemoved} />
          ))}
        </div>
      )}
    </div>
  );
}
