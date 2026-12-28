import { getIngredient } from '@/data/ingredients';
import type { Body, CookLog, FoodEntry, Ingredient, PantryItem, Profile, QuizAnswers, Stock, Zone } from '@/data/types';
import type { Activity, CalorieGoal } from '@/lib/calories';
import { addDays, daysUntil } from '@/lib/dates';
import type { FridgeMode, Spot } from '@/lib/placement';

export type State = {
  hydrated: boolean;
  profile: Profile | null;
  pantry: PantryItem[];
  cookLog: CookLog[];
  lastReviewAt: string | null;
  fridgeMode: FridgeMode;
  /** Respuestas del cuestionario de bienvenida (null: todavía no lo ha hecho). */
  quiz: QuizAnswers | null;
  /** Datos para la calculadora de calorías; solo si la persona los dio. */
  body: Body | null;
  /** Lo que ha ido comiendo, en el orden en que lo apuntó. */
  foodLog: FoodEntry[];
};

export const initialState: State = {
  hydrated: false,
  profile: null,
  pantry: [],
  cookLog: [],
  lastReviewAt: null,
  fridgeMode: 'ordenada',
  quiz: null,
  body: null,
  foodLog: [],
};

export type NewItem = { ingredient: Ingredient | null; name: string; zone?: Zone };
export type CookResult = Record<string, 'queda' | 'poco' | 'acabado'>;
export type ReviewAnswer = 'hay' | 'poco' | 'no';

export type Action =
  | { type: 'hydrate'; state: Partial<State> }
  | { type: 'setProfile'; profile: Profile }
  | { type: 'finishQuiz'; profile: Profile; quiz: QuizAnswers; body: Body | null }
  | { type: 'clearBody' }
  | { type: 'setBody'; body: Body; activity: Activity; goal: CalorieGoal }
  | { type: 'logFood'; entries: Omit<FoodEntry, 'id'>[]; now: string }
  | { type: 'removeFood'; id: string }
  | { type: 'clearFoodLog' }
  | { type: 'addItems'; items: NewItem[]; now: string }
  | { type: 'setStock'; id: string; stock: Stock; now: string }
  | { type: 'removeItem'; id: string }
  | { type: 'toggleBasic'; ingredientId: string; now: string }
  | { type: 'cook'; recipeId: string; result: CookResult; now: string }
  | { type: 'review'; id: string; answer: ReviewAnswer; now: string }
  | { type: 'finishReview'; now: string }
  | { type: 'setFridgeMode'; mode: FridgeMode }
  | { type: 'moveItem'; id: string; spot: Spot }
  | { type: 'reset' };

