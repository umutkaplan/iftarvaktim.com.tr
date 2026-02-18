import { useState, useEffect } from "react";
import type { ApiPrayerTimes } from "@/lib/api";

interface CountdownProps {
  times: ApiPrayerTimes;
  cityName: string;
}

export function Countdown({ times, cityName }: CountdownProps) {
  const [timeLeft, setTimeLeft] = useState({ hours: 0, minutes: 0, seconds: 0 });
  const [label, setLabel] = useState("İftara Kalan Süre");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const update = () => {
      const now = new Date();

      const [ih, im] = times.aksam.split(":").map(Number);
      const iftarTime = new Date(now);
      iftarTime.setHours(ih, im, 0, 0);

      const iftarDiff = iftarTime.getTime() - now.getTime();
      if (iftarDiff > 0) {
        setLabel("İftara Kalan Süre");
        setTimeLeft({
          hours: Math.floor(iftarDiff / (1000 * 60 * 60)),
          minutes: Math.floor((iftarDiff % (1000 * 60 * 60)) / (1000 * 60)),
          seconds: Math.floor((iftarDiff % (1000 * 60)) / 1000),
        });
        return;
      }

      // Iftar passed — count to tomorrow's sahur (imsak)
      const [sh, sm] = times.imsak.split(":").map(Number);
      const sahurTime = new Date(now);
      sahurTime.setDate(sahurTime.getDate() + 1);
      sahurTime.setHours(sh, sm, 0, 0);

      const sahurDiff = sahurTime.getTime() - now.getTime();
      setLabel("Sahura Kalan Süre");
      setTimeLeft({
        hours: Math.floor(sahurDiff / (1000 * 60 * 60)),
        minutes: Math.floor((sahurDiff % (1000 * 60 * 60)) / (1000 * 60)),
        seconds: Math.floor((sahurDiff % (1000 * 60)) / 1000),
      });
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
        {label}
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
        İftar: <span className="text-base sm:text-lg font-extrabold">{times.aksam}</span>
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
