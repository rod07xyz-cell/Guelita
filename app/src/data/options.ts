import type { Allergen, Diet, Utensil } from './types';

export const DIETS: { id: Diet; label: string }[] = [
  { id: 'todo', label: 'Como de todo' },
  { id: 'vegetariana', label: 'Vegetariana' },
  { id: 'vegana', label: 'Vegana' },
];

export const ALLERGENS: { id: Allergen; label: string }[] = [
  { id: 'gluten', label: 'Gluten' },
  { id: 'lactosa', label: 'Lactosa' },
  { id: 'huevo', label: 'Huevo' },
  { id: 'frutos-secos', label: 'Frutos secos' },
  { id: 'pescado', label: 'Pescado' },
  { id: 'marisco', label: 'Marisco' },
];

export const UTENSILS: { id: Utensil; label: string }[] = [
  { id: 'sarten', label: '🍳 Sartén' },
  { id: 'olla', label: '🍲 Olla o cazo' },
  { id: 'micro', label: '📦 Microondas' },
  { id: 'horno', label: '🔥 Horno' },
];

export const UTENSIL_SHORT: Record<Utensil, string> = { sarten: 'sartén', olla: 'olla', micro: 'micro', horno: 'horno' };

export function toggle<T>(list: T[], value: T): T[] {
  return list.includes(value) ? list.filter((v) => v !== value) : [...list, value];
}
