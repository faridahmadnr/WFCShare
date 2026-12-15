"use client";

import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { useEffect, useMemo } from "react";
import { MapContainer, Marker, TileLayer, Tooltip, useMap } from "react-leaflet";
import type { CafeSpecRow } from "@/types/database";

const YOGYAKARTA_CENTER: [number, number] = [-7.7795, 110.3775];
const DEFAULT_ZOOM = 13;
const SELECTED_ZOOM = 15;

function createPinIcon(isSelected: boolean): L.DivIcon {
  const size = isSelected ? 36 : 28;
  const iconSize = isSelected ? 17 : 14;
  const bg = isSelected ? "var(--accent)" : "var(--surface)";
  const fg = isSelected ? "var(--accent-foreground)" : "var(--foreground)";
  const border = isSelected ? "2px solid #faf8f5" : "1.5px solid var(--foreground)";
  const shadow = isSelected
    ? "0 0 0 4px color-mix(in srgb, var(--accent) 25%, transparent), 0 4px 10px rgb(28 27 25 / 0.22)"
    : "0 2px 6px rgb(28 27 25 / 0.18)";

  const coffeeSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="${iconSize}" height="${iconSize}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 2v2"/><path d="M14 2v2"/><path d="M16 8a1 1 0 0 1 1 1v8a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V9a1 1 0 0 1 1-1h14a4 4 0 1 1 0 8h-1"/><path d="M6 2v2"/></svg>`;

  return L.divIcon({
    className: "wfc-map-pin",
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    html: `<span style="display:flex;align-items:center;justify-content:center;width:${size}px;height:${size}px;border-radius:9999px;background:${bg};color:${fg};border:${border};box-shadow:${shadow};transition:transform 150ms ease;">${coffeeSvg}</span>`,
  });
}

interface MapViewportControllerProps {
  selectedCafe: CafeSpecRow | null;
  isVisible: boolean;
}

function MapViewportController({ selectedCafe, isVisible }: MapViewportControllerProps) {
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
  }, [selectedCafe, map]);

  return null;
}

export interface CafeMapProps {
  cafes: readonly CafeSpecRow[];
  selectedCafeId: string | null;
  onSelectCafe: (cafeId: string) => void;
  isVisible: boolean;
}

export default function CafeMap({ cafes, selectedCafeId, onSelectCafe, isVisible }: CafeMapProps) {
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
      <MapViewportController selectedCafe={selectedCafe} isVisible={isVisible} />
      {cafes.map((cafe) => {
        const isSelected = cafe.id === selectedCafeId;
        return (
          <Marker
            key={cafe.id}
            position={[cafe.lat, cafe.lng]}
            icon={isSelected ? selectedIcon : defaultIcon}
            zIndexOffset={isSelected ? 500 : 0}
            eventHandlers={{
              click: () => onSelectCafe(cafe.id),
            }}
          >
            <Tooltip direction="top" offset={[0, -16]}>
              {cafe.name}
            </Tooltip>
          </Marker>
        );
      })}
    </MapContainer>
  );
}
