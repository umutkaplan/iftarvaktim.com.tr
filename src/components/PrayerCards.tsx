import { Card, CardContent } from "@/components/ui/card";
import { Sunrise, Sunset, Sun, CloudSun, Moon as MoonIcon } from "lucide-react";
import type { DailyPrayerTimes } from "@/lib/prayer-times";

interface PrayerCardsProps {
  times: DailyPrayerTimes;
}

export function SahurIftarCards({ times }: PrayerCardsProps) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4">
      <Card className="border-0 bg-accent/50 hover-scale animate-fade-in-up opacity-0 group" style={{ animationDelay: "0.4s" }}>
        <CardContent className="p-4 sm:p-5 text-center">
          <Sunrise className="h-7 w-7 sm:h-8 sm:w-8 mx-auto mb-2 text-primary transition-transform group-hover:scale-110 animate-float" />
          <p className="text-xs sm:text-sm text-muted-foreground mb-1">Sahur (İmsak)</p>
          <p className="text-2xl sm:text-3xl md:text-4xl font-bold text-foreground">{times.imsak}</p>
        </CardContent>
      </Card>
      <Card className="border-0 bg-accent/50 hover-scale animate-fade-in-up opacity-0 group" style={{ animationDelay: "0.5s" }}>
        <CardContent className="p-4 sm:p-5 text-center">
          <Sunset className="h-7 w-7 sm:h-8 sm:w-8 mx-auto mb-2 text-primary transition-transform group-hover:scale-110 animate-float" />
          <p className="text-xs sm:text-sm text-muted-foreground mb-1">İftar (Akşam)</p>
          <p className="text-2xl sm:text-3xl md:text-4xl font-bold text-foreground">{times.aksam}</p>
        </CardContent>
      </Card>
    </div>
  );
}

export function DailyPrayerCards({ times }: PrayerCardsProps) {
  const prayers = [
    { name: "İmsak (Sahur)", time: times.imsak, icon: Sunrise },
    { name: "Güneş", time: times.gunes, icon: Sunrise },
    { name: "Öğle", time: times.ogle, icon: Sun },
    { name: "İkindi", time: times.ikindi, icon: CloudSun },
    { name: "Akşam (İftar)", time: times.aksam, icon: Sunset },
    { name: "Yatsı", time: times.yatsi, icon: MoonIcon },
  ];

  return (
    <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5 sm:gap-3">
      {prayers.map((p, i) => (
        <Card key={p.name} className="border-0 bg-card hover-scale animate-scale-in opacity-0 group" style={{ animationDelay: `${0.7 + i * 0.1}s` }}>
          <CardContent className="p-3 sm:p-4 text-center">
            <p.icon className="h-4 w-4 sm:h-5 sm:w-5 mx-auto mb-1 sm:mb-1.5 text-muted-foreground transition-colors group-hover:text-primary" />
            <p className="text-[10px] sm:text-xs text-muted-foreground mb-0.5">{p.name}</p>
            <p className="text-base sm:text-lg font-semibold text-foreground">{p.time}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
