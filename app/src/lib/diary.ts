import { INGREDIENTS } from '@/data/ingredients';
import { EXTRA_FOODS, NUTRITION, type Macros, type Nutrition } from '@/data/nutrition';
import { ALL_RECIPES } from '@/data/recipes';
import type { Body, FoodEntry, Meal, PantryItem, Profile, QuizAnswers, Recipe } from '@/data/types';

import { activityOf, estimateCalories, goalOf, type CalorieResult } from './calories';
import { countOf, explicitGrams, recipeKcal, round5, scaleMacros } from './kcal';
import { fitsProfile, isAvailable, prefsScore, suggest } from './recommend';
import { capitalize, normalize, singularPhrase } from './text';

export const MEALS: { id: Meal; label: string }[] = [
  { id: 'desayuno', label: 'Desayuno' }, { id: 'comida', label: 'Comida' }, { id: 'cena', label: 'Cena' }, { id: 'snack', label: 'Picoteo' },
];
export const mealLabel = (m: Meal) => MEALS.find((x) => x.id === m)!.label;

/** Qué comida toca a esta hora (horario español). */
export function mealAt(now = new Date()): Meal {
  const h = now.getHours();
  if (h >= 5 && h < 12) return 'desayuno';
  if (h >= 12 && h < 17) return 'comida';
  if (h >= 17 && h < 20) return 'snack';
  return 'cena';
}

/** Objetivo diario de la persona, repartido entre las cuatro comidas. null si no ha activado la calculadora. */
export function dailyTarget(body: Body | null, quiz: QuizAnswers | null): CalorieResult | null {
  if (!body) return null;
  return estimateCalories(body, activityOf(String(quiz?.depFrec)), goalOf(quiz), MEALS.map((m) => m.id));
}

