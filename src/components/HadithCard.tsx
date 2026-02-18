import { getRandomHadith } from "@/data/hadiths";
import { useMemo } from "react";
import { BookOpen } from "lucide-react";

export function HadithCard() {
  const hadith = useMemo(() => getRandomHadith(), []);

  return (
    <div className="rounded-xl bg-secondary/60 border border-border p-4 sm:p-5 md:p-6 animate-fade-in opacity-0 transition-all duration-300 hover:shadow-md hover:border-primary/30" style={{ animationDelay: "0.35s" }}>
      <div className="flex items-start gap-2.5 sm:gap-3">
        <BookOpen className="h-4 w-4 sm:h-5 sm:w-5 text-primary mt-0.5 shrink-0" />
        <div>
          <p className="font-arabic text-sm sm:text-base md:text-lg leading-relaxed text-foreground italic">
            "{hadith.text}"
          </p>
          <p className="text-xs sm:text-sm text-muted-foreground mt-2">— {hadith.source}</p>
        </div>
      </div>
    </div>
  );
}
