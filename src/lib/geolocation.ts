import type { ApiState } from "./api";

interface IpApiCoResponse {
  city?: string;
  region?: string;
  country_code?: string;
}

interface IpWhoIsResponse {
  success?: boolean;
  city?: string;
  region?: string;
  country_code?: string;
}

interface IpInfoResponse {
  city?: string;
  region?: string;
  country?: string;
}

interface NominatimAddress {
  city?: string;
  town?: string;
  county?: string;
  municipality?: string;
  state?: string;
  province?: string;
  district?: string;
  city_district?: string;
  suburb?: string;
  village?: string;
  hamlet?: string;
}

interface NominatimReverseResponse {
  address?: NominatimAddress;
}

export interface DetectLocationOptions {
  preferBrowser?: boolean;
  browserTimeoutMs?: number;
  allowIpFallback?: boolean;
}

export interface DetectedLocation {
  cityName: string | null;
  districtName: string | null;
}

const REQUEST_TIMEOUT_MS = 7000;

// Uses unicode escapes so normalization stays reliable regardless of file encoding.
export function normalizeLocationName(name: string): string {
  return name
    .trim()
    .toLocaleLowerCase("tr-TR")
    .replace(/\u0131/g, "i")
    .replace(/\u011f/g, "g")
    .replace(/\u00fc/g, "u")
    .replace(/\u015f/g, "s")
    .replace(/\u00f6/g, "o")
    .replace(/\u00e7/g, "c")
    .replace(/\bilcesi\b/g, "")
    .replace(/\bilce\b/g, "")
    .replace(/\bil\u00e7esi\b/g, "")
    .replace(/\bil\u00e7e\b/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

async function fetchJsonWithTimeout<T>(
  url: string,
  timeoutMs = REQUEST_TIMEOUT_MS
): Promise<T | null> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

function pickStateName(address: NominatimAddress): string | null {
  return (
    address.province ||
    address.state ||
    address.city ||
    address.town ||
    address.county ||
    address.municipality ||
    null
  );
}

function pickDistrictName(address: NominatimAddress): string | null {
  return (
    address.district ||
    address.city_district ||
    address.suburb ||
    address.county ||
    address.town ||
    address.village ||
    address.hamlet ||
    address.municipality ||
    null
  );
}

async function reverseGeocodeLocation(
  latitude: number,
  longitude: number
): Promise<DetectedLocation> {
  const url =
    "https://nominatim.openstreetmap.org/reverse" +
    `?format=json&lat=${latitude}&lon=${longitude}` +
    "&addressdetails=1&accept-language=tr";

  const data = await fetchJsonWithTimeout<NominatimReverseResponse>(url, 8000);
  if (!data?.address) {
    return { cityName: null, districtName: null };
  }

  const cityName = pickStateName(data.address);
  const districtName = pickDistrictName(data.address);

  if (
    cityName &&
    districtName &&
    normalizeLocationName(cityName) === normalizeLocationName(districtName)
  ) {
    return { cityName, districtName: null };
  }

  return { cityName, districtName };
}

export async function detectLocationFromBrowser(
  timeoutMs = 12000
): Promise<DetectedLocation> {
  if (typeof window === "undefined" || !navigator.geolocation) {
    return { cityName: null, districtName: null };
  }

  try {
    const position = await new Promise<GeolocationPosition>((resolve, reject) => {
      navigator.geolocation.getCurrentPosition(resolve, reject, {
        enableHighAccuracy: true,
        timeout: timeoutMs,
        maximumAge: 0,
      });
    });

    return reverseGeocodeLocation(
      position.coords.latitude,
      position.coords.longitude
    );
  } catch {
    return { cityName: null, districtName: null };
  }
}

export async function detectLocationFromIP(): Promise<DetectedLocation> {
  const [ipApiCo, ipWhoIs, ipInfo] = await Promise.all([
    fetchJsonWithTimeout<IpApiCoResponse>("https://ipapi.co/json/"),
    fetchJsonWithTimeout<IpWhoIsResponse>("https://ipwho.is/"),
    fetchJsonWithTimeout<IpInfoResponse>("https://ipinfo.io/json"),
  ]);

  const candidates: string[] = [];

  if (ipApiCo && (!ipApiCo.country_code || ipApiCo.country_code === "TR")) {
    const city = ipApiCo.region || ipApiCo.city;
    if (city) candidates.push(city);
  }

  if (ipWhoIs && ipWhoIs.success !== false && (!ipWhoIs.country_code || ipWhoIs.country_code === "TR")) {
    const city = ipWhoIs.region || ipWhoIs.city;
    if (city) candidates.push(city);
  }

  if (ipInfo && (!ipInfo.country || ipInfo.country === "TR")) {
    const city = ipInfo.region || ipInfo.city;
    if (city) candidates.push(city);
  }

  if (candidates.length === 0) return { cityName: null, districtName: null };

  if (candidates.length === 1) {
    return { cityName: candidates[0], districtName: null };
  }

  const counts = new Map<string, { count: number; original: string }>();
  for (const candidate of candidates) {
    const key = normalizeLocationName(candidate);
    const existing = counts.get(key);
    if (existing) {
      existing.count++;
    } else {
      counts.set(key, { count: 1, original: candidate });
    }
  }

  let best: { count: number; original: string } | null = null;
  for (const entry of counts.values()) {
    if (!best || entry.count > best.count) best = entry;
  }

  if (best && best.count >= 2) {
    return { cityName: best.original, districtName: null };
  }

  // Providers disagree — IP location unreliable (common on mobile networks)
  return { cityName: null, districtName: null };
}

export async function detectLocation(
  options: DetectLocationOptions = {}
): Promise<DetectedLocation> {
  const {
    preferBrowser = false,
    browserTimeoutMs = 12000,
    allowIpFallback = true,
  } = options;

  if (preferBrowser) {
    const browserLocation = await detectLocationFromBrowser(browserTimeoutMs);
    if (browserLocation.cityName) return browserLocation;
    if (!allowIpFallback) return browserLocation;
  }

  return detectLocationFromIP();
}

// Backward-compatible helpers.
export async function detectCityFromBrowser(
  timeoutMs = 12000
): Promise<string | null> {
  const result = await detectLocationFromBrowser(timeoutMs);
  return result.cityName;
}

export async function detectCityFromIP(): Promise<string | null> {
  const result = await detectLocationFromIP();
  return result.cityName;
}

export async function detectCity(
  options: DetectLocationOptions = {}
): Promise<string | null> {
  const result = await detectLocation(options);
  return result.cityName;
}

export function matchCityToState(
  cityName: string,
  states: ApiState[]
): ApiState | null {
  const normalized = normalizeLocationName(cityName);
  if (!normalized) return null;

  for (const state of states) {
    if (normalizeLocationName(state.name) === normalized) return state;
    if (normalizeLocationName(state.name_en) === normalized) return state;
  }

  for (const state of states) {
    if (normalizeLocationName(state.name).includes(normalized)) return state;
    if (normalized.includes(normalizeLocationName(state.name))) return state;
  }

  return null;
}
