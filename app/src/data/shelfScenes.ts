import type { PantryItem } from '@/data/types';
import type { Spot } from '@/lib/placement';

/**
 * La comida no son recortes sueltos: cada balda tiene varias FOTOS de la misma nevera con esa balda
 * llena de una combinación de alimentos (generadas sobre la foto vacía, así encajan exactas).
 * Según qué grupos hay en la balda y cuántas cosas, se enseña la foto que más se parece.
 */
export type SceneGroup =
  | 'lacteos' | 'embutido' | 'carne' | 'pescado' | 'otros' | 'verdura' | 'fruta'
  | 'cong-verdura' | 'cong-pizza' | 'cong-pescado'
  | 'leche' | 'huevos' | 'salsas'
  | 'latas' | 'especias' | 'pasta' | 'pan' | 'tuberculos';

export type Level = 'poco' | 'lleno';

export type Scene = { spot: Spot; level: Level; groups: SceneGroup[]; src: string };

const GROUP_BY_ID: Record<string, SceneGroup> = {
  yogur: 'lacteos', queso: 'lacteos', nata: 'lacteos', tofu: 'lacteos',
  jamon: 'embutido', bacon: 'embutido', chorizo: 'embutido', salchichas: 'embutido',
  pollo: 'carne', 'carne-picada': 'carne', lomo: 'carne', salmon: 'pescado',
  tomate: 'verdura', lechuga: 'verdura', zanahoria: 'verdura', pimiento: 'verdura', calabacin: 'verdura', champinones: 'verdura',
  espinacas: 'verdura', brocoli: 'verdura', aguacate: 'verdura', pepino: 'verdura',
  guisantes: 'cong-verdura', 'verduras-cong': 'cong-verdura', pizza: 'cong-pizza', gambas: 'cong-pescado', merluza: 'cong-pescado',
  leche: 'leche', 'bebida-avena': 'leche', agua: 'leche', huevos: 'huevos', mantequilla: 'salsas', limon: 'salsas',
  atun: 'latas', 'tomate-frito': 'latas', lentejas: 'latas', garbanzos: 'latas', alubias: 'latas', maiz: 'latas', caldo: 'latas',
  aceite: 'especias', pimenton: 'especias', oregano: 'especias', comino: 'especias', curry: 'especias', sal: 'especias', cacao: 'especias', azucar: 'especias',
  pasta: 'pasta', arroz: 'pasta', harina: 'pasta', avena: 'pasta', 'tortillas-trigo': 'pasta',
  pan: 'pan', galletas: 'pan', nueces: 'pan',
  patatas: 'tuberculos', cebolla: 'tuberculos', ajo: 'tuberculos', platano: 'fruta', manzana: 'fruta',
};

export function sceneGroupOf(item: Pick<PantryItem, 'ingredientId'>): SceneGroup {
  return (item.ingredientId && GROUP_BY_ID[item.ingredientId]) || 'otros';
}

/** A partir de 4 cosas (o 3 si alguna es de sobra) la balda se ve llena. */
export function levelOf(items: Pick<PantryItem, 'stock'>[]): Level {
  const peso = items.reduce((a, i) => a + (i.stock === 'poco' ? 0.5 : 1), 0);
  return peso >= 3.5 ? 'lleno' : 'poco';
}

/**
 * La foto que mejor cuenta lo que hay: mismo nivel si se puede, y la que más grupos comparte
 * con lo que tienes (resta un poco por cada grupo que enseña y no tienes).
 */
export function pickScene(scenes: Scene[], spot: Spot, items: Pick<PantryItem, 'ingredientId' | 'stock'>[]): Scene | null {
  if (items.length === 0) return null;
  const mine = scenes.filter((s) => s.spot === spot);
  if (mine.length === 0) return null;
  const have = new Set(items.map(sceneGroupOf));
  const level = levelOf(items);
  const score = (s: Scene) =>
    (s.level === level ? 10 : 0) + s.groups.filter((g) => have.has(g)).length * 3 - s.groups.filter((g) => !have.has(g)).length;
  return mine.reduce((best, s) => (score(s) > score(best) ? s : best));
}

/** Fotos ya generadas. Se rellenan a medida que hay fotos (ver README). */
export const SCENES: Scene[] = [];
