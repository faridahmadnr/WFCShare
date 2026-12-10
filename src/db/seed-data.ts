import type { CafeStatus, NoiseLevel, OutletLevel, PriceLevel, WifiLevel } from "@/types/database";

export interface SeedReportInput {
  contributorIndex: 0 | 1 | 2;
  wifiLevel: WifiLevel;
  outletLevel: OutletLevel;
  noiseLevel: NoiseLevel;
  priceLevel: PriceLevel;
}

export interface SeedCafeInput {
  name: string;
  addressShort: string;
  lat: number;
  lng: number;
  googlePlaceKey: string;
  mapsUrl: string;
  status: CafeStatus;
  reports: readonly SeedReportInput[];
}

function buildMapsSearchUrl(name: string, lat: number, lng: number): string {
  const query = encodeURIComponent(`${name} Yogyakarta`);
  return `https://www.google.com/maps/search/?api=1&query=${query}&center=${lat},${lng}`;
}

export const SEED_CAFES: readonly SeedCafeInput[] = [
  {
    name: "Legend Cafe",
    addressShort: "Jl. Yos Sudarso, Kotabaru, Yogyakarta",
    lat: -7.78813,
    lng: 110.373022,
    googlePlaceKey: "seed-yogya-legend-cafe",
    mapsUrl: buildMapsSearchUrl("Legend Cafe", -7.78813, 110.373022),
    status: "approved",
    reports: [
      { contributorIndex: 0, wifiLevel: 2, outletLevel: 2, noiseLevel: 2, priceLevel: 2 },
      { contributorIndex: 1, wifiLevel: 2, outletLevel: 2, noiseLevel: 3, priceLevel: 2 },
      { contributorIndex: 2, wifiLevel: 3, outletLevel: 2, noiseLevel: 2, priceLevel: 2 },
    ],
  },
  {
    name: "Melu Cafe",
    addressShort: "Jl. Suroto, Kotabaru, Yogyakarta",
    lat: -7.784488,
    lng: 110.374878,
    googlePlaceKey: "seed-yogya-melu-cafe",
    mapsUrl: buildMapsSearchUrl("Melu Cafe", -7.784488, 110.374878),
    status: "approved",
    reports: [
      { contributorIndex: 0, wifiLevel: 3, outletLevel: 2, noiseLevel: 1, priceLevel: 2 },
      { contributorIndex: 1, wifiLevel: 3, outletLevel: 2, noiseLevel: 1, priceLevel: 2 },
      { contributorIndex: 2, wifiLevel: 2, outletLevel: 2, noiseLevel: 2, priceLevel: 3 },
      { contributorIndex: 0, wifiLevel: 3, outletLevel: 1, noiseLevel: 1, priceLevel: 2 },
    ],
  },
  {
    name: "Jeeva Cafe",
    addressShort: "Jl. Suhartono, Kotabaru, Yogyakarta",
    lat: -7.78481,
    lng: 110.375394,
    googlePlaceKey: "seed-yogya-jeeva-cafe",
    mapsUrl: buildMapsSearchUrl("Jeeva Cafe", -7.78481, 110.375394),
    status: "approved",
    reports: [
      { contributorIndex: 0, wifiLevel: 3, outletLevel: 2, noiseLevel: 1, priceLevel: 2 },
      { contributorIndex: 1, wifiLevel: 2, outletLevel: 2, noiseLevel: 1, priceLevel: 2 },
      { contributorIndex: 2, wifiLevel: 3, outletLevel: 2, noiseLevel: 2, priceLevel: 2 },
    ],
  },
  {
    name: "Silol Cafe",
    addressShort: "Jl. Suroto, Kotabaru, Yogyakarta",
    lat: -7.784316,
    lng: 110.374654,
    googlePlaceKey: "seed-yogya-silol-cafe",
    mapsUrl: buildMapsSearchUrl("Silol Cafe", -7.784316, 110.374654),
    status: "approved",
    reports: [
      { contributorIndex: 0, wifiLevel: 2, outletLevel: 2, noiseLevel: 3, priceLevel: 2 },
      { contributorIndex: 1, wifiLevel: 3, outletLevel: 2, noiseLevel: 3, priceLevel: 2 },
      { contributorIndex: 2, wifiLevel: 2, outletLevel: 2, noiseLevel: 2, priceLevel: 2 },
      { contributorIndex: 0, wifiLevel: 2, outletLevel: 2, noiseLevel: 3, priceLevel: 2 },
    ],
  },
  {
    name: "Simetri Cafe",
    addressShort: "Jl. Sabirin, Kotabaru, Yogyakarta",
    lat: -7.784254,
    lng: 110.374248,
    googlePlaceKey: "seed-yogya-simetri-cafe",
    mapsUrl: buildMapsSearchUrl("Simetri Cafe", -7.784254, 110.374248),
    status: "approved",
    reports: [
      { contributorIndex: 0, wifiLevel: 3, outletLevel: 2, noiseLevel: 1, priceLevel: 3 },
      { contributorIndex: 1, wifiLevel: 3, outletLevel: 2, noiseLevel: 2, priceLevel: 3 },
      { contributorIndex: 2, wifiLevel: 3, outletLevel: 1, noiseLevel: 1, priceLevel: 2 },
    ],
  },
  {
    name: "Kopi Bule",
    addressShort: "Jl. Supadi, Kotabaru, Yogyakarta",
    lat: -7.785142,
    lng: 110.373599,
    googlePlaceKey: "seed-yogya-kopi-bule",
    mapsUrl: buildMapsSearchUrl("Kopi Bule", -7.785142, 110.373599),
    status: "approved",
    reports: [
      { contributorIndex: 0, wifiLevel: 2, outletLevel: 1, noiseLevel: 2, priceLevel: 1 },
      { contributorIndex: 1, wifiLevel: 2, outletLevel: 1, noiseLevel: 2, priceLevel: 1 },
      { contributorIndex: 2, wifiLevel: 1, outletLevel: 2, noiseLevel: 2, priceLevel: 1 },
    ],
  },
  {
    name: "Kopi Kemarin",
    addressShort: "Jl. Ngadikan, Kotabaru, Yogyakarta",
    lat: -7.787066,
    lng: 110.372204,
    googlePlaceKey: "seed-yogya-kopi-kemarin",
    mapsUrl: buildMapsSearchUrl("Kopi Kemarin", -7.787066, 110.372204),
    status: "approved",
    reports: [
      { contributorIndex: 0, wifiLevel: 3, outletLevel: 2, noiseLevel: 1, priceLevel: 2 },
      { contributorIndex: 1, wifiLevel: 3, outletLevel: 2, noiseLevel: 1, priceLevel: 2 },
      { contributorIndex: 2, wifiLevel: 2, outletLevel: 2, noiseLevel: 1, priceLevel: 1 },
    ],
  },
  {
    name: "Awor Cafe",
    addressShort: "Jl. Kusbini, Klitren, Yogyakarta",
    lat: -7.787048,
    lng: 110.378728,
    googlePlaceKey: "seed-yogya-awor-cafe",
    mapsUrl: buildMapsSearchUrl("Awor Cafe", -7.787048, 110.378728),
    status: "approved",
    reports: [
      { contributorIndex: 0, wifiLevel: 3, outletLevel: 2, noiseLevel: 2, priceLevel: 2 },
      { contributorIndex: 1, wifiLevel: 3, outletLevel: 2, noiseLevel: 2, priceLevel: 2 },
      { contributorIndex: 2, wifiLevel: 3, outletLevel: 2, noiseLevel: 1, priceLevel: 2 },
    ],
  },
  {
    name: "Threesna Cafe",
    addressShort: "Jl. Kusbini, Klitren, Yogyakarta",
    lat: -7.78753,
    lng: 110.37984,
    googlePlaceKey: "seed-yogya-threesna-cafe",
    mapsUrl: buildMapsSearchUrl("Threesna Cafe", -7.78753, 110.37984),
    status: "approved",
    reports: [
      { contributorIndex: 0, wifiLevel: 2, outletLevel: 2, noiseLevel: 2, priceLevel: 1 },
      { contributorIndex: 1, wifiLevel: 2, outletLevel: 1, noiseLevel: 2, priceLevel: 1 },
      { contributorIndex: 2, wifiLevel: 2, outletLevel: 2, noiseLevel: 1, priceLevel: 1 },
    ],
  },
  {
    name: "Loko Cafe",
    addressShort: "Jl. Lempuyangan, Bausasran, Yogyakarta",
    lat: -7.790261,
    lng: 110.375423,
    googlePlaceKey: "seed-yogya-loko-cafe",
    mapsUrl: buildMapsSearchUrl("Loko Cafe", -7.790261, 110.375423),
    status: "approved",
    reports: [
      { contributorIndex: 0, wifiLevel: 2, outletLevel: 1, noiseLevel: 3, priceLevel: 2 },
      { contributorIndex: 1, wifiLevel: 1, outletLevel: 1, noiseLevel: 3, priceLevel: 2 },
      { contributorIndex: 2, wifiLevel: 2, outletLevel: 2, noiseLevel: 2, priceLevel: 2 },
    ],
  },
  {
    name: "Domore Cafe",
    addressShort: "Jl. Kartini, Terban, Yogyakarta",
    lat: -7.779677,
    lng: 110.376954,
    googlePlaceKey: "seed-yogya-domore-cafe",
    mapsUrl: buildMapsSearchUrl("Domore Cafe", -7.779677, 110.376954),
    status: "approved",
    reports: [
      { contributorIndex: 0, wifiLevel: 3, outletLevel: 2, noiseLevel: 1, priceLevel: 2 },
      { contributorIndex: 1, wifiLevel: 2, outletLevel: 2, noiseLevel: 1, priceLevel: 2 },
      { contributorIndex: 2, wifiLevel: 3, outletLevel: 2, noiseLevel: 2, priceLevel: 2 },
    ],
  },
  {
    name: "Omah Mapan Coworking Space & Cafe",
    addressShort: "Jl. Prof. DR. Soepomo Sh No.55, Warungboto, Yogyakarta",
    lat: -7.80686,
    lng: 110.390086,
    googlePlaceKey: "seed-yogya-omah-mapan",
    mapsUrl: buildMapsSearchUrl("Omah Mapan Coworking Space & Cafe", -7.80686, 110.390086),
    status: "approved",
    reports: [
      { contributorIndex: 0, wifiLevel: 3, outletLevel: 2, noiseLevel: 1, priceLevel: 2 },
      { contributorIndex: 1, wifiLevel: 3, outletLevel: 2, noiseLevel: 1, priceLevel: 2 },
      { contributorIndex: 2, wifiLevel: 3, outletLevel: 2, noiseLevel: 1, priceLevel: 1 },
      { contributorIndex: 0, wifiLevel: 1, outletLevel: 2, noiseLevel: 1, priceLevel: 2 },
    ],
  },
  {
    name: "Bincang Kopi",
    addressShort: "Jl. Cik Di Tiro, Sagan, Sleman",
    lat: -7.77806,
    lng: 110.375937,
    googlePlaceKey: "seed-yogya-bincang-kopi",
    mapsUrl: buildMapsSearchUrl("Bincang Kopi", -7.77806, 110.375937),
    status: "approved",
    reports: [
      { contributorIndex: 0, wifiLevel: 3, outletLevel: 2, noiseLevel: 2, priceLevel: 2 },
      { contributorIndex: 1, wifiLevel: 2, outletLevel: 2, noiseLevel: 1, priceLevel: 2 },
      { contributorIndex: 2, wifiLevel: 3, outletLevel: 2, noiseLevel: 2, priceLevel: 2 },
    ],
  },
  {
    name: "Coklat Cafe",
    addressShort: "Jl. Cik Di Tiro, Blimbingsari, Sleman",
    lat: -7.778887,
    lng: 110.375397,
    googlePlaceKey: "seed-yogya-coklat-cafe",
    mapsUrl: buildMapsSearchUrl("Coklat Cafe", -7.778887, 110.375397),
    status: "approved",
    reports: [
      { contributorIndex: 0, wifiLevel: 2, outletLevel: 1, noiseLevel: 2, priceLevel: 2 },
      { contributorIndex: 1, wifiLevel: 2, outletLevel: 2, noiseLevel: 2, priceLevel: 2 },
      { contributorIndex: 2, wifiLevel: 2, outletLevel: 1, noiseLevel: 3, priceLevel: 2 },
    ],
  },
  {
    name: "Cafe Kehutanan UGM",
    addressShort: "Jl. Persatuan, Kocoran, Sleman",
    lat: -7.766622,
    lng: 110.37911,
    googlePlaceKey: "seed-yogya-cafe-kehutanan-ugm",
    mapsUrl: buildMapsSearchUrl("Cafe Kehutanan UGM", -7.766622, 110.37911),
    status: "approved",
    reports: [
      { contributorIndex: 0, wifiLevel: 2, outletLevel: 2, noiseLevel: 1, priceLevel: 1 },
      { contributorIndex: 1, wifiLevel: 3, outletLevel: 2, noiseLevel: 1, priceLevel: 1 },
      { contributorIndex: 2, wifiLevel: 2, outletLevel: 2, noiseLevel: 2, priceLevel: 1 },
    ],
  },
  {
    name: "Lagani Cafe",
    addressShort: "Jl. Cendrawasih, Samirono, Sleman",
    lat: -7.779929,
    lng: 110.390877,
    googlePlaceKey: "seed-yogya-lagani-cafe",
    mapsUrl: buildMapsSearchUrl("Lagani Cafe", -7.779929, 110.390877),
    status: "approved",
    reports: [
      { contributorIndex: 0, wifiLevel: 3, outletLevel: 2, noiseLevel: 2, priceLevel: 1 },
      { contributorIndex: 1, wifiLevel: 3, outletLevel: 2, noiseLevel: 2, priceLevel: 2 },
      { contributorIndex: 2, wifiLevel: 2, outletLevel: 2, noiseLevel: 2, priceLevel: 1 },
    ],
  },
  {
    name: "Tickles Cafe",
    addressShort: "Jl. Kenari, Papringan, Sleman",
    lat: -7.778414,
    lng: 110.392996,
    googlePlaceKey: "seed-yogya-tickles-cafe",
    mapsUrl: buildMapsSearchUrl("Tickles Cafe", -7.778414, 110.392996),
    status: "approved",
    reports: [
      { contributorIndex: 0, wifiLevel: 2, outletLevel: 2, noiseLevel: 2, priceLevel: 2 },
      { contributorIndex: 1, wifiLevel: 2, outletLevel: 2, noiseLevel: 3, priceLevel: 2 },
      { contributorIndex: 2, wifiLevel: 3, outletLevel: 1, noiseLevel: 2, priceLevel: 2 },
    ],
  },
  {
    name: "Cafe Loteng",
    addressShort: "Jl. Laksda Adisucipto, Ambarukmo, Sleman",
    lat: -7.78294,
    lng: 110.39649,
    googlePlaceKey: "seed-yogya-cafe-loteng",
    mapsUrl: buildMapsSearchUrl("Cafe Loteng", -7.78294, 110.39649),
    status: "approved",
    reports: [
      { contributorIndex: 0, wifiLevel: 2, outletLevel: 1, noiseLevel: 2, priceLevel: 2 },
      { contributorIndex: 1, wifiLevel: 3, outletLevel: 1, noiseLevel: 2, priceLevel: 2 },
      { contributorIndex: 2, wifiLevel: 2, outletLevel: 2, noiseLevel: 1, priceLevel: 2 },
    ],
  },
  {
    name: "Kopi Johar",
    addressShort: "Jl. Beo, Mrican, Sleman",
    lat: -7.774498,
    lng: 110.395126,
    googlePlaceKey: "seed-yogya-kopi-johar",
    mapsUrl: buildMapsSearchUrl("Kopi Johar", -7.774498, 110.395126),
    status: "approved",
    reports: [
      { contributorIndex: 0, wifiLevel: 3, outletLevel: 2, noiseLevel: 1, priceLevel: 1 },
      { contributorIndex: 1, wifiLevel: 3, outletLevel: 2, noiseLevel: 2, priceLevel: 1 },
      { contributorIndex: 2, wifiLevel: 2, outletLevel: 2, noiseLevel: 1, priceLevel: 1 },
    ],
  },
  {
    name: "Wastu Kopi",
    addressShort: "Gang Kuwera, Karangmalang, Sleman",
    lat: -7.772268,
    lng: 110.388931,
    googlePlaceKey: "seed-yogya-wastu-kopi",
    mapsUrl: buildMapsSearchUrl("Wastu Kopi", -7.772268, 110.388931),
    status: "approved",
    reports: [
      { contributorIndex: 0, wifiLevel: 2, outletLevel: 2, noiseLevel: 1, priceLevel: 1 },
      { contributorIndex: 1, wifiLevel: 3, outletLevel: 2, noiseLevel: 1, priceLevel: 1 },
      { contributorIndex: 2, wifiLevel: 2, outletLevel: 1, noiseLevel: 1, priceLevel: 1 },
    ],
  },
  {
    name: "Kedai Kopi Paste",
    addressShort: "Jl. Kaliurang, Sinduadi, Sleman",
    lat: -7.764188,
    lng: 110.379136,
    googlePlaceKey: "seed-yogya-kedai-kopi-paste",
    mapsUrl: buildMapsSearchUrl("Kedai Kopi Paste", -7.764188, 110.379136),
    status: "approved",
    reports: [
      { contributorIndex: 0, wifiLevel: 3, outletLevel: 2, noiseLevel: 2, priceLevel: 1 },
      { contributorIndex: 1, wifiLevel: 2, outletLevel: 2, noiseLevel: 2, priceLevel: 1 },
      { contributorIndex: 2, wifiLevel: 3, outletLevel: 2, noiseLevel: 2, priceLevel: 2 },
    ],
  },
  {
    name: "Bento Kopi Reserve",
    addressShort: "Jl. Pandega Marta, Pogung Kidul, Sleman",
    lat: -7.756174,
    lng: 110.373798,
    googlePlaceKey: "seed-yogya-bento-kopi-reserve",
    mapsUrl: buildMapsSearchUrl("Bento Kopi Reserve", -7.756174, 110.373798),
    status: "approved",
    reports: [
      { contributorIndex: 0, wifiLevel: 2, outletLevel: 2, noiseLevel: 3, priceLevel: 1 },
      { contributorIndex: 1, wifiLevel: 2, outletLevel: 2, noiseLevel: 3, priceLevel: 1 },
      { contributorIndex: 2, wifiLevel: 1, outletLevel: 2, noiseLevel: 2, priceLevel: 1 },
    ],
  },
  {
    name: "Refresh Cafe",
    addressShort: "Jl. Kaliurang, Sinduadi, Sleman",
    lat: -7.755479,
    lng: 110.382787,
    googlePlaceKey: "seed-yogya-refresh-cafe",
    mapsUrl: buildMapsSearchUrl("Refresh Cafe", -7.755479, 110.382787),
    status: "approved",
    reports: [
      { contributorIndex: 0, wifiLevel: 2, outletLevel: 2, noiseLevel: 2, priceLevel: 1 },
      { contributorIndex: 1, wifiLevel: 3, outletLevel: 2, noiseLevel: 2, priceLevel: 2 },
      { contributorIndex: 2, wifiLevel: 2, outletLevel: 1, noiseLevel: 2, priceLevel: 1 },
    ],
  },
  {
    name: "Vito Cafe",
    addressShort: "Jl. Seturan Raya, Seturan, Sleman",
    lat: -7.764233,
    lng: 110.411421,
    googlePlaceKey: "seed-yogya-vito-cafe",
    mapsUrl: buildMapsSearchUrl("Vito Cafe", -7.764233, 110.411421),
    status: "approved",
    reports: [
      { contributorIndex: 0, wifiLevel: 2, outletLevel: 2, noiseLevel: 2, priceLevel: 2 },
      { contributorIndex: 1, wifiLevel: 1, outletLevel: 1, noiseLevel: 2, priceLevel: 2 },
      { contributorIndex: 2, wifiLevel: 2, outletLevel: 2, noiseLevel: 3, priceLevel: 2 },
    ],
  },
  {
    name: "Anak Panah Kopi",
    addressShort: "Jl. HOS Cokroaminoto, Tegalrejo, Yogyakarta",
    lat: -7.787256,
    lng: 110.353009,
    googlePlaceKey: "seed-yogya-anak-panah-kopi",
    mapsUrl: buildMapsSearchUrl("Anak Panah Kopi", -7.787256, 110.353009),
    status: "approved",
    reports: [
      { contributorIndex: 0, wifiLevel: 3, outletLevel: 2, noiseLevel: 2, priceLevel: 2 },
      { contributorIndex: 1, wifiLevel: 3, outletLevel: 2, noiseLevel: 2, priceLevel: 2 },
      { contributorIndex: 2, wifiLevel: 3, outletLevel: 2, noiseLevel: 1, priceLevel: 2 },
    ],
  },
  {
    name: "Ketemu Kopi & Roastery",
    addressShort: "Jl. Mangkuyudan, Mantrijeron, Yogyakarta",
    lat: -7.820904,
    lng: 110.36192,
    googlePlaceKey: "seed-yogya-ketemu-kopi",
    mapsUrl: buildMapsSearchUrl("Ketemu Kopi & Roastery", -7.820904, 110.36192),
    status: "approved",
    reports: [
      { contributorIndex: 0, wifiLevel: 3, outletLevel: 2, noiseLevel: 1, priceLevel: 2 },
      { contributorIndex: 1, wifiLevel: 2, outletLevel: 2, noiseLevel: 1, priceLevel: 2 },
      { contributorIndex: 2, wifiLevel: 3, outletLevel: 2, noiseLevel: 1, priceLevel: 2 },
    ],
  },
  {
    name: "Kopi Kinanti",
    addressShort: "Gang Sumilir, Kocoran, Sleman",
    lat: -7.76352,
    lng: 110.377982,
    googlePlaceKey: "seed-yogya-kopi-kinanti",
    mapsUrl: buildMapsSearchUrl("Kopi Kinanti", -7.76352, 110.377982),
    status: "pending",
    reports: [
      { contributorIndex: 0, wifiLevel: 2, outletLevel: 2, noiseLevel: 1, priceLevel: 1 },
      { contributorIndex: 1, wifiLevel: 2, outletLevel: 1, noiseLevel: 1, priceLevel: 1 },
    ],
  },
  {
    name: "Cafe 1912",
    addressShort: "Jl. Universitas Muhammadiyah Yogyakarta, Tamantirto, Bantul",
    lat: -7.810518,
    lng: 110.323256,
    googlePlaceKey: "seed-yogya-cafe-1912",
    mapsUrl: buildMapsSearchUrl("Cafe 1912", -7.810518, 110.323256),
    status: "pending",
    reports: [
      { contributorIndex: 1, wifiLevel: 2, outletLevel: 2, noiseLevel: 2, priceLevel: 1 },
      { contributorIndex: 2, wifiLevel: 3, outletLevel: 2, noiseLevel: 2, priceLevel: 1 },
    ],
  },
];
