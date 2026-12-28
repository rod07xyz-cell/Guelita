/**
 * Calorías de los alimentos, para la calculadora diaria ("Mi día").
 *
 * Fuente: USDA FoodData Central, SR Legacy (dominio público), en crudo o en seco salvo que se diga otra cosa.
 * Lo marcado con "aprox." no está ahí (platos y productos españoles): son valores típicos y conviene que los
 * revise un nutricionista. Lo mismo vale para sus macros.
 * Los gramos por unidad, puñado o cucharada también son medidas caseras aproximadas.
 */

/** Medidas caseras que salen en las cantidades de las recetas. */
export type Measure = 'cucharada' | 'cucharadita' | 'punado' | 'vaso' | 'lata' | 'bote' | 'chorrito' | 'hilo' | 'trozo' | 'rallado';

/** Gramos de proteínas, hidratos y grasas, en ese orden. */
export type Macros = [protein: number, carbs: number, fat: number];

export type Nutrition = {
  /** kcal por 100 g (o 100 ml). */
  kcal: number;
  /** Gramos de proteínas, hidratos y grasas en 100 g. */
  macros: Macros;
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
  sal: { kcal: 0, macros: [0, 0, 0], portions: [['pizca', 1]] },
  agua: { kcal: 0, macros: [0, 0, 0], portions: [['vaso', 200]] },
  aceite: { kcal: 884, macros: [0, 0, 100], portions: [['cucharada', 10], ['chorrito', 8]], measures: { cucharada: 10 } },
  arroz: { kcal: 365, macros: [7.1, 80, 0.7], portions: [['plato (80 g en seco)', 80]], measures: { vaso: 120, punado: 40, cucharada: 15 } },
  pasta: { kcal: 371, macros: [13, 74.7, 1.5], portions: [['plato (80 g en seco)', 80]], measures: { punado: 40 } },
  pan: { kcal: 272, macros: [10.8, 51.9, 2.4], portions: [['rebanada', 30], ['trozo de barra (60 g)', 60], ['barra', 250]] },
  harina: { kcal: 364, macros: [10.3, 76.3, 1], portions: [['cucharada', 10]], measures: { cucharada: 10, vaso: 120 } },
  azucar: { kcal: 387, macros: [0, 100, 0], portions: [['cucharadita', 5], ['sobre', 7]], measures: { cucharadita: 5 } },
  lentejas: { kcal: 116, macros: [9, 20.1, 0.4], portions: [['plato', 250]], unit: 400, measures: { bote: 400, lata: 400, punado: 60 } },
  garbanzos: { kcal: 139, macros: [7.1, 22.5, 2.8], portions: [['plato', 200]], unit: 400, measures: { bote: 400, lata: 400, punado: 60 } },
  alubias: { kcal: 114, macros: [7.3, 21.2, 0.3], portions: [['plato', 250]], unit: 400, measures: { bote: 400, lata: 400, punado: 60 } },
  atun: { kcal: 198, macros: [29.1, 0, 8.2], portions: [['lata', 52]], measures: { lata: 52 } },
  'tomate-frito': { kcal: 80 /* aprox. */, macros: [1.5, 9, 4], portions: [['cucharada', 15]], unit: 200, measures: { cucharada: 15, bote: 350, lata: 200 } },
  avena: { kcal: 379, macros: [13.2, 67.7, 6.5], portions: [['cucharada', 10], ['bol (50 g)', 50]], measures: { cucharada: 10, vaso: 90 } },
  pimenton: { kcal: 282, macros: [14.1, 54, 12.9], portions: [['cucharadita', 2]], measures: { cucharadita: 2 } },
  oregano: { kcal: 265, macros: [9, 68.9, 4.3], portions: [['cucharadita', 1]], measures: { cucharadita: 1 } },
  comino: { kcal: 375, macros: [17.8, 44.2, 22.3], portions: [['cucharadita', 2]], measures: { cucharadita: 2 } },
  curry: { kcal: 325, macros: [14.3, 55.8, 14], portions: [['cucharadita', 2]], measures: { cucharadita: 2 } },
  caldo: { kcal: 6, macros: [0.6, 0.4, 0.2], portions: [['taza', 250]], unit: 500, measures: { vaso: 250 } },
  'tortillas-trigo': { kcal: 306, macros: [8.2, 49.4, 8], portions: [['tortilla', 45]] },
  patatas: { kcal: 77, macros: [2.1, 17.5, 0.1], portions: [['patata mediana', 170]] },
  cebolla: { kcal: 40, macros: [1.1, 9.3, 0.1], portions: [['media cebolla', 60]], unit: 120, measures: { trozo: 30 } },
  ajo: { kcal: 149, macros: [6.4, 33.1, 0.5], portions: [['diente', 4]] },
  platano: { kcal: 89, macros: [1.1, 22.8, 0.3], portions: [['unidad', 110]] },
  manzana: { kcal: 52, macros: [0.3, 13.8, 0.2], portions: [['unidad', 170]] },
  galletas: { kcal: 406, macros: [7.1, 70.5, 10.6], portions: [['galleta', 7]] },
  chia: { kcal: 486, macros: [16.5, 42.1, 30.7], portions: [['cucharada', 12]] },
  miel: { kcal: 304, macros: [0.3, 82.4, 0], portions: [['cucharada', 20], ['cucharadita', 7]], measures: { cucharada: 20, cucharadita: 7 } },
  cereales: { kcal: 384, macros: [5.9, 88, 0.9], portions: [['bol (30 g)', 30]] },
  levadura: { kcal: 53, macros: [0, 27.7, 0], portions: [['cucharadita', 4]], unit: 15 },
  canela: { kcal: 247, macros: [4, 80.6, 1.2], portions: [['cucharadita', 2]], measures: { cucharadita: 2 } },
  cacao: { kcal: 380 /* aprox., soluble con azúcar */, macros: [6, 78, 4], portions: [['cucharada', 10]], measures: { cucharada: 10, cucharadita: 4 } },
  nueces: { kcal: 654, macros: [15.2, 13.7, 65.2], portions: [['puñado', 30], ['unidad', 4]], unit: 4 },
  huevos: { kcal: 143, macros: [12.6, 0.7, 9.5], portions: [['unidad', 55]] },
  leche: { kcal: 61, macros: [3.2, 4.8, 3.3], portions: [['vaso', 200]] },
  'bebida-avena': { kcal: 45 /* aprox. */, macros: [0.8, 7, 1.4], portions: [['vaso', 200]] },
  yogur: { kcal: 61, macros: [3.5, 4.7, 3.3], portions: [['unidad', 125]] },
  queso: { kcal: 356, macros: [24.9, 2.2, 27.4], portions: [['loncha', 20], ['puñado rallado', 30]], measures: { rallado: 30, trozo: 30 } },
  mantequilla: { kcal: 717, macros: [0.9, 0.1, 81.1], portions: [['nuez (10 g)', 10]], measures: { trozo: 10 } },
  nata: { kcal: 195, macros: [3, 3.7, 19.1], portions: [['cucharada', 15]], unit: 200, measures: { cucharada: 15 } },
  pollo: { kcal: 120, macros: [22.5, 0, 2.6], portions: [['filete (125 g)', 125], ['pechuga (200 g)', 200]], unit: 200 },
  'carne-picada': { kcal: 254, macros: [17.2, 0, 20], portions: [['ración (125 g)', 125]] },
  lomo: { kcal: 143, macros: [21.4, 0, 5.7], portions: [['filete', 80]] },
  chorizo: { kcal: 407, macros: [22.6, 1.6, 33.7], portions: [['rodaja', 8], ['trozo', 40]], unit: 40, measures: { trozo: 40 } },
  jamon: { kcal: 107, macros: [16.9, 0.7, 4], portions: [['loncha', 20]], measures: { trozo: 40 } },
  bacon: { kcal: 393, macros: [13.7, 0, 37.1], portions: [['loncha', 15]], measures: { punado: 50 } },
  salchichas: { kcal: 290, macros: [10.3, 4.2, 25.8], portions: [['unidad', 45]] },
  salmon: { kcal: 208, macros: [20.4, 0, 13.4], portions: [['lomo (150 g)', 150]] },
  tofu: { kcal: 120 /* aprox. */, macros: [12.5, 2, 7], portions: [['ración (125 g)', 125]], measures: { trozo: 125 } },
  tomate: { kcal: 18, macros: [0.9, 3.9, 0.2], portions: [['unidad', 120]] },
  'frutos-rojos': { kcal: 45, macros: [0.9, 11, 0.4], portions: [['puñado', 60]], measures: { punado: 60 } },
  lechuga: { kcal: 15, macros: [1.4, 2.9, 0.2], portions: [['bol', 80]], unit: 300, measures: { punado: 40 } },
  zanahoria: { kcal: 41, macros: [0.9, 9.6, 0.2], portions: [['unidad', 70]] },
  pimiento: { kcal: 26, macros: [1, 6, 0.3], portions: [['unidad', 160]], measures: { trozo: 40 } },
  calabacin: { kcal: 17, macros: [1.2, 3.1, 0.3], portions: [['unidad', 250]] },
  champinones: { kcal: 22, macros: [3.1, 3.3, 0.3], portions: [['puñado', 70]], unit: 15, measures: { punado: 70 } },
  espinacas: { kcal: 23, macros: [2.9, 3.6, 0.4], portions: [['puñado', 40]], unit: 200, measures: { punado: 40 } },
  brocoli: { kcal: 34, macros: [2.8, 6.6, 0.4], portions: [['ración (150 g)', 150]], unit: 350, measures: { punado: 80 } },
  limon: { kcal: 29, macros: [1.1, 9.3, 0.3], portions: [['unidad', 80]], measures: { chorrito: 10 } },
  aguacate: { kcal: 160, macros: [2, 8.5, 14.7], portions: [['medio aguacate', 75]], unit: 150 },
  pepino: { kcal: 15, macros: [0.7, 3.6, 0.1], portions: [['unidad', 200]] },
  maiz: { kcal: 64, macros: [2.3, 14, 1.2], portions: [['cucharada', 15], ['lata', 140]], measures: { cucharada: 15, lata: 140 } },
  guisantes: { kcal: 77, macros: [5.2, 13.6, 0.4], portions: [['puñado', 60]], measures: { punado: 60 } },
  'verduras-cong': { kcal: 72, macros: [3.3, 13.5, 0.5], portions: [['puñado', 80], ['plato', 200]], unit: 200, measures: { punado: 80 } },
  pizza: { kcal: 268, macros: [10.4, 29, 12.3], portions: [['media pizza', 175], ['pizza entera', 350]], unit: 350 },
  gambas: { kcal: 85, macros: [20.1, 0, 0.5], portions: [['ración (100 g)', 100]], unit: 12, measures: { punado: 80 } },
  merluza: { kcal: 90, macros: [18.3, 0, 1.3], portions: [['filete', 125]] },
};

