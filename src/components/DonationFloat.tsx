import { useState, useEffect } from "react";
import { Heart, X } from "lucide-react";

export function DonationFloat() {
  const [visible, setVisible] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setVisible(true), 3000);
    return () => clearTimeout(timer);
  }, []);

  if (!visible || dismissed) return null;

  return (
    <div className="fixed bottom-4 right-4 z-50 animate-fade-in-up max-w-[280px]">
      <div className="bg-card border border-border rounded-xl shadow-lg p-4 relative">
        <button
          onClick={() => setDismissed(true)}
          className="absolute top-2 right-2 text-muted-foreground hover:text-foreground transition-colors"
          aria-label="Kapat"
        >
          <X className="h-4 w-4" />
        </button>
        <p className="text-xs text-muted-foreground mb-2 pr-4">
          Reklamsız hizmetimize destek olmak ister misiniz? ☕
        </p>
        <a
          href="https://buymeacoffee.com/umutkaplan"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-center gap-2 w-full px-4 py-2 rounded-full bg-primary text-primary-foreground text-xs font-semibold hover:opacity-90 transition-opacity"
        >
          <Heart className="h-3.5 w-3.5" />
          Bağış Yap
        </a>
      </div>
    </div>
  );
}
