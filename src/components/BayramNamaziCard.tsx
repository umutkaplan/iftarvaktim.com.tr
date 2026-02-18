interface BayramNamaziCardProps {
  cityName: string;
  gunesTime: string; // "HH:mm" format
}

function addMinutes(time: string, minutes: number): string {
  const [h, m] = time.split(":").map(Number);
  const totalMinutes = h * 60 + m + minutes;
  const newH = Math.floor(totalMinutes / 60) % 24;
  const newM = totalMinutes % 60;
  return `${String(newH).padStart(2, "0")}:${String(newM).padStart(2, "0")}`;
}

export function BayramNamaziCard({ cityName, gunesTime }: BayramNamaziCardProps) {
  const bayramTime = addMinutes(gunesTime, 50);

  return (
    <div className="rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 p-4 sm:p-5 text-white animate-fade-in-up opacity-0" style={{ animationDelay: "0.68s" }}>
      <div className="text-center space-y-1.5">
        <h3 className="text-base sm:text-lg font-bold flex items-center justify-center gap-2">
          🕌 Bayram Namazı
        </h3>
        <p className="text-lg sm:text-xl font-extrabold">
          20 Mart 2026 — {cityName}: {bayramTime}
        </p>
        <p className="text-xs sm:text-sm opacity-90">
          Bayram namazı vakti güneş doğduktan ~50 dk sonradır
        </p>
      </div>
    </div>
  );
}
