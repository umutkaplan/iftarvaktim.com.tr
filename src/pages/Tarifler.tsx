import { useState } from "react";
import { recipes, recipeCategories } from "@/data/recipes";
import { RecipeCard } from "@/components/RecipeCard";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Moon, ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";

const Tarifler = () => {
  const [selectedCategory, setSelectedCategory] = useState("Tümü");

  const filtered = selectedCategory === "Tümü"
    ? recipes
    : recipes.filter((r) => r.category === selectedCategory);

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 border-b border-border bg-background/80 backdrop-blur-md">
        <div className="container mx-auto max-w-2xl flex items-center justify-between px-4 py-2.5 sm:py-3">
          <div className="flex items-center gap-2">
            <Link to="/" className="text-muted-foreground hover:text-foreground transition-colors">
              <ArrowLeft className="h-5 w-5" />
            </Link>
            <Moon className="h-5 w-5 text-primary" />
            <span className="font-bold text-base sm:text-lg text-foreground">Ramazan Tarifleri</span>
          </div>
          <ThemeToggle />
        </div>
      </header>

      <main className="container mx-auto max-w-2xl px-4 py-5 sm:py-6 space-y-5">
        <section className="text-center space-y-1.5 animate-fade-in opacity-0">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-foreground">🍽️ Ramazan Tarifleri</h1>
          <p className="text-sm text-muted-foreground">İftar sofralarınız için birbirinden lezzetli tarifler</p>
        </section>

        {/* Category filters */}
        <div className="flex gap-1.5 overflow-x-auto pb-2 scrollbar-hide animate-fade-in opacity-0" style={{ animationDelay: "0.1s" }}>
          {recipeCategories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`whitespace-nowrap px-3 py-1.5 rounded-full text-xs sm:text-sm font-medium transition-colors ${
                selectedCategory === cat
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted text-muted-foreground hover:bg-muted/80"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-2.5 sm:gap-3 animate-fade-in opacity-0" style={{ animationDelay: "0.2s" }}>
          {filtered.map((recipe) => (
            <RecipeCard key={recipe.slug} recipe={recipe} />
          ))}
        </div>

        {filtered.length === 0 && (
          <p className="text-center text-muted-foreground text-sm py-8">Bu kategoride tarif bulunamadı.</p>
        )}

        <footer className="text-center text-[10px] sm:text-xs text-muted-foreground py-4">
          <p>© 2026 İftar Vakti</p>
        </footer>
      </main>
    </div>
  );
};

export default Tarifler;
