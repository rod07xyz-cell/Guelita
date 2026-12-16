import type { PantryItem } from '@/data/types';

/**
 * Tipos de comida con foto genérica: la nevera no tiene que enseñar tu marca de yogur,
 * solo que hay yogures. Cada tipo tendrá su imagen en /comida/<tipo>.webp.
 */
export type FoodCategory =
  | 'lacteos' | 'huevos' | 'carne' | 'pescado' | 'verdura' | 'fruta'
  | 'bebidas' | 'latas' | 'pasta-arroz' | 'congelados' | 'especias-salsas' | 'pan-dulce';

export const CATEGORY_LABEL: Record<FoodCategory, string> = {
  lacteos: 'lácteos', huevos: 'huevos', carne: 'carne', pescado: 'pescado', verdura: 'verdura', fruta: 'fruta',
  bebidas: 'bebidas', latas: 'latas y botes', 'pasta-arroz': 'pasta y arroz', congelados: 'congelados',
  'especias-salsas': 'especias y salsas', 'pan-dulce': 'pan y dulce',
};

const GROUPS: Record<FoodCategory, string[]> = {
  lacteos: ['leche', 'yogur', 'queso', 'mantequilla', 'nata', 'tofu'],
  huevos: ['huevos'],
  carne: ['pollo', 'carne-picada', 'lomo', 'chorizo', 'jamon', 'bacon', 'salchichas'],
  pescado: ['salmon', 'atun'],
  verdura: ['tomate', 'lechuga', 'zanahoria', 'pimiento', 'calabacin', 'champinones', 'espinacas', 'brocoli', 'pepino', 'patatas', 'cebolla', 'ajo', 'aguacate'],
  fruta: ['limon', 'platano', 'manzana', 'nueces', 'frutos-rojos'],
  bebidas: ['bebida-avena', 'agua'],
  latas: ['lentejas', 'garbanzos', 'alubias', 'tomate-frito', 'maiz', 'caldo'],
  'pasta-arroz': ['pasta', 'arroz', 'harina', 'avena', 'tortillas-trigo', 'cereales'],
  congelados: ['guisantes', 'verduras-cong', 'pizza', 'gambas', 'merluza'],
  'especias-salsas': ['sal', 'aceite', 'pimenton', 'oregano', 'comino', 'curry', 'azucar', 'chia', 'miel', 'levadura', 'canela'],
  'pan-dulce': ['pan', 'galletas', 'cacao'],
};

const BY_ID: Record<string, FoodCategory> = Object.fromEntries(
  (Object.entries(GROUPS) as [FoodCategory, string[]][]).flatMap(([cat, ids]) => ids.map((id) => [id, cat])),
);

export function categoryOf(item: Pick<PantryItem, 'ingredientId' | 'zone'>): FoodCategory {
  if (item.zone === 'congelador') return 'congelados';
  const known = item.ingredientId ? BY_ID[item.ingredientId] : undefined;
  if (known) return known;
  // Lo desconocido: si va en la nevera suele ser algo fresco; si no, de bote.
  return item.zone === 'nevera' ? 'lacteos' : 'latas';
}
