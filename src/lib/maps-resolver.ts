import {
  isAllowedGoogleMapsUrl,
  isShortGoogleMapsHost,
  parseGoogleMapsUrl,
  type ParsedGoogleMapsUrl,
} from "@/lib/maps-url";

const MAX_REDIRECTS = 5;
const RESOLVE_TIMEOUT_MS = 6000;

export type ResolveMapsUrlResult =
  { ok: true; data: ParsedGoogleMapsUrl } | { ok: false; error: string };

export async function resolveAndParseGoogleMapsUrl(rawUrl: string): Promise<ResolveMapsUrlResult> {
  const initialUrl = isAllowedGoogleMapsUrl(rawUrl);
  if (!initialUrl) {
    return {
      ok: false,
      error:
        "Tempelkan link Google Maps yang valid (misalnya google.com/maps atau maps.app.goo.gl).",
    };
  }

  let currentUrl = initialUrl;

  if (isShortGoogleMapsHost(currentUrl.hostname)) {
    for (let step = 0; step < MAX_REDIRECTS; step++) {
      let response: Response;
      try {
        response = await fetch(currentUrl.toString(), {
          method: "GET",
          redirect: "manual",
          signal: AbortSignal.timeout(RESOLVE_TIMEOUT_MS),
          headers: {
            "User-Agent": "WFCShare-LinkResolver/1.0",
          },
        });
      } catch {
        return {
          ok: false,
          error: "Gagal membuka link pendek Google Maps. Coba salin URL panjang dari browser.",
        };
      }

      // Hanya membaca header Location untuk mengikuti redirect, tanpa mengunduh atau scraping HTML.
      const location = response.headers.get("location");
      await response.body?.cancel();

      if (response.status >= 300 && response.status < 400 && location) {
        let nextCandidate: URL;
        try {
          nextCandidate = new URL(location, currentUrl);
        } catch {
          return { ok: false, error: "Link redirect Google Maps tidak valid." };
        }

        const validatedNext = isAllowedGoogleMapsUrl(nextCandidate.toString());
        if (!validatedNext) {
          return {
            ok: false,
            error: "Link tidak mengarah ke domain Google Maps yang valid.",
          };
        }

        currentUrl = validatedNext;
        if (!isShortGoogleMapsHost(currentUrl.hostname)) {
          break;
        }
        continue;
      }

      break;
    }
  }

  const parsed = parseGoogleMapsUrl(currentUrl.toString());
  if (!parsed) {
    return {
      ok: false,
      error:
        "Koordinat lokasi tidak ditemukan di link tersebut. Pastikan link mengarah ke pin tempat di Google Maps.",
    };
  }

  return { ok: true, data: parsed };
}
