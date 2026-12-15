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
  const size = isSelected ? 22 : 14;
  const fill = isSelected ? "var(--accent)" : "var(--foreground)";
  const ring = isSelected
    ? "0 0 0 4px color-mix(in srgb, var(--accent) 25%, transparent)"
    : "0 1px 4px rgb(0 0 0 / 0.25)";

  return L.divIcon({
    className: "wfc-map-pin",
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    html: `<span style="display:block;width:${size}px;height:${size}px;border-radius:9999px;background:${fill};border:2.5px solid #faf8f5;box-shadow:${ring};transition:transform 150ms ease;"></span>`,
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
            <Tooltip direction="top" offset={[0, -8]}>
              {cafe.name}
            </Tooltip>
          </Marker>
        );
      })}
    </MapContainer>
  );
}
