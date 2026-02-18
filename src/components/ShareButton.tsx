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
    const text = `ğŸŒ™ ${cityName} Namaz Vakitleri\n\nÄ°msak: ${times.imsak}\nGÃ¼neÅŸ: ${times.gunes}\nÃ–ÄŸle: ${times.ogle}\nÄ°kindi: ${times.ikindi}\nAkÅŸam: ${times.aksam}\nYatsÄ±: ${times.yatsi}\n\nğŸ“± iftarvaktim.com.tr`;

    if (navigator.share) {
      try {
        await navigator.share({ title: "Ä°ftar Vakti", text });
      } catch {}
    } else {
      await navigator.clipboard.writeText(text);
      toast({ title: "KopyalandÄ±!", description: "Namaz vakitleri panoya kopyalandÄ±." });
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
      PaylaÅŸ
    </Button>
  );
}
