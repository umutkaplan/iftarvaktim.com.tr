import { useParams, Link } from "react-router-dom";
import { recipes } from "@/data/recipes";
import { recipeImages } from "@/data/recipe-images";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Moon, ArrowLeft, Clock, Users, ChefHat } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

const TarifDetay = () => {
  const { slug } = useParams<{ slug: string }>();
  const recipe = recipes.find((r) => r.slug === slug);

  if (!recipe) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-4">
          <p className="text-2xl">🕌</p>
          <h1 className="text-xl font-bold text-foreground">Tarif Bulunamadı</h1>
          <Link to="/tarifler" className="text-primary hover:underline text-sm">← Tariflere Dön</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 border-b border-border bg-background/80 backdrop-blur-md">
        <div className="container mx-auto max-w-2xl flex items-center justify-between px-4 py-2.5 sm:py-3">
          <div className="flex items-center gap-2">
            <Link to="/tarifler" className="text-muted-foreground hover:text-foreground transition-colors">
              <ArrowLeft className="h-5 w-5" />
            </Link>
            <Moon className="h-5 w-5 text-primary" />
            <span className="font-bold text-base sm:text-lg text-foreground truncate">{recipe.title}</span>
          </div>
          <ThemeToggle />
        </div>
      </header>

      <main className="container mx-auto max-w-2xl px-4 py-5 sm:py-6 space-y-5">
        {/* Hero Image */}
        {recipeImages[recipe.slug] && (
          <div className="rounded-xl overflow-hidden aspect-video animate-fade-in opacity-0">
            <img
              src={recipeImages[recipe.slug]}
              alt={recipe.title}
              className="w-full h-full object-cover"
            />
          </div>
        )}

        {/* Header */}
        <section className="animate-fade-in opacity-0" style={{ animationDelay: "0.05s" }}>
          <span className="text-xs text-primary font-medium">🍽️ {recipe.category}</span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-foreground mt-1">{recipe.title}</h1>
          <p className="text-sm text-muted-foreground mt-1">{recipe.description}</p>
          <div className="flex items-center gap-4 mt-3 text-xs sm:text-sm text-muted-foreground">
            <span className="flex items-center gap-1.5"><Clock className="h-4 w-4" /> {recipe.duration}</span>
            <span className="flex items-center gap-1.5"><Users className="h-4 w-4" /> {recipe.servings}</span>
          </div>
        </section>

        {/* Ingredients */}
        <Card className="animate-fade-in opacity-0" style={{ animationDelay: "0.1s" }}>
          <CardContent className="p-4 sm:p-5">
            <h2 className="font-semibold text-base text-foreground mb-3 flex items-center gap-2">
              <ChefHat className="h-4 w-4 text-primary" /> Malzemeler
            </h2>
            <ul className="space-y-2">
              {recipe.ingredients.map((item, i) => (
                <li key={i} className="flex items-start gap-2 text-sm text-foreground">
                  <span className="h-1.5 w-1.5 rounded-full bg-primary mt-2 shrink-0" />
                  {item}
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        {/* Instructions */}
        <Card className="animate-fade-in opacity-0" style={{ animationDelay: "0.2s" }}>
          <CardContent className="p-4 sm:p-5">
            <h2 className="font-semibold text-base text-foreground mb-3">📝 Yapılışı</h2>
            <ol className="space-y-3">
              {recipe.instructions.map((step, i) => (
                <li key={i} className="flex gap-3 text-sm text-foreground">
                  <span className="flex-shrink-0 w-6 h-6 rounded-full bg-primary/10 text-primary font-bold text-xs flex items-center justify-center">
                    {i + 1}
                  </span>
                  {step}
                </li>
              ))}
            </ol>
          </CardContent>
        </Card>

        {/* Tips */}
        {recipe.tips && recipe.tips.length > 0 && (
          <Card className="border-primary/20 bg-primary/5 animate-fade-in opacity-0" style={{ animationDelay: "0.3s" }}>
            <CardContent className="p-4 sm:p-5">
              <h2 className="font-semibold text-base text-foreground mb-2">💡 İpuçları</h2>
              <ul className="space-y-1.5">
                {recipe.tips.map((tip, i) => (
                  <li key={i} className="text-sm text-muted-foreground">• {tip}</li>
                ))}
              </ul>
            </CardContent>
          </Card>
        )}

        <div className="text-center">
          <Link to="/tarifler" className="text-sm text-primary hover:underline">← Tüm Tariflere Dön</Link>
        </div>

        <footer className="text-center text-[10px] sm:text-xs text-muted-foreground py-4">
          <p>© 2026 İftar Vakti</p>
        </footer>
      </main>
    </div>
  );
};

export default TarifDetay;
