import type { FoodCategory } from '@/lib/category';

/**
 * Tipos que ya tienen foto en public/comida/<tipo>.webp. Mientras falte alguna, ese tipo se ve
 * como etiqueta rotulada. Añadir aquí el tipo en cuanto se suba su imagen.
 */
export const FOOD_IMAGES: ReadonlySet<FoodCategory> = new Set<FoodCategory>([]);
