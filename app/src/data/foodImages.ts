import { categoryOf, type FoodCategory } from '@/lib/category';
import type { PantryItem } from '@/data/types';

import itemImages from './itemImages.json';

/**
 * Tipos que ya tienen foto en public/comida/<tipo>.webp (render casi fotográfico, genérico,
 * con fondo transparente). Si falta alguno, ese tipo se ve como pegatina rotulada.
 */
export const FOOD_IMAGES: ReadonlySet<FoodCategory> = new Set<FoodCategory>(['lacteos', 'huevos', 'carne', 'pescado', 'verdura', 'fruta', 'bebidas', 'latas', 'pasta-arroz', 'congelados', 'especias-salsas', 'pan-dulce']);

/**
 * Alimentos con foto propia en public/comida/i/<id>.webp: vistos de frente y un poco desde arriba,
 * como se ven al abrir la nevera, para que las baldas parezcan llenas de verdad.
 * Se rellena con scripts/cortar-sprites.py.
 */
export const ITEM_IMAGES: ReadonlySet<string> = new Set<string>(itemImages);

/** La foto que le toca a un alimento: la suya, la de su tipo o ninguna (pegatina rotulada). */
export function photoOf(item: Pick<PantryItem, 'ingredientId' | 'zone'>): string | null {
  if (item.ingredientId && ITEM_IMAGES.has(item.ingredientId)) return `/comida/i/${item.ingredientId}.webp`;
  const cat = categoryOf(item);
  return FOOD_IMAGES.has(cat) ? `/comida/${cat}.webp` : null;
}
