/**
 * Calorías de los alimentos, para la calculadora diaria ("Mi día").
 *
 * Fuente: USDA FoodData Central, SR Legacy (dominio público), en crudo o en seco salvo que se diga otra cosa.
 * Lo marcado con "aprox." no está ahí (platos y productos españoles): son valores típicos y conviene que los
 * revise un nutricionista. Los gramos por unidad, puñado o cucharada también son medidas caseras aproximadas.
 */

/** Medidas caseras que salen en las cantidades de las recetas. */
export type Measure = 'cucharada' | 'cucharadita' | 'punado' | 'vaso' | 'lata' | 'bote' | 'chorrito' | 'hilo' | 'trozo' | 'rallado';

export type Nutrition = {
  /** kcal por 100 g (o 100 ml). */
  kcal: number;
  /** Formas de contarlo al apuntarlo. La primera es la que se propone. Nombre en singular. */
  portions: [label: string, grams: number][];
  /** Gramos de una unidad en las recetas ("2 huevos"). Sin valor: la primera porción. */
  unit?: number;
  /** Medidas de este alimento cuando no valen las generales (MEASURES). */
  measures?: Partial<Record<Measure, number>>;
};

/** Gramos de cada medida si el alimento no dice otra cosa. */
export const MEASURES: Partial<Record<Measure, number>> = { cucharada: 12, cucharadita: 4, punado: 30, vaso: 200, chorrito: 8, hilo: 8 };

