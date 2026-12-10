"use client";

import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { useEffect, useMemo, useRef } from "react";
import { MapContainer, Marker, Popup, TileLayer, useMap } from "react-leaflet";
import {
  formatNoiseLabel,
  formatOutletLabel,
  formatPriceLabel,
  formatWifiLabel,
} from "@/lib/cafe-labels";
import type { CafeSpecRow } from "@/types/database";

const YOGYAKARTA_CENTER: [number, number] = [-7.7795, 110.3775];
const DEFAULT_ZOOM = 13;
const SELECTED_ZOOM = 15;

function createPinIcon(isSelected: boolean): L.DivIcon {
  const size = isSelected ? 22 : 14;
  const fill = isSelected ? "var(--accent)" : "var(--foreground)";
  const ring = isSelected ? "0 0 0 4px rgb(63 91 69 / 0.25)" : "0 1px 4px rgb(0 0 0 / 0.25)";

  return L.divIcon({
    className: "wfc-map-pin",
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    popupAnchor: [0, -(size / 2 + 4)],
    html: `<span style="display:block;width:${size}px;height:${size}px;border-radius:9999px;background:${fill};border:2.5px solid #faf8f5;box-shadow:${ring};transition:transform 150ms ease;"></span>`,
  });
}

interface MapViewportControllerProps {
  selectedCafe: CafeSpecRow | null;
  isVisible: boolean;
  markerRefs: React.RefObject<Map<string, L.Marker>>;
}

function MapViewportController({
  selectedCafe,
  isVisible,
  markerRefs,
}: MapViewportControllerProps) {
  const map = useMap();

  useEffect(() => {
    const container = map.getContainer();
    const observer = new ResizeObserver(() => {
      map.invalidateSize();
    });
    observer.observe(container);
    return () => observer.disconnect();
  }, [map]);

  useEffect(() => {
    if (!isVisible) return;
    const frameId = requestAnimationFrame(() => {
      map.invalidateSize();
    });
    return () => cancelAnimationFrame(frameId);
  }, [isVisible, map]);

  useEffect(() => {
    if (!selectedCafe) return;

    map.flyTo([selectedCafe.lat, selectedCafe.lng], Math.max(map.getZoom(), SELECTED_ZOOM), {
      duration: 0.45,
    });

    const marker = markerRefs.current.get(selectedCafe.id);
    if (marker) {
      marker.openPopup();
    }
  }, [selectedCafe, map, markerRefs]);

  return null;
}

export interface CafeMapProps {
  cafes: readonly CafeSpecRow[];
  selectedCafeId: string | null;
  onSelectCafe: (cafeId: string) => void;
  isVisible: boolean;
}

export default function CafeMap({ cafes, selectedCafeId, onSelectCafe, isVisible }: CafeMapProps) {
  const markerRefs = useRef<Map<string, L.Marker>>(new Map());

  const defaultIcon = useMemo(() => createPinIcon(false), []);
  const selectedIcon = useMemo(() => createPinIcon(true), []);

  const selectedCafe = useMemo(
    () => cafes.find((cafe) => cafe.id === selectedCafeId) ?? null,
    [cafes, selectedCafeId]
  );

  return (
    <MapContainer
      center={YOGYAKARTA_CENTER}
      zoom={DEFAULT_ZOOM}
      className="wfc-leaflet-container h-full w-full z-0"
      scrollWheelZoom
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <MapViewportController
        selectedCafe={selectedCafe}
        isVisible={isVisible}
        markerRefs={markerRefs}
      />
      {cafes.map((cafe) => {
        const isSelected = cafe.id === selectedCafeId;
        return (
          <Marker
            key={cafe.id}
            position={[cafe.lat, cafe.lng]}
            icon={isSelected ? selectedIcon : defaultIcon}
            zIndexOffset={isSelected ? 500 : 0}
            ref={(instance) => {
              if (instance) {
                markerRefs.current.set(cafe.id, instance);
              } else {
                markerRefs.current.delete(cafe.id);
              }
            }}
            eventHandlers={{
              click: () => onSelectCafe(cafe.id),
            }}
          >
            <Popup>
              <div className="min-w-[200px] max-w-[240px]">
                <p className="text-sm font-semibold text-foreground">{cafe.name}</p>
                <p className="mt-0.5 text-xs text-muted">{cafe.address_short}</p>
                <dl className="mt-2.5 grid grid-cols-2 gap-x-2 gap-y-1 border-t border-border pt-2 text-xs text-foreground">
                  <dt className="sr-only">Wi-Fi</dt>
                  <dd>{formatWifiLabel(cafe.wifi_level)}</dd>
                  <dt className="sr-only">Colokan</dt>
                  <dd>{formatOutletLabel(cafe.outlet_level)}</dd>
                  <dt className="sr-only">Suasana</dt>
                  <dd>{formatNoiseLabel(cafe.noise_level)}</dd>
                  <dt className="sr-only">Harga</dt>
                  <dd>{formatPriceLabel(cafe.price_level)}</dd>
                </dl>
                <p className="mt-2 text-[11px] text-muted">
                  Berdasarkan {cafe.report_count} laporan
                </p>
              </div>
            </Popup>
          </Marker>
        );
      })}
    </MapContainer>
  );
}
