const BASE_URL = "https://ezanvakti.imsakiyem.com/api";

// --- Types ---

export interface ApiState {
  _id: string;
  name: string;
  name_en: string;
  country_id: string;
}

export interface ApiDistrict {
  _id: string;
  name: string;
  name_en: string;
  state_id: string;
}

export interface ApiPrayerTimes {
  imsak: string;
  gunes: string;
  ogle: string;
  ikindi: string;
  aksam: string;
  yatsi: string;
}

export interface ApiHijriDate {
  day: number;
  month: number;
  month_name: string;
  month_name_en: string;
  year: number;
  full_date: string;
}

export interface ApiPrayerTimeEntry {
  date: string;
  hijri_date: ApiHijriDate;
  times: ApiPrayerTimes;
  meta: { source: string };
}

interface ApiResponse<T> {
  success: boolean;
  code: number;
  message: string;
  data: T;
}

// --- Helpers ---

function toTitleCase(str: string): string {
  return str
    .toLocaleLowerCase("tr-TR")
    .replace(/(^|\s)\S/g, (char) => char.toLocaleUpperCase("tr-TR"));
}

export function formatStateName(name: string): string {
  return toTitleCase(name);
}

export function formatDistrictName(name: string): string {
  return toTitleCase(name);
}

// --- API Calls ---

async function apiFetch<T>(path: string): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { Accept: "application/json" },
  });
  if (!res.ok) {
    throw new Error(`API error: ${res.status} ${res.statusText}`);
  }
  const json: ApiResponse<T> = await res.json();
  if (!json.success) {
    throw new Error(json.message || "API request failed");
  }
  return json.data;
}

export async function fetchStates(): Promise<ApiState[]> {
  const data = await apiFetch<ApiState[]>("/locations/states?countryId=2");
  return data.sort((a, b) =>
    a.name.localeCompare(b.name, "tr-TR")
  );
}

export async function fetchDistricts(stateId: string): Promise<ApiDistrict[]> {
  const data = await apiFetch<ApiDistrict[]>(
    `/locations/districts?stateId=${stateId}`
  );
  return data.sort((a, b) =>
    a.name.localeCompare(b.name, "tr-TR")
  );
}

export async function fetchDailyPrayerTimes(
  districtId: string
): Promise<ApiPrayerTimeEntry> {
  const data = await apiFetch<ApiPrayerTimeEntry[]>(
    `/prayer-times/${districtId}/daily`
  );
  if (!data.length) throw new Error("No prayer times data");
  return data[0];
}

export async function fetchWeeklyPrayerTimes(
  districtId: string
): Promise<ApiPrayerTimeEntry[]> {
  return apiFetch<ApiPrayerTimeEntry[]>(
    `/prayer-times/${districtId}/weekly`
  );
}
