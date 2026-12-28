import type { Body, Meal, QuizAnswers } from '@/data/types';

export type CalorieGoal = 'mantener' | 'bajar' | 'subir' | 'mejor';
export type Activity = 'nada' | 'poco' | 'medio' | 'mucho';

export const MIN_AGE = 18;
const FACTOR: Record<Activity, number> = { nada: 1.2, poco: 1.375, medio: 1.55, mucho: 1.725 };
/** Ajuste sobre el gasto: nunca más de un 20 % de déficit. */
const GOAL_ADJUST: Record<CalorieGoal, number> = { mantener: 0, bajar: -0.15, subir: 0.1, mejor: 0 };
const FLOOR = { hombre: 1500, mujer: 1200, nd: 1350 };
/** Reparto orientativo del día entre comidas. */
const SPLIT: Record<Meal, number> = { desayuno: 0.25, comida: 0.35, cena: 0.3, snack: 0.1 };

export type CalorieResult = {
  /** Calorías de mantenimiento (gasto estimado). */
  maintenance: number;
  /** Calorías diarias orientativas ya con el objetivo. */
  target: number;
  /** true si el objetivo se ha subido hasta el mínimo razonable. */
  raisedToMinimum: boolean;
  /** true si pidió bajar de peso pero ya está por debajo de lo saludable: no se le resta nada. */
  noDeficit: boolean;
  perMeal: Partial<Record<Meal, number>>;
};

export function validBody(b: Partial<Body>): b is Body {
  return (
    typeof b.age === 'number' && b.age >= MIN_AGE && b.age <= 99 &&
    typeof b.heightCm === 'number' && b.heightCm >= 120 && b.heightCm <= 230 &&
    typeof b.weightKg === 'number' && b.weightKg >= 30 && b.weightKg <= 250 &&
    (b.sex === 'hombre' || b.sex === 'mujer' || b.sex === 'nd')
  );
}

/** Fórmula de Mifflin-St Jeor. Con sexo "nd" se usa el punto intermedio. */
export function basalMetabolism(b: Body): number {
  const base = 10 * b.weightKg + 6.25 * b.heightCm - 5 * b.age;
  return base + (b.sex === 'hombre' ? 5 : b.sex === 'mujer' ? -161 : -78);
}

export function activityOf(frequency: string | undefined): Activity {
  if (frequency === 'mucho' || frequency === 'medio' || frequency === 'poco') return frequency;
  return 'nada';
}

const round10 = (n: number) => Math.round(n / 10) * 10;

/** Índice de masa corporal por debajo del cual no se propone nunca un déficit (referencia OMS). */
const MIN_BMI = 18.5;

/** Estimación orientativa. Devuelve null si no se puede calcular (menor de edad o datos fuera de rango). */
export function estimateCalories(body: Partial<Body>, activity: Activity, goal: CalorieGoal, meals: Meal[] = ['desayuno', 'comida', 'cena']): CalorieResult | null {
  if (!validBody(body)) return null;
  const maintenance = basalMetabolism(body) * FACTOR[activity];
  const noDeficit = goal === 'bajar' && body.weightKg / (body.heightCm / 100) ** 2 < MIN_BMI;
  const wanted = maintenance * (1 + (noDeficit ? 0 : GOAL_ADJUST[goal]));
  const floor = FLOOR[body.sex];
  const raisedToMinimum = wanted < floor;
  const target = round10(Math.max(wanted, floor));
  const chosen = meals.length ? meals : (['desayuno', 'comida', 'cena'] as Meal[]);
  const total = chosen.reduce((sum, m) => sum + SPLIT[m], 0);
  const perMeal: Partial<Record<Meal, number>> = {};
  for (const m of chosen) perMeal[m] = round10((target * SPLIT[m]) / total);
  return { maintenance: round10(maintenance), target, raisedToMinimum, noDeficit, perMeal };
}

export function goalOf(answers: QuizAnswers | null): CalorieGoal {
  const g = answers?.calMeta;
  return g === 'bajar' || g === 'subir' || g === 'mejor' ? g : 'mantener';
}