/** Por id del catálogo de ingredientes (src/data/ingredients.ts). */
export const NUTRITION: Record<string, Nutrition> = {
  sal: { kcal: 0, portions: [['pizca', 1]] },
  agua: { kcal: 0, portions: [['vaso', 200]] },
  aceite: { kcal: 884, portions: [['cucharada', 10], ['chorrito', 8]], measures: { cucharada: 10 } },
  arroz: { kcal: 365, portions: [['plato (80 g en seco)', 80]], measures: { vaso: 120, punado: 40, cucharada: 15 } },
  pasta: { kcal: 371, portions: [['plato (80 g en seco)', 80]], measures: { punado: 40 } },
  pan: { kcal: 272, portions: [['rebanada', 30], ['trozo de barra (60 g)', 60], ['barra', 250]] },
  harina: { kcal: 364, portions: [['cucharada', 10]], measures: { cucharada: 10, vaso: 120 } },
  azucar: { kcal: 387, portions: [['cucharadita', 5], ['sobre', 7]], measures: { cucharadita: 5 } },
  lentejas: { kcal: 116, portions: [['plato', 250]], unit: 400, measures: { bote: 400, lata: 400, punado: 60 } },
  garbanzos: { kcal: 139, portions: [['plato', 200]], unit: 400, measures: { bote: 400, lata: 400, punado: 60 } },
  alubias: { kcal: 114, portions: [['plato', 250]], unit: 400, measures: { bote: 400, lata: 400, punado: 60 } },
  atun: { kcal: 198, portions: [['lata', 52]], measures: { lata: 52 } },
  'tomate-frito': { kcal: 80 /* aprox. */, portions: [['cucharada', 15]], unit: 200, measures: { cucharada: 15, bote: 350, lata: 200 } },
  avena: { kcal: 379, portions: [['cucharada', 10], ['bol (50 g)', 50]], measures: { cucharada: 10, vaso: 90 } },
  pimenton: { kcal: 282, portions: [['cucharadita', 2]], measures: { cucharadita: 2 } },
  oregano: { kcal: 265, portions: [['cucharadita', 1]], measures: { cucharadita: 1 } },
  comino: { kcal: 375, portions: [['cucharadita', 2]], measures: { cucharadita: 2 } },
  curry: { kcal: 325, portions: [['cucharadita', 2]], measures: { cucharadita: 2 } },
  caldo: { kcal: 6, portions: [['taza', 250]], unit: 500, measures: { vaso: 250 } },
  'tortillas-trigo': { kcal: 306, portions: [['tortilla', 45]] },
  patatas: { kcal: 77, portions: [['patata mediana', 170]] },
  cebolla: { kcal: 40, portions: [['media cebolla', 60]], unit: 120, measures: { trozo: 30 } },
  ajo: { kcal: 149, portions: [['diente', 4]] },
  platano: { kcal: 89, portions: [['unidad', 110]] },
  manzana: { kcal: 52, portions: [['unidad', 170]] },
  galletas: { kcal: 406, portions: [['galleta', 7]] },
  chia: { kcal: 486, portions: [['cucharada', 12]] },
  miel: { kcal: 304, portions: [['cucharada', 20], ['cucharadita', 7]], measures: { cucharada: 20, cucharadita: 7 } },
  cereales: { kcal: 384, portions: [['bol (30 g)', 30]] },
  levadura: { kcal: 53, portions: [['cucharadita', 4]], unit: 15 },
  canela: { kcal: 247, portions: [['cucharadita', 2]], measures: { cucharadita: 2 } },
  cacao: { kcal: 380 /* aprox., soluble con azúcar */, portions: [['cucharada', 10]], measures: { cucharada: 10, cucharadita: 4 } },
  nueces: { kcal: 654, portions: [['puñado', 30], ['unidad', 4]], unit: 4 },
  huevos: { kcal: 143, portions: [['unidad', 55]] },
  leche: { kcal: 61, portions: [['vaso', 200]] },
  'bebida-avena': { kcal: 45 /* aprox. */, portions: [['vaso', 200]] },
  yogur: { kcal: 61, portions: [['unidad', 125]] },
  queso: { kcal: 356, portions: [['loncha', 20], ['puñado rallado', 30]], measures: { rallado: 30, trozo: 30 } },
  mantequilla: { kcal: 717, portions: [['nuez (10 g)', 10]], measures: { trozo: 10 } },
  nata: { kcal: 195, portions: [['cucharada', 15]], unit: 200, measures: { cucharada: 15 } },
  pollo: { kcal: 120, portions: [['filete (125 g)', 125], ['pechuga (200 g)', 200]], unit: 200 },
  'carne-picada': { kcal: 254, portions: [['ración (125 g)', 125]] },
  lomo: { kcal: 143, portions: [['filete', 80]] },
  chorizo: { kcal: 407, portions: [['rodaja', 8], ['trozo', 40]], unit: 40, measures: { trozo: 40 } },
  jamon: { kcal: 107, portions: [['loncha', 20]], measures: { trozo: 40 } },
  bacon: { kcal: 393, portions: [['loncha', 15]], measures: { punado: 50 } },
  salchichas: { kcal: 290, portions: [['unidad', 45]] },
  salmon: { kcal: 208, portions: [['lomo (150 g)', 150]] },
  tofu: { kcal: 120 /* aprox. */, portions: [['ración (125 g)', 125]], measures: { trozo: 125 } },
  tomate: { kcal: 18, portions: [['unidad', 120]] },
  'frutos-rojos': { kcal: 45, portions: [['puñado', 60]], measures: { punado: 60 } },
  lechuga: { kcal: 15, portions: [['bol', 80]], unit: 300, measures: { punado: 40 } },
  zanahoria: { kcal: 41, portions: [['unidad', 70]] },
  pimiento: { kcal: 26, portions: [['unidad', 160]], measures: { trozo: 40 } },
  calabacin: { kcal: 17, portions: [['unidad', 250]] },
  champinones: { kcal: 22, portions: [['puñado', 70]], unit: 15, measures: { punado: 70 } },
  espinacas: { kcal: 23, portions: [['puñado', 40]], unit: 200, measures: { punado: 40 } },
  brocoli: { kcal: 34, portions: [['ración (150 g)', 150]], unit: 350, measures: { punado: 80 } },
  limon: { kcal: 29, portions: [['unidad', 80]], measures: { chorrito: 10 } },
  aguacate: { kcal: 160, portions: [['medio aguacate', 75]], unit: 150 },
  pepino: { kcal: 15, portions: [['unidad', 200]] },
  maiz: { kcal: 64, portions: [['cucharada', 15], ['lata', 140]], measures: { cucharada: 15, lata: 140 } },
  guisantes: { kcal: 77, portions: [['puñado', 60]], measures: { punado: 60 } },
  'verduras-cong': { kcal: 72, portions: [['puñado', 80], ['plato', 200]], unit: 200, measures: { punado: 80 } },
  pizza: { kcal: 268, portions: [['media pizza', 175], ['pizza entera', 350]], unit: 350 },
  gambas: { kcal: 85, portions: [['ración (100 g)', 100]], unit: 12, measures: { punado: 80 } },
  merluza: { kcal: 90, portions: [['filete', 125]] },
};

