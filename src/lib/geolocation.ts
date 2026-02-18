import type { ApiState } from "./api";

interface IpApiResponse {
  status: string;
  city: string;
  regionName: string;
  country: string;
  lat: number;
  lon: number;
}

// Normalize Turkish characters for matching
function normalizeCity(name: string): string {
  return name
    .toLocaleLowerCase("tr-TR")
    .replace(/ı/g, "i")
    .replace(/ö/g, "o")
    .replace(/ü/g, "u")
    .replace(/ş/g, "s")
    .replace(/ç/g, "c")
    .replace(/ğ/g, "g")
    .replace(/İ/g, "i");
}

export async function detectCityFromIP(): Promise<string | null> {
  try {
    const res = await fetch("http://ip-api.com/json/?fields=status,city,regionName,country");
    if (!res.ok) return null;
    const data: IpApiResponse = await res.json();
    if (data.status !== "success") return null;
    // Return the region/state name (e.g. "Istanbul", "Denizli")
    return data.regionName || data.city || null;
  } catch {
    return null;
  }
}

export function matchCityToState(cityName: string, states: ApiState[]): ApiState | null {
  const normalized = normalizeCity(cityName);
  
  // Try exact match first
  for (const state of states) {
    if (normalizeCity(state.name) === normalized) return state;
    if (normalizeCity(state.name_en) === normalized) return state;
  }
  
  // Try partial match
  for (const state of states) {
    if (normalizeCity(state.name).includes(normalized)) return state;
    if (normalized.includes(normalizeCity(state.name))) return state;
  }
  
  return null;
}
