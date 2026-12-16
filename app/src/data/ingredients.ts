import type { Ingredient } from './types';

/**
 * Catálogo de ingredientes que la app reconoce al dictar la compra.
 * shelfDays es una estimación conservadora desde la compra.
 */
export const INGREDIENTS: Ingredient[] = [
  // Básicos que siempre se dan por hechos
  { id: 'sal', name: 'Sal', emoji: '🧂', zone: 'despensa', always: true, bulk: true },
  { id: 'agua', name: 'Agua', emoji: '💧', zone: 'despensa', always: true },

  // Despensa
  { id: 'aceite', name: 'Aceite de oliva', emoji: '🫒', zone: 'despensa', bulk: true, synonyms: ['aceite', 'aceite de oliva', 'aove'] },
  { id: 'arroz', name: 'Arroz', emoji: '🍚', zone: 'despensa', bulk: true },
  { id: 'pasta', name: 'Pasta', emoji: '🍝', zone: 'despensa', bulk: true, allergens: ['gluten'], synonyms: ['macarrones', 'espaguetis', 'spaghetti', 'tallarines', 'fideos', 'penne', 'pasta'] },
  { id: 'pan', name: 'Pan', emoji: '🥖', zone: 'despensa', shelfDays: 3, allergens: ['gluten'], synonyms: ['barra de pan', 'pan de molde', 'baguette'] },
  { id: 'harina', name: 'Harina', emoji: '🌾', zone: 'despensa', bulk: true, allergens: ['gluten'] },
  { id: 'azucar', name: 'Azúcar', emoji: '🍬', zone: 'despensa', bulk: true },
  { id: 'lentejas', name: 'Lentejas cocidas', emoji: '🫘', zone: 'despensa', synonyms: ['lentejas', 'bote de lentejas'] },
  { id: 'garbanzos', name: 'Garbanzos cocidos', emoji: '🫘', zone: 'despensa', synonyms: ['garbanzos', 'bote de garbanzos'] },
  { id: 'alubias', name: 'Alubias cocidas', emoji: '🫘', zone: 'despensa', synonyms: ['alubias', 'judias', 'fabes', 'frijoles'] },
  { id: 'atun', name: 'Atún en lata', emoji: '🐟', zone: 'despensa', animal: 'pescado', allergens: ['pescado'], synonyms: ['atun', 'lata de atun', 'latas de atun'] },
  { id: 'tomate-frito', name: 'Tomate frito', emoji: '🥫', zone: 'despensa', synonyms: ['tomate frito', 'salsa de tomate', 'tomate triturado'] },
  { id: 'avena', name: 'Copos de avena', emoji: '🥣', zone: 'despensa', bulk: true, allergens: ['gluten'], synonyms: ['avena', 'copos de avena'] },
  { id: 'pimenton', name: 'Pimentón', emoji: '🌶️', zone: 'despensa', bulk: true },
  { id: 'oregano', name: 'Orégano', emoji: '🌿', zone: 'despensa', bulk: true },
  { id: 'comino', name: 'Comino', emoji: '🌿', zone: 'despensa', bulk: true },
  { id: 'curry', name: 'Curry', emoji: '🍛', zone: 'despensa', bulk: true },
  { id: 'caldo', name: 'Caldo', emoji: '🍲', zone: 'despensa', synonyms: ['caldo de pollo', 'caldo de verduras', 'brick de caldo', 'pastilla de caldo'] },
  { id: 'tortillas-trigo', name: 'Tortillas de trigo', emoji: '🌯', zone: 'despensa', allergens: ['gluten'], synonyms: ['tortillas', 'wraps', 'fajitas'] },
  { id: 'patatas', name: 'Patatas', emoji: '🥔', zone: 'despensa', shelfDays: 21, synonyms: ['patata', 'papas'] },
  { id: 'cebolla', name: 'Cebolla', emoji: '🧅', zone: 'despensa', shelfDays: 21, synonyms: ['cebollas'] },
  { id: 'ajo', name: 'Ajo', emoji: '🧄', zone: 'despensa', shelfDays: 30, bulk: true, synonyms: ['ajos', 'cabeza de ajo'] },
  { id: 'platano', name: 'Plátanos', emoji: '🍌', zone: 'despensa', shelfDays: 5, synonyms: ['platano', 'banana', 'bananas'] },
  { id: 'manzana', name: 'Manzanas', emoji: '🍎', zone: 'despensa', shelfDays: 14, synonyms: ['manzana'] },
  { id: 'galletas', name: 'Galletas', emoji: '🍪', zone: 'despensa', allergens: ['gluten'] },
  { id: 'chia', name: 'Semillas de chía', emoji: '🌱', zone: 'despensa', bulk: true, synonyms: ['chia', 'semillas de chia'] },
  { id: 'miel', name: 'Miel', emoji: '🍯', zone: 'despensa', bulk: true },
  { id: 'cereales', name: 'Cereales', emoji: '🥣', zone: 'despensa', allergens: ['gluten'], synonyms: ['cereales de desayuno', 'corn flakes', 'muesli'] },
  { id: 'levadura', name: 'Levadura química', emoji: '🧁', zone: 'despensa', bulk: true, synonyms: ['levadura', 'impulsor'] },
  { id: 'canela', name: 'Canela', emoji: '🌿', zone: 'despensa', bulk: true },
  { id: 'cacao', name: 'Cacao en polvo', emoji: '🍫', zone: 'despensa', bulk: true, synonyms: ['cola cao', 'colacao', 'nesquik', 'cacao'] },
  { id: 'nueces', name: 'Nueces', emoji: '🥜', zone: 'despensa', allergens: ['frutos-secos'], synonyms: ['frutos secos', 'almendras'] },

  // Nevera
  { id: 'huevos', name: 'Huevos', emoji: '🥚', zone: 'nevera', shelfDays: 21, animal: 'huevo', allergens: ['huevo'], synonyms: ['huevo', 'docena de huevos', 'media docena de huevos'] },
  { id: 'leche', name: 'Leche', emoji: '🥛', zone: 'nevera', shelfDays: 5, animal: 'lacteo', allergens: ['lactosa'], synonyms: ['brick de leche', 'litro de leche'] },
  { id: 'bebida-avena', name: 'Bebida de avena', emoji: '🥛', zone: 'nevera', shelfDays: 5, synonyms: ['leche de avena', 'bebida vegetal', 'leche de soja', 'bebida de soja'] },
  { id: 'yogur', name: 'Yogures', emoji: '🥄', zone: 'nevera', shelfDays: 14, animal: 'lacteo', allergens: ['lactosa'], synonyms: ['yogur', 'yogurt', 'yogures'] },
  { id: 'queso', name: 'Queso', emoji: '🧀', zone: 'nevera', shelfDays: 14, animal: 'lacteo', allergens: ['lactosa'], synonyms: ['queso rallado', 'queso en lonchas', 'lonchas de queso', 'queso fresco', 'mozzarella', 'mozarela'] },
  { id: 'mantequilla', name: 'Mantequilla', emoji: '🧈', zone: 'nevera', shelfDays: 30, bulk: true, animal: 'lacteo', allergens: ['lactosa'] },
  { id: 'nata', name: 'Nata para cocinar', emoji: '🥛', zone: 'nevera', shelfDays: 5, animal: 'lacteo', allergens: ['lactosa'], synonyms: ['nata'] },
  { id: 'pollo', name: 'Pechuga de pollo', emoji: '🍗', zone: 'nevera', shelfDays: 2, animal: 'carne', synonyms: ['pollo', 'pechuga', 'pechugas', 'pechugas de pollo', 'filetes de pollo', 'muslos de pollo'] },
  { id: 'carne-picada', name: 'Carne picada', emoji: '🥩', zone: 'nevera', shelfDays: 2, animal: 'carne', synonyms: ['picada', 'carne picada'] },
  { id: 'lomo', name: 'Lomo de cerdo', emoji: '🥩', zone: 'nevera', shelfDays: 3, animal: 'carne', synonyms: ['lomo', 'filetes de lomo', 'cinta de lomo'] },
  { id: 'chorizo', name: 'Chorizo', emoji: '🌭', zone: 'nevera', shelfDays: 20, animal: 'carne' },
  { id: 'jamon', name: 'Jamón', emoji: '🥓', zone: 'nevera', shelfDays: 7, animal: 'carne', synonyms: ['jamon york', 'jamon serrano', 'jamon cocido', 'pavo', 'fiambre'] },
  { id: 'bacon', name: 'Bacon', emoji: '🥓', zone: 'nevera', shelfDays: 7, animal: 'carne', synonyms: ['beicon', 'panceta', 'tacos de bacon'] },
  { id: 'salchichas', name: 'Salchichas', emoji: '🌭', zone: 'nevera', shelfDays: 7, animal: 'carne', synonyms: ['salchicha', 'frankfurt'] },
  { id: 'salmon', name: 'Salmón', emoji: '🐟', zone: 'nevera', shelfDays: 2, animal: 'pescado', allergens: ['pescado'] },
  { id: 'tofu', name: 'Tofu', emoji: '🧊', zone: 'nevera', shelfDays: 7 },
  { id: 'tomate', name: 'Tomates', emoji: '🍅', zone: 'nevera', shelfDays: 6, synonyms: ['tomate'] },
  { id: 'frutos-rojos', name: 'Frutos rojos', emoji: '🫐', zone: 'nevera', shelfDays: 5, synonyms: ['arandanos', 'fresas', 'fresa', 'frambuesas', 'moras', 'frutos del bosque'] },
  { id: 'lechuga', name: 'Lechuga', emoji: '🥬', zone: 'nevera', shelfDays: 5, synonyms: ['ensalada', 'bolsa de ensalada', 'canonigos', 'rucula'] },
  { id: 'zanahoria', name: 'Zanahorias', emoji: '🥕', zone: 'nevera', shelfDays: 14, synonyms: ['zanahoria'] },
  { id: 'pimiento', name: 'Pimiento', emoji: '🫑', zone: 'nevera', shelfDays: 7, synonyms: ['pimientos', 'pimiento rojo', 'pimiento verde'] },
  { id: 'calabacin', name: 'Calabacín', emoji: '🥒', zone: 'nevera', shelfDays: 7, synonyms: ['calabacines'] },
  { id: 'champinones', name: 'Champiñones', emoji: '🍄', zone: 'nevera', shelfDays: 4, synonyms: ['champinon', 'setas', 'champis'] },
  { id: 'espinacas', name: 'Espinacas', emoji: '🥬', zone: 'nevera', shelfDays: 4, synonyms: ['espinaca'] },
  { id: 'brocoli', name: 'Brócoli', emoji: '🥦', zone: 'nevera', shelfDays: 5, synonyms: ['brocoli'] },
  { id: 'limon', name: 'Limones', emoji: '🍋', zone: 'nevera', shelfDays: 14, synonyms: ['limon'] },
  { id: 'aguacate', name: 'Aguacates', emoji: '🥑', zone: 'nevera', shelfDays: 4, synonyms: ['aguacate'] },
  { id: 'pepino', name: 'Pepino', emoji: '🥒', zone: 'nevera', shelfDays: 7, synonyms: ['pepinos'] },
  { id: 'maiz', name: 'Maíz dulce', emoji: '🌽', zone: 'despensa', synonyms: ['maiz', 'lata de maiz'] },

  // Congelador
  { id: 'guisantes', name: 'Guisantes congelados', emoji: '🟢', zone: 'congelador', synonyms: ['guisantes'] },
  { id: 'verduras-cong', name: 'Verduras congeladas', emoji: '🥦', zone: 'congelador', synonyms: ['menestra', 'salteado de verduras', 'verduras congeladas', 'verdura congelada'] },
  { id: 'pizza', name: 'Pizza congelada', emoji: '🍕', zone: 'congelador', allergens: ['gluten', 'lactosa'], synonyms: ['pizza', 'pizzas'] },
  { id: 'gambas', name: 'Gambas congeladas', emoji: '🦐', zone: 'congelador', animal: 'pescado', allergens: ['marisco'], synonyms: ['gambas', 'langostinos'] },
  { id: 'merluza', name: 'Merluza congelada', emoji: '🐟', zone: 'congelador', animal: 'pescado', allergens: ['pescado'], synonyms: ['merluza', 'pescado congelado', 'filetes de merluza'] },
];

const BY_ID = new Map(INGREDIENTS.map((i) => [i.id, i]));

export function getIngredient(id: string | null | undefined): Ingredient | undefined {
  return id ? BY_ID.get(id) : undefined;
}