// Días como 'AAAA-MM-DD' en la hora de la persona: lo que cena a las 23:30 es de hoy, no de mañana (como saldría en UTC).
const pad = (n: number) => String(n).padStart(2, '0');
export const dayKey = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
/** Mediodía de ese día, para que los cambios de hora no lo muevan de fecha. */
export function dayDate(key: string): Date {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d, 12);
}
export function shiftDay(key: string, days: number): string {
  const d = dayDate(key);
  d.setDate(d.getDate() + days);
  return dayKey(d);
}
/** Los siete días, de lunes a domingo, de la semana de ese día. */
export function weekOf(key: string): string[] {
  const monday = shiftDay(key, -((dayDate(key).getDay() + 6) % 7));
  return Array.from({ length: 7 }, (_, i) => shiftDay(monday, i));
}
export function dayLabel(key: string, today = dayKey()): string {
  if (key === today) return 'Hoy';
  if (key === shiftDay(today, -1)) return 'Ayer';
  return capitalize(dayDate(key).toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' }));
}

export type DayTotal = { kcal: number; entries: number; /** Cosas apuntadas sin calorías. */ unknown: number };
export function dayTotal(log: FoodEntry[], day: string, meal?: Meal): DayTotal {
  const list = log.filter((e) => e.day === day && (!meal || e.meal === meal));
  return { kcal: list.reduce((s, e) => s + (e.kcal ?? 0), 0), entries: list.length, unknown: list.filter((e) => e.kcal === undefined).length };
}

/** Lo que suma cada comida de un día. */
export function mealTotals(log: FoodEntry[], day: string): Record<Meal, number> {
  return Object.fromEntries(MEALS.map((m) => [m.id, dayTotal(log, day, m.id).kcal])) as Record<Meal, number>;
}

/** Media de los días de la semana con algo apuntado y calorías. Hoy no cuenta: aún no ha acabado. */
export function weekAverage(log: FoodEntry[], day: string, today = dayKey()): number | null {
  const totals = weekOf(day).filter((d) => d < today).map((d) => dayTotal(log, d).kcal).filter((k) => k > 0);
  return totals.length ? Math.round(totals.reduce((a, b) => a + b, 0) / totals.length / 10) * 10 : null;
}

/** Algo que se puede apuntar: del catálogo, de fuera de casa o una receta de la app. */
export type Food = { id: string; name: string; emoji: string; recipeId?: string; portions: { label: string; kcal: number; macros: Macros }[]; kcal100?: number; macros100?: Macros };

const fromNutrition = (id: string, name: string, emoji: string, n: Nutrition): Food => ({
  id, name, emoji, kcal100: n.kcal, macros100: n.macros,
  portions: n.portions.map(([label, g]) => ({ label, kcal: (g * n.kcal) / 100, macros: scaleMacros(n.macros, g / 100) })),
});

type Candidate = { key: string; food: Food; extra: boolean };
const key = (s: string) => singularPhrase(normalize(s));
const CANDIDATES: Candidate[] = [
  ...EXTRA_FOODS.flatMap((f) => [f.name, ...(f.synonyms ?? [])].map((s) => ({ key: key(s), food: fromNutrition(f.id, f.name, f.emoji, f), extra: true }))),
  ...ALL_RECIPES.flatMap((r) => {
    const k = recipeKcal(r);
    return k ? [{ key: key(r.title), extra: true, food: { id: `receta:${r.id}`, name: r.title, emoji: r.emoji, recipeId: r.id, portions: [{ label: 'ración', kcal: k.perServing, macros: k.macros }] } }] : [];
  }),
  ...INGREDIENTS.flatMap((i) => (NUTRITION[i.id]
    ? [i.name, i.id.replace(/-/g, ' '), ...(i.synonyms ?? [])].map((s) => ({ key: key(s), food: fromNutrition(i.id, i.name, i.emoji, NUTRITION[i.id]), extra: false }))
    : [])),
].sort((a, b) => b.key.length - a.key.length);

function findFood(phrase: string): Candidate | undefined {
  const clean = key(phrase);
  return CANDIDATES.find((c) => c.key === clean) ?? CANDIDATES.find((c) => ` ${clean} `.includes(` ${c.key} `));
}

export type Said = { raw: string; food: Food | null; /** Índice de la porción propuesta. */ portion: number; count: number; /** Gramos dichos a mano ("150 g de pollo"). */ grams?: number };

function understand(part: string): Said {
  const hit = findFood(part);
  const grams = explicitGrams(part) ?? undefined;
  // "dos rebanadas de pan", "un plato de arroz": si nombra una de las porciones, se usa esa.
  const words = new Set(key(part).split(' '));
  const portion = hit ? Math.max(0, hit.food.portions.findIndex((p) => words.has(key(p.label).split(' ')[0]))) : 0;
  let count = grams === undefined ? countOf(part) ?? 1 : 1;
  // "medio aguacate" ya es la porción entera de "medio aguacate": no se vuelve a partir.
  if (hit && count === 0.5 && /^medi[oa]\b/.test(hit.food.portions[portion].label)) count = 1;
  return { raw: capitalize(part), food: hit?.food ?? null, portion, count: Math.min(Math.max(count, 0.5), 20), ...(grams === undefined ? {} : { grams }) };
}

/** Entiende "dos huevos, una tostada con tomate y un café con leche". */
export function parseEaten(text: string): Said[] {
  // Hay recetas con comas en el nombre: si todo el texto es una, es una sola cosa.
  if (text.trim() && findFood(text)?.key === key(text)) return [understand(text.trim())];
  // La coma decimal ("1,5 kg") no separa cosas.
  const parts = text.split(/,(?!\d)|[;\n]+|\.\s+|\.$/).flatMap((p) => {
    // Un plato con "y" en el nombre ("tostada con tomate y aceite") no se parte.
    if (findFood(p)?.key === key(p)) return [p];
    return p.split(/\s+(?:y|e)\s+/i);
  }).map((s) => s.trim().replace(/^(y|he comido|comi|comí|he desayunado|he cenado|desayuné|cené|me he comido)\s+/i, '')).filter((s) => normalize(s));
  return parts.flatMap((part) => {
    if (!/\scon\s/i.test(part)) return [understand(part)];
    const hit = findFood(part);
    if (hit?.key.includes(' con ')) return [understand(part)];
    // "arroz con pollo": son dos cosas, salvo que ninguna se conozca.
    const pieces = part.split(/\s+con\s+/i).map(understand);
    return pieces.some((p) => p.food) ? pieces : [understand(part)];
  });
}

export function kcalOf(food: Food, portion: number, count: number, grams?: number): number {
  if (grams !== undefined && food.kcal100 !== undefined) return round5((grams * food.kcal100) / 100);
  return round5(food.portions[portion].kcal * count);
}

export function macrosOf(food: Food, portion: number, count: number, grams?: number): Macros {
  if (grams !== undefined && food.macros100) return scaleMacros(food.macros100, grams / 100);
  return scaleMacros(food.portions[portion].macros, count);
}

export type MacroShare = { id: 'proteinas' | 'hidratos' | 'grasas'; label: string; grams: number; /** Parte de la energía que aporta, en %. */ percent: number };
const MACROS = [['proteinas', 'Proteínas', 4], ['hidratos', 'Hidratos', 4], ['grasas', 'Grasas', 9]] as const;
/** Macros de un día o de una comida: gramos y qué parte de la energía pone cada uno. Suma 100 % (o 0 si no hay nada). */
export function macroShares(log: FoodEntry[], day: string, meal?: Meal | null): MacroShare[] {
  const sum: Macros = [0, 0, 0];
  for (const e of log) if (e.day === day && (!meal || e.meal === meal)) e.macros?.forEach((g, i) => { sum[i] += g; });
  const energy = MACROS.map(([, , k], i) => sum[i] * k);
  const all = energy.reduce((a, b) => a + b, 0);
  const percent = energy.map((x) => (all ? Math.round((x / all) * 100) : 0));
  // El redondeo puede dejar 99 o 101: la diferencia va al mayor.
  if (all) percent[percent.indexOf(Math.max(...percent))] += 100 - percent.reduce((a, b) => a + b, 0);
  return MACROS.map(([id, label], i) => ({ id, label, grams: Math.round(sum[i]), percent: percent[i] }));
}

export const countLabel = (n: number) => (n % 1 === 0.5 ? `${Math.floor(n) || ''}½` : String(Math.round(n * 100) / 100).replace('.', ','));

/** "2 rebanadas", "½ plato (80 g en seco)". */
export function portionLabel(label: string, count: number): string {
  if (count <= 1) return `${countLabel(count)} ${label}`;
  const [first, ...rest] = label.split(' ');
  if (/^medi[oa]$/.test(first)) return `${countLabel(count)} × ${label}`;
  const plural = /[aeiouáéú]$/i.test(first) ? `${first}s` : `${first.replace('ón', 'on').replace('ín', 'in')}es`;
  return [countLabel(count), plural, ...rest].join(' ');
}

/** Un picoteo recomendado no debería ser un plato: hasta estas calorías por ración. */
const SNACK_MAX = 260;

/**
 * Recetas recomendadas para una comida: primero las que salen con lo que hay en casa (mismo orden que "¿Qué ceno hoy?")
 * y detrás las que encajan con la persona aunque falten cosas. Respeta siempre dieta, alergias y utensilios.
 */
export function mealPicks(meal: Meal, pantry: PantryItem[], profile: Profile, max = 6): { recipe: Recipe; missing: string[] }[] {
  const fits = (r: Recipe) => {
    if (!fitsProfile(r, profile)) return false;
    if (meal === 'snack') return r.meal === 'snack' || (recipeKcal(r)?.perServing ?? Infinity) <= SNACK_MAX;
    return meal === 'desayuno' ? r.meal === 'desayuno' : r.meal !== 'desayuno' && r.meal !== 'snack';
  };
  const pool = ALL_RECIPES.filter(fits);
  const home = [...suggest(pool, pantry, profile), ...suggest(pool, pantry, profile, { meal: 'desayuno' })].sort((a, b) => b.score - a.score);
  const rest = pool.filter((r) => !home.some((h) => h.recipe.id === r.id))
    .map((recipe) => ({ recipe, missing: recipe.ingredients.filter((ri) => !ri.optional && !isAvailable(pantry, ri.id)).map((ri) => ri.id) }))
    .sort((a, b) => prefsScore(b.recipe, profile.prefs) - b.missing.length - (prefsScore(a.recipe, profile.prefs) - a.missing.length));
  return [...home.map(({ recipe, missing }) => ({ recipe, missing })), ...rest].slice(0, max);
}

/** Lo último que ha apuntado, sin repetir, para volver a apuntarlo con un toque. */
export function recentFoods(log: FoodEntry[], max = 6): FoodEntry[] {
  const seen = new Set<string>();
  const out: FoodEntry[] = [];
  for (let i = log.length - 1; i >= 0 && out.length < max; i -= 1) {
    const e = log[i];
    if (seen.has(e.name)) continue;
    seen.add(e.name);
    out.push(e);
  }
  return out;
}
