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

export type Level = 'poco' | 'medio' | 'lleno';
const LEVELS: Level[] = ['poco', 'medio', 'lleno'];

export type Scene = { spot: Spot; level: Level; groups: SceneGroup[]; src: string };

const GROUP_BY_ID: Record<string, SceneGroup> = {
  yogur: 'lacteos', queso: 'lacteos', nata: 'lacteos', tofu: 'lacteos',
  jamon: 'embutido', bacon: 'embutido', chorizo: 'embutido', salchichas: 'embutido',
  pollo: 'carne', 'carne-picada': 'carne', lomo: 'carne', salmon: 'pescado',
  tomate: 'verdura', lechuga: 'verdura', zanahoria: 'verdura', pimiento: 'verdura', calabacin: 'verdura', champinones: 'verdura',
  espinacas: 'verdura', brocoli: 'verdura', aguacate: 'verdura', pepino: 'verdura', 'frutos-rojos': 'verdura',
  guisantes: 'cong-verdura', 'verduras-cong': 'cong-verdura', pizza: 'cong-pizza', gambas: 'cong-pescado', merluza: 'cong-pescado',
  leche: 'leche', 'bebida-avena': 'leche', agua: 'leche', huevos: 'huevos', mantequilla: 'salsas', limon: 'salsas',
  atun: 'latas', 'tomate-frito': 'latas', lentejas: 'latas', garbanzos: 'latas', alubias: 'latas', maiz: 'latas', caldo: 'latas',
  aceite: 'especias', pimenton: 'especias', oregano: 'especias', comino: 'especias', curry: 'especias', sal: 'especias', cacao: 'especias', azucar: 'especias', chia: 'especias', miel: 'especias', levadura: 'especias', canela: 'especias',
  pasta: 'pasta', arroz: 'pasta', harina: 'pasta', avena: 'pasta', 'tortillas-trigo': 'pasta', cereales: 'pasta',
  pan: 'pan', galletas: 'pan', nueces: 'pan',
  patatas: 'tuberculos', cebolla: 'tuberculos', ajo: 'tuberculos', platano: 'fruta', manzana: 'fruta',
};

export function sceneGroupOf(item: Pick<PantryItem, 'ingredientId'>): SceneGroup {
  return (item.ingredientId && GROUP_BY_ID[item.ingredientId]) || 'otros';
}

/** Menos de 2 cosas: poco. Entre 2 y 3: media balda. A partir de 4 cosas (o 3 si alguna es de sobra): llena. */
export function levelOf(items: Pick<PantryItem, 'stock'>[]): Level {
  const peso = items.reduce((a, i) => a + (i.stock === 'poco' ? 0.5 : 1), 0);
  return peso >= 3.5 ? 'lleno' : peso >= 2 ? 'medio' : 'poco';
}

/**
 * La foto que mejor cuenta lo que hay: la que más grupos comparte con lo que tienes
 * (resta si falta alguno tuyo o enseña alguno que no tienes) y suma si es del mismo nivel (poco, medio o lleno; el nivel vecino suma la mitad).
 */
export function pickScene(scenes: Scene[], spot: Spot, items: Pick<PantryItem, 'ingredientId' | 'stock'>[]): Scene | null {
  if (items.length === 0) return null;
  const mine = scenes.filter((s) => s.spot === spot);
  if (mine.length === 0) return null;
  const have = new Set(items.map(sceneGroupOf));
  const level = levelOf(items);
  const score = (s: Scene) => {
    const shown = new Set(s.groups);
    const comunes = [...have].filter((g) => shown.has(g)).length;
    const faltan = [...have].filter((g) => !shown.has(g)).length;
    const sobran = s.groups.length - comunes;
    return Math.max(0, 4 - 2 * Math.abs(LEVELS.indexOf(s.level) - LEVELS.indexOf(level))) + comunes * 3 - faltan * 2 - sobran;
  };
  return mine.reduce((best, s) => (score(s) > score(best) ? s : best));
}

/** Fotos ya generadas. Se rellenan a medida que hay fotos (ver README). */
const escena = (src: string, level: Level, porBalda: Partial<Record<Spot, SceneGroup[]>>): Scene[] =>
  Object.entries(porBalda).map(([spot, groups]) => ({ spot: spot as Spot, level, groups: groups ?? [], src }));

