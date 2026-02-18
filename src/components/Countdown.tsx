import { useState, useEffect } from "react";
import { getNextPrayerFromTimes } from "@/lib/prayer-times";
import type { ApiPrayerTimes } from "@/lib/api";

interface CountdownProps {
  times: ApiPrayerTimes;
  cityName: string;
}

export function Countdown({ times, cityName }: CountdownProps) {
  const [timeLeft, setTimeLeft] = useState({ hours: 0, minutes: 0, seconds: 0 });
  const [nextPrayer, setNextPrayer] = useState({ name: "", isFajr: false, isMaghrib: false, timeStr: "", time: new Date() });
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const update = () => {
      const info = getNextPrayerFromTimes(times);
      setNextPrayer(info);

      const now = new Date();
      const diff = info.time.getTime() - now.getTime();
      if (diff > 0) {
        const hours = Math.floor(diff / (1000 * 60 * 60));
        const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((diff % (1000 * 60)) / 1000);
        setTimeLeft({ hours, minutes, seconds });
      } else {
        setTimeLeft({ hours: 0, minutes: 0, seconds: 0 });
      }
    };

    update();
    const interval = setInterval(update, 1000);
    return () => clearInterval(interval);
  }, [times]);

  const pad = (n: number) => n.toString().padStart(2, "0");

  if (!mounted) return null;

  return (
    <div className="rounded-2xl bg-primary p-5 sm:p-6 md:p-8 text-primary-foreground text-center shadow-lg" style={{ animation: "fade-in-up 0.6s ease-out 0.3s forwards, pulse-glow 2s ease-in-out 0.9s infinite", opacity: 0 }}>
      <p className="text-sm sm:text-base md:text-lg font-bold opacity-95 mb-0.5">
        {nextPrayer.isMaghrib ? "İftara Kalan" : nextPrayer.isFajr ? "Sahura Kalan" : `${nextPrayer.name} Vaktine Kalan`}
      </p>
      <p className="text-[10px] sm:text-xs opacity-75 mb-3 sm:mb-4">{cityName}</p>

      <div className="flex items-center justify-center gap-2 sm:gap-3 md:gap-5">
        <TimeUnit value={pad(timeLeft.hours)} label="Saat" />
        <span className="text-3xl sm:text-4xl md:text-5xl font-bold mt-[-0.75rem] sm:mt-[-1rem] animate-countdown-tick">:</span>
        <TimeUnit value={pad(timeLeft.minutes)} label="Dakika" />
        <span className="text-3xl sm:text-4xl md:text-5xl font-bold mt-[-0.75rem] sm:mt-[-1rem] animate-countdown-tick">:</span>
        <TimeUnit value={pad(timeLeft.seconds)} label="Saniye" />
      </div>

      <p className="mt-3 sm:mt-4 text-sm sm:text-base font-semibold opacity-90">
        {nextPrayer.isFajr ? "Sahur (İmsak)" : nextPrayer.name}: <span className="text-base sm:text-lg font-extrabold">{nextPrayer.timeStr}</span>
      </p>
    </div>
  );
}

function TimeUnit({ value, label }: { value: string; label: string }) {
  return (
    <div className="flex flex-col items-center">
      <div className="bg-primary-foreground/10 backdrop-blur-sm rounded-xl px-2.5 py-1.5 sm:px-4 sm:py-2 md:px-5 md:py-3">
        <span className="text-4xl sm:text-5xl md:text-7xl font-extrabold tracking-tight tabular-nums">
          {value}
        </span>
      </div>
      <span className="text-[10px] sm:text-xs md:text-sm opacity-75 mt-1">{label}</span>
    </div>
  );
}