export type ExtraFood = Nutrition & { id: string; name: string; emoji: string; synonyms?: string[]; /** Foto que se le parece: id de un ingrediente con foto o un tipo de public/comida. */ like?: string };

/** Cosas que se comen pero no se guardan en la nevera (bar, cafetería, comida para llevar). Solo sirven para apuntar. */
export const EXTRA_FOODS: ExtraFood[] = [
  { id: 'cafe-leche', name: 'Café con leche', emoji: '☕', kcal: 35 /* aprox. */, macros: [1.9, 2.9, 1.9], portions: [['taza', 200]], synonyms: ['cafe con leche', 'capuchino'], like: 'leche' },
  { id: 'cafe', name: 'Café solo', emoji: '☕', kcal: 2, macros: [0.1, 0, 0], portions: [['taza', 60]], synonyms: ['cafe', 'cafe solo'] },
  { id: 'te', name: 'Té o infusión', emoji: '🍵', kcal: 1, macros: [0, 0.2, 0], portions: [['taza', 200]], synonyms: ['te', 'infusion', 'manzanilla'] },
  { id: 'zumo', name: 'Zumo de naranja', emoji: '🧃', kcal: 45, macros: [0.7, 10.4, 0.2], portions: [['vaso', 200]], synonyms: ['zumo'], like: 'bebidas' },
  { id: 'refresco', name: 'Refresco', emoji: '🥤', kcal: 42, macros: [0, 10.4, 0.3], portions: [['lata', 330], ['vaso', 200]], synonyms: ['coca cola', 'cocacola', 'fanta', 'nestea', 'aquarius'] },
  { id: 'refresco-zero', name: 'Refresco sin azúcar', emoji: '🥤', kcal: 0, macros: [0, 0, 0], portions: [['lata', 330]], synonyms: ['coca cola zero', 'cocacola zero', 'refresco zero', 'coca cola light'] },
  { id: 'cerveza', name: 'Cerveza', emoji: '🍺', kcal: 43, macros: [0.5, 3.6, 0], portions: [['caña', 200], ['tercio', 330]], synonyms: ['caña', 'tercio', 'birra'] },
  { id: 'vino', name: 'Vino', emoji: '🍷', kcal: 83, macros: [0.1, 2.5, 0], portions: [['copa', 150]], synonyms: ['copa de vino', 'vino tinto', 'vino blanco'] },
  { id: 'sidra', name: 'Sidra', emoji: '🍏', kcal: 45 /* aprox. */, macros: [0, 2, 0], portions: [['culín', 100], ['botella', 700]] },
  { id: 'naranja', name: 'Naranja', emoji: '🍊', kcal: 47, macros: [0.9, 11.8, 0.1], portions: [['unidad', 150]], like: 'fruta' },
  { id: 'pera', name: 'Pera', emoji: '🍐', kcal: 57, macros: [0.4, 15.2, 0.1], portions: [['unidad', 170]], like: 'fruta' },
  { id: 'tostada-tomate', name: 'Tostada con tomate y aceite', emoji: '🍞', kcal: 225 /* aprox. */, macros: [5.5, 30, 9], portions: [['tostada', 90]], synonyms: ['tostada', 'tostada con tomate', 'pan con tomate'], like: 'pan' },
  { id: 'croissant', name: 'Cruasán', emoji: '🥐', kcal: 406, macros: [8.2, 45.8, 21], portions: [['unidad', 60]], synonyms: ['croissant', 'cruasan'], like: 'pan-dulce' },
  { id: 'donut', name: 'Dónut', emoji: '🍩', kcal: 421, macros: [6.1, 47.9, 22.7], portions: [['unidad', 52]] },
  { id: 'chocolate', name: 'Chocolate con leche', emoji: '🍫', kcal: 535, macros: [7.7, 59.4, 29.7], portions: [['onza', 10], ['tableta', 100]], synonyms: ['chocolate', 'onza de chocolate'], like: 'cacao' },
  { id: 'crema-cacahuete', name: 'Crema de cacahuete', emoji: '🥜', kcal: 598, macros: [22.2, 22.3, 51.4], portions: [['cucharada', 16]], synonyms: ['mantequilla de cacahuete'] },
  { id: 'barrita', name: 'Barrita de cereales', emoji: '🍫', kcal: 443, macros: [7.4, 67.3, 17.2], portions: [['unidad', 25]], synonyms: ['barrita'], like: 'cereales' },
  { id: 'helado', name: 'Helado', emoji: '🍨', kcal: 207, macros: [3.5, 23.6, 11], portions: [['bola', 65]] },
  { id: 'patatas-bolsa', name: 'Patatas fritas de bolsa', emoji: '🥔', kcal: 532, macros: [6.4, 53.8, 34], portions: [['bolsa pequeña', 40], ['puñado', 20]], synonyms: ['patatas de bolsa', 'bolsa de patatas'], like: 'patatas' },
  { id: 'patatas-fritas', name: 'Patatas fritas', emoji: '🍟', kcal: 312, macros: [3.4, 41.4, 14.7], portions: [['ración', 120]], like: 'patatas' },
  { id: 'hummus', name: 'Hummus', emoji: '🫘', kcal: 237, macros: [7.8, 15, 17.8], portions: [['cucharada', 25]], like: 'garbanzos' },
  { id: 'mayonesa', name: 'Mayonesa', emoji: '🥚', kcal: 680, macros: [1, 0.6, 75], portions: [['cucharada', 14]] },
  { id: 'jamon-serrano', name: 'Jamón serrano', emoji: '🥓', kcal: 240 /* aprox. */, macros: [31, 0.3, 12.7], portions: [['loncha', 15]], synonyms: ['jamon serrano', 'jamon iberico'], like: 'jamon' },
  { id: 'tortilla-patatas', name: 'Tortilla de patatas', emoji: '🥔', kcal: 195 /* aprox. */, macros: [6, 13, 13], portions: [['pincho', 120]], synonyms: ['pincho de tortilla', 'tortilla española'], like: 'patatas' },
  { id: 'croquetas', name: 'Croquetas', emoji: '🥟', kcal: 230 /* aprox. */, macros: [7, 22, 12.5], portions: [['unidad', 30]], synonyms: ['croqueta'] },
  { id: 'nuggets', name: 'Nuggets de pollo', emoji: '🍗', kcal: 271, macros: [19.2, 17.3, 14], portions: [['unidad', 18]], synonyms: ['nuggets', 'nugget'], like: 'pollo' },
  { id: 'sandwich-mixto', name: 'Sándwich mixto', emoji: '🥪', kcal: 260 /* aprox. */, macros: [13, 26, 11.5], portions: [['unidad', 130]], synonyms: ['sandwich', 'mixto'], like: 'pan' },
  { id: 'bocadillo', name: 'Bocadillo', emoji: '🥖', kcal: 250 /* aprox. */, macros: [12, 32, 8], portions: [['unidad', 200], ['medio bocadillo', 100]], synonyms: ['bocata', 'bocadillo de jamon', 'bocadillo de tortilla', 'bocadillo de lomo'], like: 'pan' },
  { id: 'hamburguesa', name: 'Hamburguesa', emoji: '🍔', kcal: 261, macros: [14.9, 26.8, 10.6], portions: [['unidad', 200], ['pequeña', 110]], synonyms: ['burger'] },
  { id: 'kebab', name: 'Kebab o dürüm', emoji: '🌯', kcal: 215 /* aprox. */, macros: [12, 19, 10], portions: [['unidad', 350]], synonyms: ['kebab', 'durum'], like: 'tortillas-trigo' },
  { id: 'menu-dia', name: 'Menú del día', emoji: '🍽️', kcal: 130 /* aprox. */, macros: [7, 13, 5.5], portions: [['menú', 700], ['medio menú', 350]], synonyms: ['menu', 'comedor', 'menu del comedor'], like: 'verdura' },
];
