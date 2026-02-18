import { MapPin, ExternalLink } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

interface RestaurantsSectionProps {
  cityName: string;
}

export function RestaurantsSection({ cityName }: RestaurantsSectionProps) {
  const searchQuery = encodeURIComponent(`iftar restoranları ${cityName}`);
  const mapsUrl = `https://www.google.com/maps/search/iftar+restoranları+${encodeURIComponent(cityName)}`;

  return (
    <section className="animate-fade-in opacity-0" style={{ animationDelay: "0.95s" }}>
      <h2 className="text-base sm:text-lg font-semibold text-foreground mb-2.5 sm:mb-3 flex items-center gap-2">
        <MapPin className="h-5 w-5 text-primary" />
        Yakınındaki İftar Restoranları
      </h2>
      <Card className="border-0 bg-card">
        <CardContent className="p-4 sm:p-5 text-center space-y-3">
          <div className="w-12 h-12 mx-auto rounded-full bg-primary/10 flex items-center justify-center">
            <MapPin className="h-6 w-6 text-primary" />
          </div>
          <div>
            <p className="text-sm font-medium text-foreground">
              {cityName} çevresindeki iftar restoranlarını keşfet
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              Google Haritalar üzerinden yakınındaki restoranları bulabilirsin
            </p>
          </div>
          <Button asChild variant="outline" size="sm" className="gap-2">
            <a href={mapsUrl} target="_blank" rel="noopener noreferrer">
              <ExternalLink className="h-4 w-4" />
              Haritada Gör
            </a>
          </Button>
        </CardContent>
      </Card>
    </section>
  );
}
