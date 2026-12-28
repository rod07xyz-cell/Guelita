import { MEASURES, NUTRITION, type Macros, type Measure } from '@/data/nutrition';
import type { Recipe } from '@/data/types';

import { normalize } from './text';

const NUMBER_WORDS: Record<string, number> = {
  medio: 0.5, media: 0.5, un: 1, una: 1, uno: 1, unos: 1, unas: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7, ocho: 8, nueve: 9, diez: 10, docena: 12,
};

/** Gramos (o ml) dichos tal cual: "150 g", "1,5 kg", "200 ml". */
export function explicitGrams(text: string): number | null {
  const m = /(\d+(?:[.,]\d+)?)\s*(kilos?|kg|gramos?|grs?|g|ml|cl|litros?|l)\b/i.exec(text);
  if (!m) return null;
  const n = Number(m[1].replace(',', '.'));
  const u = m[2].toLowerCase();
  if (u.startsWith('k') || u.startsWith('l')) return n * 1000;
  return u === 'cl' ? n * 10 : n;
}

/** Cuántos dice un texto: "2", "1-2" (la media), "½", "media", "dos". Sin número: null. */
export function countOf(text: string): number | null {
  const range = /(\d+)\s*(?:-|–|a)\s*(\d+)/.exec(text);
  if (range) return (Number(range[1]) + Number(range[2])) / 2;
  const fraction = /(\d+)\s*\/\s*(\d+)/.exec(text);
  if (fraction && Number(fraction[2]) > 0) return Number(fraction[1]) / Number(fraction[2]);
  const mixed = /(\d*)\s*½/.exec(text);
  if (mixed) return Number(mixed[1] || 0) + 0.5;
  const num = /\d+(?:[.,]\d+)?/.exec(text);
  if (num) return Number(num[0].replace(',', '.'));
  const words = normalize(text).split(' ');
  if (words.includes('docena')) return words.includes('media') ? 6 : 12;
  for (const w of words) if (NUMBER_WORDS[w] !== undefined) return NUMBER_WORDS[w];
  return null;
}

const MEASURE_WORDS: [RegExp, Measure][] = [
  [/\bcucharaditas?\b/, 'cucharadita'], [/\bcucharadas?\b/, 'cucharada'], [/\bpunados?\b/, 'punado'], [/\b(vasos?|tazas?)\b/, 'vaso'],
  [/\blatas?\b/, 'lata'], [/\bbotes?\b/, 'bote'], [/\bchorr(ito|o)s?\b/, 'chorrito'], [/\bhilos?\b/, 'hilo'], [/\btrozos?\b/, 'trozo'], [/\b(rallado|gratinar)\b/, 'rallado'],
];

/** Gramos de una cantidad de receta ("2 cucharadas", "1 bote", "medio"). null: no se entiende. */
export function gramsOf(id: string, amount: string): number | null {
  const explicit = explicitGrams(amount);
  if (explicit !== null) return explicit;
  const text = normalize(amount);
  if (!text) return null;
  if (/\b(pizca|gusto|gotas?)\b/.test(text)) return /gotas?/.test(text) ? 2 : 0;
  const food = NUTRITION[id];
  if (!food) return null;
  const count = countOf(amount);
  const measure = MEASURE_WORDS.find(([re]) => re.test(text))?.[1];
  if (measure) {
    const grams = food.measures?.[measure] ?? MEASURES[measure];
    return grams === undefined ? null : (count ?? 1) * grams;
  }
  return count === null ? null : count * (food.unit ?? food.portions[0][1]);
}

export const round5 = (n: number) => Math.round(n / 5) * 5;

/** Macros por una cantidad, con un decimal. */
export const scaleMacros = (m: Macros, by: number) => m.map((g) => Math.round(g * by * 10) / 10) as Macros;

export type RecipeKcal = {
  /** kcal aproximadas de una ración. */
  perServing: number;
  /** Gramos de proteínas, hidratos y grasas de una ración. */
  macros: Macros;
  /** Ingredientes que no se han podido contar (nombre o id). */
  missing: string[];
};

/** Estimación por ración a partir de los ingredientes y sus cantidades. null si no se puede contar ni la mitad. */
export function recipeKcal(recipe: Pick<Recipe, 'ingredients' | 'servings'>): RecipeKcal | null {
  let total = 0;
  const macros: Macros = [0, 0, 0];
  const missing: string[] = [];
  for (const ri of recipe.ingredients) {
    const food = NUTRITION[ri.id];
    const grams = gramsOf(ri.id, ri.amount);
    if (grams === 0) continue;
    if (!food || grams === null) missing.push(ri.name ?? ri.id);
    else {
      total += (grams * food.kcal) / 100;
      food.macros.forEach((m, i) => { macros[i] += (grams * m) / 100; });
    }
  }
  if (total === 0 || missing.length * 2 >= recipe.ingredients.length) return null;
  const servings = Math.max(1, recipe.servings);
  return { perServing: Math.round(total / servings / 10) * 10, macros: scaleMacros(macros, 1 / servings), missing };
}
