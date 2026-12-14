import type { FoodCategory } from '@/lib/category';

/**
 * Tipos que ya tienen foto en public/comida/<tipo>.webp (render casi fotográfico, genérico,
 * con fondo transparente). Si falta alguno, ese tipo se ve como pegatina rotulada.
 */
export const FOOD_IMAGES: ReadonlySet<FoodCategory> = new Set<FoodCategory>(['lacteos', 'huevos', 'carne', 'pescado', 'verdura', 'fruta', 'bebidas', 'latas', 'pasta-arroz', 'congelados', 'especias-salsas', 'pan-dulce']);
