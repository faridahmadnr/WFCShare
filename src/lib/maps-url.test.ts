import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { isAllowedGoogleMapsUrl, parseGoogleMapsUrl } from "./maps-url";

describe("parseGoogleMapsUrl", () => {
  it("extracts exact !3d/!4d pin coordinates, hex place key, and suggested name", () => {
    const url =
      "https://www.google.com/maps/place/Awor+Coffee/@-7.786812,110.3775,17z/data=!3m1!4b1!4m6!3m5!1s0x2e7a582ef8b12345:0xABCDEF123456!8m2!3d-7.787048!4d110.378728!16s%2Fg%2F11c";
    const parsed = parseGoogleMapsUrl(url);

    assert.ok(parsed);
    assert.equal(parsed.lat, -7.787048);
    assert.equal(parsed.lng, 110.378728);
    assert.equal(parsed.googlePlaceKey, "gmap:0x2e7a582ef8b12345:0xabcdef123456");
    assert.equal(parsed.suggestedName, "Awor Coffee");
  });

  it("extracts ChIJ place id when present in !1s", () => {
    const url =
      "https://www.google.com/maps/place/Legend+Cafe/@-7.78813,110.373022,17z/data=!4m5!3m4!1sChIJN1t_tDeuEmsRUsoyG83frY4!8m2!3d-7.78813!4d110.373022";
    const parsed = parseGoogleMapsUrl(url);

    assert.ok(parsed);
    assert.equal(parsed.googlePlaceKey, "place:ChIJN1t_tDeuEmsRUsoyG83frY4");
    assert.equal(parsed.suggestedName, "Legend Cafe");
  });

  it("extracts coordinates from search query URL and normalizes coord key", () => {
    const url = "https://www.google.com/maps/search/?api=1&query=-7.784488,110.374878";
    const parsed = parseGoogleMapsUrl(url);

    assert.ok(parsed);
    assert.equal(parsed.lat, -7.784488);
    assert.equal(parsed.lng, 110.374878);
    assert.equal(parsed.googlePlaceKey, "coord:-7.78449,110.37488");
    assert.equal(parsed.suggestedName, null);
  });

  it("supports maps.google.co.id and query_place_id", () => {
    const url =
      "https://maps.google.co.id/maps/search/?api=1&query=-7.779677,110.376954&query_place_id=ChIJTestPlace123";
    const parsed = parseGoogleMapsUrl(url);

    assert.ok(parsed);
    assert.equal(parsed.googlePlaceKey, "place:ChIJTestPlace123");
  });

  it("rejects unresolved short links from pure synchronous parser", () => {
    assert.equal(parseGoogleMapsUrl("https://maps.app.goo.gl/abc123XYZ"), null);
  });

  it("rejects non-Google Maps domains and non-maps Google URLs", () => {
    assert.equal(isAllowedGoogleMapsUrl("https://example.com/maps/@-7.78,110.37,17z"), null);
    assert.equal(isAllowedGoogleMapsUrl("https://www.google.com/search?q=kafe"), null);
    assert.equal(isAllowedGoogleMapsUrl("http://127.0.0.1:3000/maps/@-7.78,110.37"), null);
    assert.equal(
      parseGoogleMapsUrl("https://www.google.com/maps/place/Invalid/@95.0,110.37"),
      null
    );
  });
});
