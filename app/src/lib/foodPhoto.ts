import { ITEM_IMAGES } from '@/data/foodImages';
import { EXTRA_FOODS } from '@/data/nutrition';
import type { FoodEntry, Recipe } from '@/data/types';
import { getRecipe } from '@/data/recipes';
import { getIngredient } from '@/data/ingredients';

const LIKE = new Map(EXTRA_FOODS.map((f) => [f.id, f.like]));

/** Foto recortada de un alimento, o null si no hay ninguna que se le parezca. */
export function foodPhoto(id: string | undefined): string | null {
  if (!id) return null;
  if (ITEM_IMAGES.has(id)) return `/comida/i/${id}.webp`;
  const like = LIKE.get(id);
  if (!like) return null;
  return ITEM_IMAGES.has(like) ? `/comida/i/${like}.webp` : `/comida/${like}.webp`;
}

/** Lo que más se ve de una receta (sin sal, aceite ni especias), para las que aún no tienen foto del plato. */
export function recipePhotos(recipe: Recipe, max = 3): string[] {
  const main = recipe.ingredients.filter((ri) => ITEM_IMAGES.has(ri.id));
  const seen = main.filter((ri) => !['aceite', 'ajo', 'pimenton', 'oregano', 'comino', 'curry', 'canela', 'levadura', 'limon', 'miel'].includes(ri.id) && !getIngredient(ri.id)?.always);
  return (seen.length ? seen : main).slice(0, max).map((ri) => `/comida/i/${ri.id}.webp`);
}

export function entryPhoto(e: Pick<FoodEntry, 'foodId' | 'recipeId'>): string | null {
  const recipe = e.recipeId ? getRecipe(e.recipeId) : undefined;
  return recipe ? recipePhotos(recipe, 1)[0] ?? null : foodPhoto(e.foodId);
}