export type ExtraFood = Nutrition & { id: string; name: string; emoji: string; synonyms?: string[]; /** Foto que se le parece: id de un ingrediente con foto o un tipo de public/comida. */ like?: string };

/** Cosas que se comen pero no se guardan en la nevera (bar, cafetería, comida para llevar). Solo sirven para apuntar. */
export const EXTRA_FOODS: ExtraFood[] = [
  { id: 'cafe-leche', name: 'Café con leche', emoji: '☕', kcal: 35 /* aprox. */, portions: [['taza', 200]], synonyms: ['cafe con leche', 'capuchino'], like: 'leche' },
  { id: 'cafe', name: 'Café solo', emoji: '☕', kcal: 2, portions: [['taza', 60]], synonyms: ['cafe', 'cafe solo'] },
  { id: 'te', name: 'Té o infusión', emoji: '🍵', kcal: 1, portions: [['taza', 200]], synonyms: ['te', 'infusion', 'manzanilla'] },
  { id: 'zumo', name: 'Zumo de naranja', emoji: '🧃', kcal: 45, portions: [['vaso', 200]], synonyms: ['zumo'], like: 'bebidas' },
  { id: 'refresco', name: 'Refresco', emoji: '🥤', kcal: 42, portions: [['lata', 330], ['vaso', 200]], synonyms: ['coca cola', 'cocacola', 'fanta', 'nestea', 'aquarius'] },
  { id: 'refresco-zero', name: 'Refresco sin azúcar', emoji: '🥤', kcal: 0, portions: [['lata', 330]], synonyms: ['coca cola zero', 'cocacola zero', 'refresco zero', 'coca cola light'] },
  { id: 'cerveza', name: 'Cerveza', emoji: '🍺', kcal: 43, portions: [['caña', 200], ['tercio', 330]], synonyms: ['caña', 'tercio', 'birra'] },
  { id: 'vino', name: 'Vino', emoji: '🍷', kcal: 83, portions: [['copa', 150]], synonyms: ['copa de vino', 'vino tinto', 'vino blanco'] },
  { id: 'sidra', name: 'Sidra', emoji: '🍏', kcal: 45 /* aprox. */, portions: [['culín', 100], ['botella', 700]] },
  { id: 'naranja', name: 'Naranja', emoji: '🍊', kcal: 47, portions: [['unidad', 150]], like: 'fruta' },
  { id: 'pera', name: 'Pera', emoji: '🍐', kcal: 57, portions: [['unidad', 170]], like: 'fruta' },
  { id: 'tostada-tomate', name: 'Tostada con tomate y aceite', emoji: '🍞', kcal: 225 /* aprox. */, portions: [['tostada', 90]], synonyms: ['tostada', 'tostada con tomate', 'pan con tomate'], like: 'pan' },
  { id: 'croissant', name: 'Cruasán', emoji: '🥐', kcal: 406, portions: [['unidad', 60]], synonyms: ['croissant', 'cruasan'], like: 'pan-dulce' },
  { id: 'donut', name: 'Dónut', emoji: '🍩', kcal: 421, portions: [['unidad', 52]] },
  { id: 'chocolate', name: 'Chocolate con leche', emoji: '🍫', kcal: 535, portions: [['onza', 10], ['tableta', 100]], synonyms: ['chocolate', 'onza de chocolate'], like: 'cacao' },
  { id: 'crema-cacahuete', name: 'Crema de cacahuete', emoji: '🥜', kcal: 598, portions: [['cucharada', 16]], synonyms: ['mantequilla de cacahuete'] },
  { id: 'barrita', name: 'Barrita de cereales', emoji: '🍫', kcal: 443, portions: [['unidad', 25]], synonyms: ['barrita'], like: 'cereales' },
  { id: 'helado', name: 'Helado', emoji: '🍨', kcal: 207, portions: [['bola', 65]] },
  { id: 'patatas-bolsa', name: 'Patatas fritas de bolsa', emoji: '🥔', kcal: 532, portions: [['bolsa pequeña', 40], ['puñado', 20]], synonyms: ['patatas de bolsa', 'bolsa de patatas'], like: 'patatas' },
  { id: 'patatas-fritas', name: 'Patatas fritas', emoji: '🍟', kcal: 312, portions: [['ración', 120]], like: 'patatas' },
  { id: 'hummus', name: 'Hummus', emoji: '🫘', kcal: 237, portions: [['cucharada', 25]], like: 'garbanzos' },
  { id: 'mayonesa', name: 'Mayonesa', emoji: '🥚', kcal: 680, portions: [['cucharada', 14]] },
  { id: 'jamon-serrano', name: 'Jamón serrano', emoji: '🥓', kcal: 240 /* aprox. */, portions: [['loncha', 15]], synonyms: ['jamon serrano', 'jamon iberico'], like: 'jamon' },
  { id: 'tortilla-patatas', name: 'Tortilla de patatas', emoji: '🥔', kcal: 195 /* aprox. */, portions: [['pincho', 120]], synonyms: ['pincho de tortilla', 'tortilla española'], like: 'patatas' },
  { id: 'croquetas', name: 'Croquetas', emoji: '🥟', kcal: 230 /* aprox. */, portions: [['unidad', 30]], synonyms: ['croqueta'] },
  { id: 'nuggets', name: 'Nuggets de pollo', emoji: '🍗', kcal: 271, portions: [['unidad', 18]], synonyms: ['nuggets', 'nugget'], like: 'pollo' },
  { id: 'sandwich-mixto', name: 'Sándwich mixto', emoji: '🥪', kcal: 260 /* aprox. */, portions: [['unidad', 130]], synonyms: ['sandwich', 'mixto'], like: 'pan' },
  { id: 'bocadillo', name: 'Bocadillo', emoji: '🥖', kcal: 250 /* aprox. */, portions: [['unidad', 200], ['medio bocadillo', 100]], synonyms: ['bocata', 'bocadillo de jamon', 'bocadillo de tortilla', 'bocadillo de lomo'], like: 'pan' },
  { id: 'hamburguesa', name: 'Hamburguesa', emoji: '🍔', kcal: 261, portions: [['unidad', 200], ['pequeña', 110]], synonyms: ['burger'] },
  { id: 'kebab', name: 'Kebab o dürüm', emoji: '🌯', kcal: 215 /* aprox. */, portions: [['unidad', 350]], synonyms: ['kebab', 'durum'], like: 'tortillas-trigo' },
  { id: 'menu-dia', name: 'Menú del día', emoji: '🍽️', kcal: 130 /* aprox. */, portions: [['menú', 700], ['medio menú', 350]], synonyms: ['menu', 'comedor', 'menu del comedor'], like: 'verdura' },
];