let counter = 0;
function newId(now: string): string {
  counter += 1;
  return `${Date.parse(now).toString(36)}-${counter.toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

function makeItem(item: NewItem, now: string): PantryItem {
  const ing = item.ingredient;
  return {
    id: newId(now),
    ingredientId: ing?.id ?? null,
    name: ing?.name ?? item.name,
    emoji: ing?.emoji ?? '🛒',
    zone: item.zone ?? ing?.zone ?? 'despensa',
    stock: 'hay',
    addedAt: now,
    expiresAt: ing?.shelfDays ? addDays(new Date(now), ing.shelfDays).toISOString() : undefined,
    reviewedAt: now,
  };
}

export function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'hydrate':
      return { ...state, ...action.state, hydrated: true };
    case 'setProfile':
      return { ...state, profile: action.profile };
    case 'finishQuiz':
      return { ...state, profile: action.profile, quiz: action.quiz, body: action.body };
    case 'clearBody': {
      // Se borran las medidas y lo que dependía de ellas, pero no el resto del cuestionario.
      const { calEdad: _a, calAltura: _h, calPeso: _w, calSexo: _s, ...quiz } = state.quiz ?? {};
      return { ...state, body: null, quiz: state.quiz ? { ...quiz, calQuiere: 'no' } : null };
    }
    case 'setBody': {
      // Las mismas claves que el cuestionario, para que al repetirlo salgan los datos nuevos.
      const { age, sex, heightCm, weightKg } = action.body;
      const quiz: QuizAnswers = { ...state.quiz, calQuiere: 'si', calEdad: age, calSexo: sex, calAltura: heightCm, calPeso: weightKg, depFrec: action.activity, calMeta: action.goal };
      return { ...state, body: action.body, quiz };
    }
    case 'logFood':
      return { ...state, foodLog: [...state.foodLog, ...action.entries.map((e) => ({ ...e, id: newId(action.now) }))] };
    case 'removeFood':
      return { ...state, foodLog: state.foodLog.filter((e) => e.id !== action.id) };
    case 'clearFoodLog':
      return { ...state, foodLog: [] };
    case 'addItems': {
      let pantry = state.pantry;
      for (const item of action.items) {
        const existing = item.ingredient ? pantry.find((p) => p.ingredientId === item.ingredient!.id) : undefined;
        if (existing) {
          // Volver a comprarlo lo deja como nuevo: stock lleno y caducidad desde hoy.
          const fresh = makeItem(item, action.now);
          pantry = pantry.map((p) =>
            p.id === existing.id ? { ...p, stock: 'hay', expiresAt: fresh.expiresAt, reviewedAt: action.now } : p,
          );
        } else {
          pantry = [...pantry, makeItem(item, action.now)];
        }
      }
      return { ...state, pantry };
    }
    case 'setStock':
      return {
        ...state,
        pantry: state.pantry.map((p) => (p.id === action.id ? { ...p, stock: action.stock, reviewedAt: action.now } : p)),
      };
    case 'removeItem':
      return { ...state, pantry: state.pantry.filter((p) => p.id !== action.id) };
    case 'toggleBasic': {
      const existing = state.pantry.find((p) => p.ingredientId === action.ingredientId);
      if (existing) return { ...state, pantry: state.pantry.filter((p) => p.id !== existing.id) };
      const ing = getIngredient(action.ingredientId);
      if (!ing) return state;
      return { ...state, pantry: [...state.pantry, makeItem({ ingredient: ing, name: ing.name }, action.now)] };
    }
    case 'cook': {
      let saved = 0;
      const pantry: PantryItem[] = [];
      for (const p of state.pantry) {
        const r = p.ingredientId ? action.result[p.ingredientId] : undefined;
        if (!r) {
          pantry.push(p);
          continue;
        }
        const d = daysUntil(p.expiresAt, new Date(action.now));
        if (d !== undefined && d <= 3) saved += 1;
        if (r === 'acabado') continue;
        pantry.push({ ...p, stock: r === 'poco' ? 'poco' : p.stock, reviewedAt: action.now });
      }
      return {
        ...state,
        pantry,
        cookLog: [...state.cookLog, { recipeId: action.recipeId, date: action.now, saved }],
      };
    }
    case 'review': {
      if (action.answer === 'no') return { ...state, pantry: state.pantry.filter((p) => p.id !== action.id) };
      return {
        ...state,
        pantry: state.pantry.map((p) =>
          p.id === action.id ? { ...p, stock: action.answer as Stock, reviewedAt: action.now } : p,
        ),
      };
    }
    case 'finishReview':
      return { ...state, lastReviewAt: action.now };
    case 'setFridgeMode':
      return { ...state, fridgeMode: action.mode };
    case 'moveItem':
      return { ...state, pantry: state.pantry.map((p) => (p.id === action.id ? { ...p, spot: action.spot } : p)) };
    case 'reset':
      return { ...initialState, hydrated: true };
  }
}

/**
 * Qué hacer por defecto con cada ingrediente al cocinar: lo de granel (arroz, aceite) y lo opcional
 * suele quedar; el resto se da por acabado. El usuario lo corrige con un toque.
 */
export function defaultCookResult(used: { id: string; optional?: boolean }[]): CookResult {
  const out: CookResult = {};
  for (const { id, optional } of used) {
    const ing = getIngredient(id);
    if (!ing || ing.always) continue;
    out[id] = ing.bulk || optional ? 'queda' : 'acabado';
  }
  return out;
}
