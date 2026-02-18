import { Progress } from "@/components/ui/progress";
import { getRamazanCountdown } from "@/lib/prayer-times";

export function RamazanProgress() {
  const ramazan = getRamazanCountdown();
  const ramazanStart = new Date(2026, 1, 18);
  const ramazanEnd = new Date(2026, 2, 19);
  const totalDays = 30;

  let progress = 0;
  let dayNumber = 0;
  let label = "";

  if (ramazan.started) {
    const now = new Date();
    const elapsed = Math.floor((now.getTime() - ramazanStart.getTime()) / (1000 * 60 * 60 * 24));
    dayNumber = Math.min(elapsed + 1, totalDays);
    progress = (dayNumber / totalDays) * 100;
    label = `Ramazan'ın ${dayNumber}. günü`;
  } else if (ramazan.daysLeft > 0) {
    label = `Ramazan'a ${ramazan.daysLeft} gün kaldı`;
  } else {
    label = "Ramazan sona erdi";
    progress = 100;
  }

  return (
    <div className="animate-fade-in opacity-0" style={{ animationDelay: "0.1s" }}>
      <div className="rounded-xl border border-border bg-card p-4 md:p-5">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-foreground">Ramazan İlerlemesi</span>
          <span className="text-xs text-muted-foreground">{label}</span>
        </div>
        <Progress value={progress} className="h-2.5" />
        {ramazan.started && (
          <div className="flex justify-between mt-1.5">
            <span className="text-[10px] text-muted-foreground">1. gün</span>
            <span className="text-[10px] text-muted-foreground">30. gün</span>
          </div>
        )}
      </div>
    </div>
  );
}
