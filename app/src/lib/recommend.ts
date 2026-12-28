import { getIngredient } from '@/data/ingredients';
import type { PantryItem, Prefs, Profile, Recipe, Utensil } from '@/data/types';

import { daysUntil } from './dates';

export type Filters = {
  maxMinutes?: number;
  utensil?: Utensil;
  /** Qué momento del día: por defecto comida y cena; los desayunos solo si se piden. */
  meal?: 'desayuno';
  /** Solo recetas que se pueden hacer sin comprar nada. */
  noShopping?: boolean;
};

export type Suggestion = {
  recipe: Recipe;
  /** Ingredientes obligatorios que faltan. */
  missing: string[];
  /** Ingredientes de la nevera que caducan en 3 días o menos y usa esta receta. */
  rescues: string[];
  score: number;
};

export function haveIngredient(pantry: PantryItem[], id: string): PantryItem | undefined {
  return pantry.find((p) => p.ingredientId === id);
}

export function isAvailable(pantry: PantryItem[], id: string): boolean {
  return Boolean(getIngredient(id)?.always || haveIngredient(pantry, id));
}

/** ¿Lleva algún alérgeno de la persona? Cuenta todo lo que se reconoce, también lo opcional. */
export const hasAllergen = (recipe: Recipe, profile: Profile): boolean =>
  recipe.ingredients.some((ri) => getIngredient(ri.id)?.allergens?.some((a) => profile.allergens.includes(a)));

/** ¿Encaja la receta con la dieta, alergias y utensilios del perfil? */
export function fitsProfile(recipe: Recipe, profile: Profile | null): boolean {
  if (!profile) return true;
  const has = (u: Utensil) => profile.utensils.includes(u);
  if (recipe.utensilsAny ? !recipe.utensils.some(has) : recipe.utensils.some((u) => !has(u))) return false;
  if (hasAllergen(recipe, profile)) return false;
  // La dieta solo mira lo obligatorio: lo opcional se puede dejar fuera.
  return recipe.ingredients
    .filter((ri) => !ri.optional)
    .every((ri) => {
      const ing = getIngredient(ri.id);
      if (!ing) return true;
      if (profile.diet === 'vegana' && ing.animal) return false;
      if (profile.diet === 'vegetariana' && (ing.animal === 'carne' || ing.animal === 'pescado')) return false;
      return true;
    });
}

/** Puntos de más o de menos según lo que se aprendió de la persona en el cuestionario. Nunca descarta una receta. */
export function prefsScore(recipe: Recipe, prefs: Prefs | undefined): number {
  if (!prefs) return 0;
  let score = 0;
  if (prefs.maxMinutes && recipe.minutes > prefs.maxMinutes) score -= Math.min(3, (recipe.minutes - prefs.maxMinutes) / 15);
  if (prefs.level === 'empiezo' && recipe.difficulty === 'media') score -= 2;
  if (prefs.budget === 'bajo' && recipe.cost === 'normal') score -= 1.5;
  for (const ri of recipe.ingredients) {
    if (prefs.liked?.includes(ri.id)) score += 0.8;
    if (prefs.disliked?.includes(ri.id)) score -= 0.8;
  }
  return score;
}

/** Las primeras recetas que se enseñan al acabar el cuestionario, aunque la nevera esté vacía. */
export function starterRecipes(recipes: Recipe[], profile: Profile, count = 3): Recipe[] {
  const meals = profile.prefs?.meals;
  return recipes
    .filter((r) => !r.ai && fitsProfile(r, profile))
    .filter((r) => {
      const meal = r.meal ?? 'cena';
      if (meal === 'snack') return false;
      if (!meals?.length) return meal !== 'desayuno';
      return meal === 'desayuno' ? meals.includes('desayuno') : meals.includes('comida') || meals.includes('cena');
    })
    .map((r) => ({ r, score: prefsScore(r, profile.prefs) - r.minutes / 60 }))
    .sort((a, b) => b.score - a.score)
    .slice(0, count)
    .map((x) => x.r);
}

export function suggest(
  recipes: Recipe[],
  pantry: PantryItem[],
  profile: Profile | null,
  filters: Filters = {},
  now = new Date(),
): Suggestion[] {
  const out: Suggestion[] = [];
  for (const recipe of recipes) {
    if ((recipe.meal === 'desayuno') !== (filters.meal === 'desayuno')) continue;
    if (!fitsProfile(recipe, profile)) continue;
    if (filters.maxMinutes && recipe.minutes > filters.maxMinutes) continue;
    if (filters.utensil && !recipe.utensils.includes(filters.utensil)) continue;

    const required = recipe.ingredients.filter((ri) => !ri.optional);
    const missing = required.filter((ri) => !isAvailable(pantry, ri.id)).map((ri) => ri.id);
    if (filters.noShopping && missing.length > 0) continue;
    // Más de 2 cosas que comprar ya no es "cocinar con lo que tienes".
    if (missing.length > 2) continue;

    const rescues = recipe.ingredients
      .map((ri) => haveIngredient(pantry, ri.id))
      .filter((p): p is PantryItem => {
        const d = daysUntil(p?.expiresAt, now);
        return d !== undefined && d <= 3;
      })
      .map((p) => p.ingredientId as string);

    const optionalHave = recipe.ingredients.filter((ri) => ri.optional && isAvailable(pantry, ri.id)).length;
    const meaningful = required.filter((ri) => !getIngredient(ri.id)?.always).length || 1;
    const coverage = (meaningful - missing.length) / meaningful;
    const score = coverage * 10 + rescues.length * 4 + optionalHave - missing.length * 3 - recipe.minutes / 30 + prefsScore(recipe, profile?.prefs);
    out.push({ recipe, missing, rescues, score });
  }
  return out.sort((a, b) => b.score - a.score);
}
