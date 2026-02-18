import { Calendar, Star, Moon, PartyPopper } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

const events = [
  { icon: Calendar, label: "Başlangıç", date: "18 Şubat 2026", color: "text-primary" },
  { icon: Calendar, label: "Bitiş", date: "19 Mart 2026", color: "text-primary" },
  { icon: Star, label: "Kadir Gecesi", date: "14 Mart 2026", color: "text-accent-foreground" },
  { icon: PartyPopper, label: "Bayram", date: "20-22 Mart 2026", color: "text-primary" },
];

export function RamazanCalendar() {
  return (
    <section className="animate-fade-in-up opacity-0" style={{ animationDelay: "0.8s" }}>
      <h2 className="text-base sm:text-lg font-semibold text-foreground mb-3 flex items-center gap-2">
        <Moon className="h-5 w-5 text-primary" />
        2026 Ramazan Takvimi
      </h2>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5 sm:gap-3">
        {events.map((event, i) => (
          <Card
            key={event.label}
            className="border-0 hover-scale bg-card group cursor-default animate-scale-in opacity-0"
            style={{ animationDelay: `${0.9 + i * 0.1}s` }}
          >
            <CardContent className="p-3 sm:p-4 text-center">
              <event.icon className={`h-5 w-5 sm:h-6 sm:w-6 mx-auto mb-1.5 sm:mb-2 ${event.color} transition-transform group-hover:scale-110`} />
              <p className="text-[10px] sm:text-xs text-muted-foreground mb-0.5 sm:mb-1">{event.label}</p>
              <p className="text-xs sm:text-sm font-semibold text-foreground">{event.date}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </section>
  );
}