export const SCENES: Scene[] = [
  // Nevera (de menos a más)
  ...escena('/nevera/escena-poco-b.webp', 'poco', {
    congelador: ['cong-pizza'], 'balda-1': ['embutido'], 'balda-2': ['pescado'], 'balda-3': ['otros'], cajon: ['verdura'],
  }),
  ...escena('/nevera/escena-poco-c.webp', 'poco', {
    congelador: ['cong-pescado'], 'balda-1': ['lacteos'], 'balda-2': ['carne'], 'balda-3': ['otros'], cajon: ['verdura'],
  }),
  ...escena('/nevera/escena-medio-a.webp', 'medio', {
    congelador: ['cong-verdura', 'cong-pizza'], 'balda-1': ['lacteos', 'embutido'], 'balda-2': ['carne', 'pescado'], 'balda-3': ['otros'], cajon: ['verdura'],
  }),
  ...escena('/nevera/escena-medio-b.webp', 'medio', {
    congelador: ['cong-pescado', 'cong-verdura'], 'balda-1': ['lacteos'], 'balda-2': ['carne', 'embutido'], 'balda-3': ['otros'], cajon: ['verdura'],
  }),
  ...escena('/nevera/escena-lleno-b.webp', 'lleno', {
    congelador: ['cong-pizza', 'cong-pescado'], 'balda-1': ['embutido', 'lacteos'], 'balda-2': ['pescado', 'carne'], 'balda-3': ['otros'], cajon: ['verdura'],
  }),
  // Puerta
  ...escena('/nevera/escena-puerta-poco-a.webp', 'poco', { puerta: ['huevos'] }),
  ...escena('/nevera/escena-puerta-poco-b.webp', 'poco', { puerta: ['leche'] }),
  ...escena('/nevera/escena-puerta-poco-c.webp', 'poco', { puerta: ['salsas'] }),
  ...escena('/nevera/escena-puerta-medio-a.webp', 'medio', { puerta: ['huevos', 'salsas'] }),
  ...escena('/nevera/escena-puerta-medio-b.webp', 'medio', { puerta: ['huevos', 'leche'] }),
  ...escena('/nevera/escena-puerta-medio-c.webp', 'medio', { puerta: ['salsas', 'leche'] }),
  // Despensa
  ...escena('/despensa/escena-poco-a.webp', 'poco', { 'despensa-1': ['latas'], 'despensa-2': ['pasta'], 'despensa-3': ['tuberculos'] }),
  ...escena('/despensa/escena-poco-b.webp', 'poco', { 'despensa-1': ['especias'], 'despensa-2': ['pan'], 'despensa-3': ['fruta'] }),
  ...escena('/despensa/escena-medio-a.webp', 'medio', { 'despensa-1': ['latas'], 'despensa-2': ['pasta'], 'despensa-3': ['tuberculos'] }),
  ...escena('/despensa/escena-medio-b.webp', 'medio', { 'despensa-1': ['especias'], 'despensa-2': ['pan'], 'despensa-3': ['tuberculos', 'fruta'] }),
  ...escena('/despensa/escena-lleno-b.webp', 'lleno', {
    'despensa-1': ['latas', 'especias'], 'despensa-2': ['pasta', 'pan'], 'despensa-3': ['tuberculos', 'fruta'],
  }),
  // Las primeras fotos (lleno y poco A)
  ...escena('/nevera/escena-lleno.webp', 'lleno', {
    congelador: ['cong-verdura', 'cong-pizza', 'cong-pescado'],
    'balda-1': ['lacteos', 'embutido'],
    'balda-2': ['carne', 'pescado', 'lacteos'],
    'balda-3': ['otros'],
    cajon: ['verdura'],
  }),
  ...escena('/nevera/escena-poco-a.webp', 'poco', {
    congelador: ['cong-verdura'],
    'balda-1': ['lacteos'],
    'balda-2': ['carne'],
    'balda-3': ['otros'],
    cajon: ['verdura'],
  }),
  ...escena('/nevera/escena-puerta-lleno.webp', 'lleno', { puerta: ['huevos', 'salsas', 'leche'] }),
  ...escena('/despensa/escena-lleno.webp', 'lleno', {
    'despensa-1': ['latas', 'especias'],
    'despensa-2': ['pasta', 'pan'],
    'despensa-3': ['tuberculos', 'fruta'],
  }),
];
