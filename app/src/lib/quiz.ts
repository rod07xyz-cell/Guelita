import { STEPS, TASTE_CARDS, type Step } from '@/data/quiz';
import type { Body, Meal, Prefs, Profile, QuizAnswers, Utensil } from '@/data/types';

import { validBody } from './calories';

/** Siguiente pregunta que toca, saltándose las que no vienen al caso según lo respondido. Devuelve -1 al acabar. */
export function nextIndex(from: number, answers: QuizAnswers, steps: Step[] = STEPS): number {
  for (let i = from + 1; i < steps.length; i += 1) if (!steps[i].skip?.(answers)) return i;
  return -1;
}

/** Cuántas preguntas se van a ver con lo respondido hasta ahora (para la barra de progreso). */
export function visibleCount(answers: QuizAnswers, steps: Step[] = STEPS): number {
  return steps.filter((s) => !s.skip?.(answers)).length;
}

const labelOf = (step: Step | undefined, value: unknown): string | undefined =>
  step && 'options' in step ? step.options.find((o) => o.value === value)?.label : undefined;

const list = (items: string[]) => (items.length <= 1 ? items.join('') : `${items.slice(0, -1).join(', ')} y ${items[items.length - 1]}`);

const TIEMPO: Record<string, string> = { '15': 'de hasta 15 minutos', '30': 'de hasta 30 minutos', '45': 'de hasta 45 minutos', '90': 'de cualquier duración' };
const FRENA: Record<string, string> = {
  que: 'que no sepas qué cocinar', tiempo: 'que te falta tiempo', estropea: 'que no se te estropee la comida',
  recoger: 'que dan poca pereza', saber: 'que no sepas cocinar bien', gasto: 'que no gasten demasiado',
};

/** Rellena {casa}, {utensilios}, {tiempo} y {frena} con lo que la persona contestó. */
export function renderTemplate(text: string, answers: QuizAnswers, steps: Step[] = STEPS): string {
  const byId = (id: string) => steps.find((s) => s.id === id);
  const values: Record<string, string> = {
    casa: (labelOf(byId('casa'), answers.casa) ?? 'tu cocina').toLowerCase(),
    utensilios: list(
      (Array.isArray(answers.utensilios) ? answers.utensilios : [])
        .map((v) => labelOf(byId('utensilios'), v)?.toLowerCase())
        .filter((x): x is string => Boolean(x) && x !== 'nada de esto (solo microondas)'),
    ) || 'el microondas',
    tiempo: TIEMPO[String(answers.tiempo)] ?? 'rápidas',
    frena: FRENA[String(answers.frena)] ?? 'que te encajen',
  };
  return text.replace(/\{(\w+)\}/g, (_m, key: string) => values[key] ?? '');
}

const UTENSIL_MAP: Record<string, Utensil[]> = { fuegos: ['sarten', 'olla'], sarten: ['sarten'], olla: ['olla'], horno: ['horno'], micro: ['micro'], nada: ['micro'] };

export function utensilsFrom(answers: QuizAnswers): Utensil[] {
  const picked = Array.isArray(answers.utensilios) ? answers.utensilios : [];
  const out = new Set<Utensil>();
  for (const v of picked) for (const u of UTENSIL_MAP[v] ?? []) out.add(u);
  return out.size ? [...out] : ['sarten'];
}

export function prefsFrom(answers: QuizAnswers): Prefs {
  const liked: string[] = [];
  const disliked: string[] = [];
  for (const card of TASTE_CARDS) {
    const a = answers[`gusto_${card.id}`];
    if (a === 'si') liked.push(...card.ingredients);
    if (a === 'no') disliked.push(...card.ingredients);
  }
  // Un ingrediente que le gusta en un plato no cuenta como rechazado por otro.
  const dislikedOnly = [...new Set(disliked)].filter((i) => !liked.includes(i));
  const level = answers.nivel;
  const budget = answers.presupuesto;
  const meals = (Array.isArray(answers.comidas) ? answers.comidas : []).filter((m): m is Meal => ['desayuno', 'comida', 'cena', 'snack'].includes(m));
  return {
    maxMinutes: answers.tiempo ? Number(answers.tiempo) : undefined,
    level: level === 'empiezo' || level === 'defiendo' || level === 'bien' ? level : undefined,
    budget: budget === 'bajo' || budget === 'medio' || budget === 'alto' || budget === 'sin' ? budget : undefined,
    meals: meals.length ? meals : undefined,
    liked: [...new Set(liked)],
    disliked: dislikedOnly,
  };
}

/** Une lo que ya tenía la persona (dieta y alergias se cambian desde Ajustes) con lo que contestó. */
export function profileFrom(answers: QuizAnswers, previous: Profile | null): Profile {
  return {
    name: typeof answers.name === 'string' ? answers.name.trim() : previous?.name ?? '',
    diet: previous?.diet ?? 'todo',
    allergens: previous?.allergens ?? [],
    utensils: utensilsFrom(answers),
    prefs: prefsFrom(answers),
  };
}

export function bodyFrom(answers: QuizAnswers): Body | null {
  if (answers.calQuiere !== 'si') return null;
  const body = { age: Number(answers.calEdad), sex: answers.calSexo as Body['sex'], heightCm: Number(answers.calAltura), weightKg: Number(answers.calPeso) };
  return validBody(body) ? body : null;
}

/** Qué feedback toca en una escala 1-5. */
export function likertBand(value: number): 'low' | 'mid' | 'high' {
  return value <= 2 ? 'low' : value === 3 ? 'mid' : 'high';
}
