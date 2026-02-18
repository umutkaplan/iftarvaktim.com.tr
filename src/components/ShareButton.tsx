import { Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "@/hooks/use-toast";
import type { DailyPrayerTimes } from "@/lib/prayer-times";

interface ShareButtonProps {
  cityName: string;
  times: DailyPrayerTimes;
}

export function ShareButton({ cityName, times }: ShareButtonProps) {
  const handleShare = async () => {
    const text = `🌙 ${cityName} Namaz Vakitleri\n\nİmsak: ${times.imsak}\nGüneş: ${times.gunes}\nÖğle: ${times.ogle}\nİkindi: ${times.ikindi}\nAkşam: ${times.aksam}\nYatsı: ${times.yatsi}\n\n📱 iftarvaktim.com.tr`;

    if (navigator.share) {
      try {
        await navigator.share({ title: "İftar Vakti", text });
      } catch {}
    } else {
      await navigator.clipboard.writeText(text);
      toast({ title: "Kopyalandı!", description: "Namaz vakitleri panoya kopyalandı." });
    }
  };

  return (
    <Button
      variant="outline"
      size="sm"
      className="gap-2 animate-fade-in opacity-0"
      style={{ animationDelay: "0.6s" }}
      onClick={handleShare}
    >
      <Share2 className="h-4 w-4" />
      Paylaş
    </Button>
  );
}
