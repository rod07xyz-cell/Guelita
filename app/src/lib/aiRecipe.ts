import type { PantryItem, Profile, Recipe, RecipeIngredient, Utensil } from '@/data/types';
import { matchIngredient } from '@/lib/parseShopping';

/** Lo que se manda a la función `receta-ia`: solo nombres, nada personal. */
export type AiRequest = {
  despensa: { nombre: string; caducaPronto: boolean }[];
  dieta: Profile['diet'];
  alergias: Profile['allergens'];
  utensilios: Utensil[];
};

const UTENSILS: Utensil[] = ['sarten', 'micro', 'horno', 'olla'];

export function buildAiRequest(pantry: PantryItem[], profile: Profile, now = new Date()): AiRequest {
  const soon = now.getTime() + 3 * 86_400_000;
  return {
    despensa: pantry.slice(0, 60).map((p) => ({ nombre: p.name, caducaPronto: Boolean(p.expiresAt && Date.parse(p.expiresAt) <= soon) })),
    dieta: profile.diet,
    alergias: profile.allergens,
    utensilios: profile.utensils,
  };
}

const str = (v: unknown, max: number): string => (typeof v === 'string' ? v.trim().slice(0, max) : '');

/**
 * Convierte lo que devuelve la IA en una receta de la app, sin fiarse de nada:
 * recorta textos, descarta lo que no encaja y une cada ingrediente con el catálogo cuando se puede
 * (así "lo tienes / comprar" y "¡Lo he cocinado!" funcionan igual que con las recetas propias).
 * Devuelve null si la respuesta no sirve.
 */
export function toRecipe(raw: unknown, id = `ia-${Date.now().toString(36)}`): Recipe | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Record<string, unknown>;
  const title = str(r.titulo, 60);
  const steps = Array.isArray(r.pasos) ? r.pasos.map((s) => str(s, 300)).filter(Boolean).slice(0, 10) : [];
  const seen = new Set<string>();
  const ingredients: RecipeIngredient[] = [];
  for (const x of Array.isArray(r.ingredientes) ? r.ingredientes.slice(0, 15) : []) {
    const name = str((x as Record<string, unknown>)?.nombre, 50);
    if (!name) continue;
    const ing = matchIngredient(name);
    const ingId = ing?.id ?? `extra:${name.toLowerCase()}`;
    if (seen.has(ingId)) continue;
    seen.add(ingId);
    const xi = x as Record<string, unknown>;
    ingredients.push({ id: ingId, amount: str(xi.cantidad, 30), ...(xi.opcional === true ? { optional: true } : {}), ...(ing ? {} : { name }) });
  }
  if (!title || steps.length === 0 || ingredients.length === 0) return null;
  const minutes = Number(r.minutos);
  const servings = Number(r.raciones);
  const utensils = Array.isArray(r.utensilios) ? UTENSILS.filter((u) => (r.utensilios as unknown[]).includes(u)) : [];
  return {
    id,
    title,
    emoji: str(r.emoji, 4) || '🍲',
    minutes: Number.isFinite(minutes) && minutes > 0 ? Math.min(Math.round(minutes), 120) : 20,
    servings: Number.isFinite(servings) && servings > 0 ? Math.min(Math.round(servings), 6) : 1,
    utensils,
    ingredients,
    steps,
    tip: str(r.consejo, 200) || 'Prueba y rectifica de sal, fi.',
    ai: true,
  };
}
