import { useState } from "react";
import { recipes, recipeCategories } from "@/data/recipes";
import { RecipeCard } from "@/components/RecipeCard";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { ChefHat } from "lucide-react";

export function RecipesSection() {
  const [selectedCategory, setSelectedCategory] = useState("Tümü");
  const [showAll, setShowAll] = useState(false);

  const filtered = selectedCategory === "Tümü"
    ? recipes
    : recipes.filter((r) => r.category === selectedCategory);

  const displayed = showAll ? filtered : filtered.slice(0, 4);

  return (
    <section className="animate-fade-in opacity-0" style={{ animationDelay: "0.9s" }}>
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-base sm:text-lg font-semibold text-foreground flex items-center gap-2">
          <ChefHat className="h-5 w-5 text-primary" />
          Ramazan Tarifleri
        </h2>
        <Link to="/tarifler" className="text-xs sm:text-sm text-primary hover:underline font-medium">
          Tümünü Gör
        </Link>
      </div>

      {/* Category filters */}
      <div className="flex gap-1.5 overflow-x-auto pb-2 mb-3 scrollbar-hide">
        {recipeCategories.map((cat) => (
          <button
            key={cat}
            onClick={() => { setSelectedCategory(cat); setShowAll(false); }}
            className={`whitespace-nowrap px-3 py-1 rounded-full text-xs font-medium transition-colors ${
              selectedCategory === cat
                ? "bg-primary text-primary-foreground"
                : "bg-muted text-muted-foreground hover:bg-muted/80"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
        {displayed.map((recipe) => (
          <RecipeCard key={recipe.slug} recipe={recipe} />
        ))}
      </div>

      {filtered.length > 4 && !showAll && (
        <div className="text-center mt-3">
          <Button variant="outline" size="sm" onClick={() => setShowAll(true)}>
            Daha Fazla Göster ({filtered.length - 4} tarif)
          </Button>
        </div>
      )}
    </section>
  );
}
