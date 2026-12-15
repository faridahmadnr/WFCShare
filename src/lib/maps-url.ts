export interface ParsedGoogleMapsUrl {
  lat: number;
  lng: number;
  googlePlaceKey: string;
  suggestedName: string | null;
  canonicalUrl: string;
}

const SHORT_MAPS_HOSTS = new Set(["maps.app.goo.gl", "goo.gl"]);

const FULL_MAPS_HOSTS = new Set([
  "maps.google.com",
  "maps.google.co.id",
  "www.google.com",
  "google.com",
  "www.google.co.id",
  "google.co.id",
]);

export function isShortGoogleMapsHost(hostname: string): boolean {
  return SHORT_MAPS_HOSTS.has(hostname.toLowerCase());
}

export function isAllowedGoogleMapsUrl(rawUrl: string): URL | null {
  let parsed: URL;
  try {
    parsed = new URL(rawUrl.trim());
  } catch {
    return null;
  }

  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
    return null;
  }

  const host = parsed.hostname.toLowerCase();

  if (host === "maps.app.goo.gl") {
    return parsed.pathname.length > 1 ? parsed : null;
  }

  if (host === "goo.gl") {
    return parsed.pathname.startsWith("/maps/") ? parsed : null;
  }

  if (!FULL_MAPS_HOSTS.has(host)) {
    return null;
  }

  if (!host.startsWith("maps.") && !parsed.pathname.startsWith("/maps")) {
    return null;
  }

  return parsed;
}

function isValidCoordinates(lat: number, lng: number): boolean {
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return false;
  if (lat < -90 || lat > 90 || lng < -180 || lng > 180) return false;
  if (lat === 0 && lng === 0) return false;
  return true;
}

function extractCoordinates(url: URL): { lat: number; lng: number } | null {
  const combined = `${url.pathname}${url.search}${url.hash}`;

  // Prioritas 1: koordinat pin tempat di segmen data (!3d<lat>!4d<lng>)
  const dataMatches = Array.from(combined.matchAll(/!3d(-?\d+(?:\.\d+)?)!4d(-?\d+(?:\.\d+)?)/g));
  const lastDataMatch = dataMatches.at(-1);
  if (lastDataMatch?.[1] && lastDataMatch[2]) {
    const lat = Number(lastDataMatch[1]);
    const lng = Number(lastDataMatch[2]);
    if (isValidCoordinates(lat, lng)) {
      return { lat, lng };
    }
  }

  // Prioritas 2: koordinat viewport /@lat,lng
  const atMatch = url.pathname.match(/@(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/);
  if (atMatch?.[1] && atMatch[2]) {
    const lat = Number(atMatch[1]);
    const lng = Number(atMatch[2]);
    if (isValidCoordinates(lat, lng)) {
      return { lat, lng };
    }
  }

  // Prioritas 3: parameter query q, query, atau ll
  for (const paramName of ["q", "query", "ll"]) {
    const value = url.searchParams.get(paramName);
    if (!value) continue;
    const coordMatch = value.trim().match(/^(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)$/);
    if (coordMatch?.[1] && coordMatch[2]) {
      const lat = Number(coordMatch[1]);
      const lng = Number(coordMatch[2]);
      if (isValidCoordinates(lat, lng)) {
        return { lat, lng };
      }
    }
  }

  return null;
}

function extractPlaceKey(url: URL, lat: number, lng: number): string {
  const queryPlaceId = url.searchParams.get("query_place_id")?.trim();
  if (queryPlaceId) {
    return `place:${queryPlaceId}`;
  }

  const combined = `${url.pathname}${url.search}`;

  const hexPlaceMatch = combined.match(/!1s(0x[0-9a-fA-F]+:0x[0-9a-fA-F]+)/);
  if (hexPlaceMatch?.[1]) {
    return `gmap:${hexPlaceMatch[1].toLowerCase()}`;
  }

  const chijMatch = combined.match(/!1s(ChIJ[A-Za-z0-9_-]+)/);
  if (chijMatch?.[1]) {
    return `place:${chijMatch[1]}`;
  }

  const ftid = url.searchParams.get("ftid")?.trim();
  if (ftid) {
    return `ftid:${ftid}`;
  }

  const cid = url.searchParams.get("cid")?.trim();
  if (cid) {
    return `cid:${cid}`;
  }

  return `coord:${lat.toFixed(5)},${lng.toFixed(5)}`;
}

function extractSuggestedName(url: URL): string | null {
  const match = url.pathname.match(/\/maps\/place\/([^/]+)/);
  if (!match?.[1]) return null;

  try {
    const decoded = decodeURIComponent(match[1].replaceAll("+", " ")).trim();
    if (!decoded || /^-?\d+(?:\.\d+)?,\s*-?\d+(?:\.\d+)?$/.test(decoded)) {
      return null;
    }
    return decoded;
  } catch {
    return null;
  }
}

export function parseGoogleMapsUrl(rawUrl: string): ParsedGoogleMapsUrl | null {
  const url = isAllowedGoogleMapsUrl(rawUrl);
  if (!url || isShortGoogleMapsHost(url.hostname)) {
    return null;
  }

  const coords = extractCoordinates(url);
  if (!coords) {
    return null;
  }

  const lat = Number(coords.lat.toFixed(6));
  const lng = Number(coords.lng.toFixed(6));
  const googlePlaceKey = extractPlaceKey(url, lat, lng);
  const suggestedName = extractSuggestedName(url);

  const canonical = new URL(url.toString());
  canonical.protocol = "https:";

  return {
    lat,
    lng,
    googlePlaceKey,
    suggestedName,
    canonicalUrl: canonical.toString(),
  };
}
