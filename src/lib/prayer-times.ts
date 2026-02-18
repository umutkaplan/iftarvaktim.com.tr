import { format, addDays } from "date-fns";
import { tr } from "date-fns/locale";
import type { ApiPrayerTimes, ApiPrayerTimeEntry } from "./api";

export interface DailyPrayerTimes {
  imsak: string;
  gunes: string;
  ogle: string;
  ikindi: string;
  aksam: string;
  yatsi: string;
  date: string;
  hijriDate?: string;
}

export function apiEntryToDailyTimes(entry: ApiPrayerTimeEntry): DailyPrayerTimes {
  return {
    imsak: entry.times.imsak,
    gunes: entry.times.gunes,
    ogle: entry.times.ogle,
    ikindi: entry.times.ikindi,
    aksam: entry.times.aksam,
    yatsi: entry.times.yatsi,
    date: entry.date,
    hijriDate: entry.hijri_date?.full_date,
  };
}

export function getNextPrayerFromTimes(times: ApiPrayerTimes): {
  name: string;
  timeStr: string;
  time: Date;
  isFajr: boolean;
  isMaghrib: boolean;
} {
  const now = new Date();
  const today = format(now, "yyyy-MM-dd");

  const prayerList = [
    { name: "İmsak (Sahur)", key: "imsak" as const, isFajr: true, isMaghrib: false },
    { name: "Güneş", key: "gunes" as const, isFajr: false, isMaghrib: false },
    { name: "Öğle", key: "ogle" as const, isFajr: false, isMaghrib: false },
    { name: "İkindi", key: "ikindi" as const, isFajr: false, isMaghrib: false },
    { name: "Akşam (İftar)", key: "aksam" as const, isFajr: false, isMaghrib: true },
    { name: "Yatsı", key: "yatsi" as const, isFajr: false, isMaghrib: false },
  ];

  for (const p of prayerList) {
    const [h, m] = times[p.key].split(":").map(Number);
    const prayerTime = new Date(now);
    prayerTime.setHours(h, m, 0, 0);

    if (prayerTime > now) {
      return {
        name: p.name,
        timeStr: times[p.key],
        time: prayerTime,
        isFajr: p.isFajr,
        isMaghrib: p.isMaghrib,
      };
    }
  }

  // All times passed today - next is tomorrow's imsak
  const [h, m] = times.imsak.split(":").map(Number);
  const tomorrow = addDays(now, 1);
  tomorrow.setHours(h, m, 0, 0);

  return {
    name: "İmsak (Sahur)",
    timeStr: times.imsak,
    time: tomorrow,
    isFajr: true,
    isMaghrib: false,
  };
}

export function formatDateTurkish(date: Date): string {
  return format(date, "d MMMM yyyy, EEEE", { locale: tr });
}

export function getRamazanCountdown(): { started: boolean; daysLeft: number } {
  const ramazanStart = new Date(2026, 1, 18);
  const now = new Date();
  const ramazanEnd = new Date(2026, 2, 19);

  if (now >= ramazanStart && now <= ramazanEnd) {
    return { started: true, daysLeft: 0 };
  }

  const diffMs = ramazanStart.getTime() - now.getTime();
  const daysLeft = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
  return { started: daysLeft <= 0, daysLeft: Math.max(0, daysLeft) };
}
