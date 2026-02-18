import { Clock, Users } from "lucide-react";
import type { Recipe } from "@/data/recipes";
import { recipeImages } from "@/data/recipe-images";
import { Link } from "react-router-dom";

interface RecipeCardProps {
  recipe: Recipe;
}

export function RecipeCard({ recipe }: RecipeCardProps) {
  const image = recipeImages[recipe.slug];

  return (
    <Link to={`/tarifler/${recipe.slug}`}>
      <div className="bg-card border border-border rounded-xl overflow-hidden hover:border-primary/40 hover:shadow-md transition-all group h-full">
        <div className="aspect-[4/3] relative overflow-hidden">
          {image ? (
            <img
              src={image}
              alt={recipe.title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              loading="lazy"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-primary/20 to-accent flex items-center justify-center">
              <span className="text-3xl">🍽️</span>
            </div>
          )}
          <span className="absolute top-2 left-2 px-2 py-0.5 bg-background/90 backdrop-blur-sm rounded-full text-[10px] font-bold text-primary">
            {recipe.category}
          </span>
        </div>
        <div className="p-3">
          <h4 className="text-sm font-bold text-foreground truncate group-hover:text-primary transition-colors">
            {recipe.title}
          </h4>
          <div className="flex items-center gap-3 mt-1.5">
            <span className="text-[10px] text-muted-foreground flex items-center gap-1">
              <Clock className="w-3 h-3" />
              {recipe.duration}
            </span>
            <span className="text-[10px] text-muted-foreground flex items-center gap-1">
              <Users className="w-3 h-3" />
              {recipe.servings}
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}
