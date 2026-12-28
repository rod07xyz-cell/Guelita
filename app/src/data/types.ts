export type Zone = 'nevera' | 'congelador' | 'despensa';
export type Stock = 'hay' | 'poco';
export type Utensil = 'sarten' | 'micro' | 'horno' | 'olla';
export type Meal = 'desayuno' | 'comida' | 'cena' | 'snack';
export type Difficulty = 'facil' | 'media';
export type Cost = 'barato' | 'normal';
export type Diet = 'todo' | 'vegetariana' | 'vegana';
export type Allergen = 'gluten' | 'lactosa' | 'huevo' | 'frutos-secos' | 'marisco' | 'pescado';

/** Ingrediente conocido por la app (catálogo). */
export type Ingredient = {
  id: string;
  name: string;
  emoji: string;
  zone: Zone;
  /** Días que suele durar desde la compra. Sin valor: no caduca pronto. */
  shelfDays?: number;
  /** Se gasta poco a poco (arroz, aceite...): al cocinar pasa a "queda poco", no se acaba. */
  bulk?: boolean;
  /** Siempre se da por hecho que lo hay (sal, agua). */
  always?: boolean;
  synonyms?: string[];
  animal?: 'carne' | 'pescado' | 'huevo' | 'lacteo';
  allergens?: Allergen[];
};

/** Algo que el usuario tiene ahora mismo. */
export type PantryItem = {
  id: string;
  /** Id del catálogo, o null si es un producto que la app no conoce. */
  ingredientId: string | null;
  name: string;
  emoji: string;
  zone: Zone;
  stock: Stock;
  addedAt: string;
  expiresAt?: string;
  reviewedAt: string;
  /** Sitio elegido a mano (modo "a mi manera"). Sin valor: el sitio que le toca. */
  spot?: string;
};

/** `name` solo hace falta si el ingrediente no está en el catálogo (recetas inventadas por la IA). */
export type RecipeIngredient = { id: string; amount: string; optional?: boolean; name?: string };

export type Recipe = {
  id: string;
  title: string;
  emoji: string;
  minutes: number;
  servings: number;
  utensils: Utensil[];
  ingredients: RecipeIngredient[];
  steps: string[];
  /** Consejo de la abuela que sale al final. */
  tip: string;
  /** true = receta de ejemplo para arrancar; Carlos la sustituirá por las suyas. */
  example?: boolean;
  /** Momento del día. Sin valor: comida o cena. Los desayunos no salen en "¿Qué ceno hoy?". */
  meal?: Meal;
  difficulty?: Difficulty;
  /** Lo que cuesta, por ración: barato (menos de 1,5 €) o normal. */
  cost?: Cost;
  /** Se puede preparar antes: la noche anterior (se deja en la nevera) o en tupper para varios días. */
  prep?: 'noche-antes' | 'tupper';
  /** true = basta con tener UNO de los utensilios (por ejemplo horno o micro). */
  utensilsAny?: boolean;
  /** Foto del plato (public/recetas/<id>.webp). Sin valor: se ve el hueco con el emoji. */
  image?: string;
  /** true = la ha inventado la IA (Groq) con lo que hay en la nevera. */
  ai?: boolean;
};

/** Lo que Güelita aprende en el cuestionario de bienvenida para ordenar las recetas. Nunca filtra, solo ordena. */
export type Prefs = {
  /** Tiempo que quiere dedicar a cocinar un día normal. */
  maxMinutes?: number;
  level?: 'empiezo' | 'defiendo' | 'bien';
  budget?: 'bajo' | 'medio' | 'alto' | 'sin';
  /** Comidas que quiere resolver con la app. */
  meals?: Meal[];
  /** Ingredientes de los platos que le apetecen y de los que no (tarjetas del cuestionario). */
  liked?: string[];
  disliked?: string[];
};

export type Profile = {
  name: string;
  diet: Diet;
  allergens: Allergen[];
  utensils: Utensil[];
  prefs?: Prefs;
};

/** Datos corporales para la calculadora de calorías. Solo se guardan si la persona los da y se pueden borrar. */
export type Body = {
  age: number;
  sex: 'hombre' | 'mujer' | 'nd';
  heightCm: number;
  weightKg: number;
};

/** Algo que la persona ha comido y ha apuntado en "Mi día". */
export type FoodEntry = {
  id: string;
  /** Día en la hora de la persona, 'AAAA-MM-DD'. */
  day: string;
  meal: Meal;
  name: string;
  emoji: string;
  /** Cuánto: "2 rebanadas". */
  detail?: string;
  /** Calorías aproximadas. Sin valor: no se saben (no es cero). */
  kcal?: number;
  recipeId?: string;
  /** Gramos de proteínas, hidratos y grasas. Sin valor: no se saben. */
  macros?: [number, number, number];
  /** Id del alimento (catálogo o EXTRA_FOODS), para su foto. */
  foodId?: string;
};

/** Respuestas en bruto del cuestionario, por id de pregunta. */
export type QuizAnswers = Record<string, string | string[] | number | boolean>;

export type CookLog = {
  recipeId: string;
  date: string;
  /** Ingredientes usados que caducaban en 3 días o menos. */
  saved: number;
};
