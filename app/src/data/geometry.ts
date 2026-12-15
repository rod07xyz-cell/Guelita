import type { Spot } from '@/lib/placement';

/**
 * Dónde está cada balda dentro de la foto de la nevera y de la despensa (en % del alto y del ancho
 * de la foto), para poner la comida de pie encima y no flotando. Medido sobre
 * public/nevera/dentro.webp (1520×2688) y public/despensa/dentro.webp (1200×1200).
 */
export type ShelfGeometry = {
  /** Banda que se puede tocar para meterse en la balda. */
  band: [top: number, bottom: number];
  /** Línea donde se apoyan las cosas del fondo y las de delante. */
  floor: { fondo: number; delante: number };
  /** Margen a izquierda y derecha: el fondo es más estrecho que el borde, por la perspectiva. */
  x: { fondo: [number, number]; delante: [number, number] };
  /** Alto de la comida de delante, en % del alto de la foto. Lo del fondo, un 80 %. */
  h: number;
  /** Parte delantera transparente que queda por delante de la comida (cajón, puerta del congelador). */
  front?: { top: number; bottom: number; left: number; right: number; opacity: number };
};

/** La nevera por dentro, vacía: base de todas las fotos de baldas llenas. */
export const FRIDGE_PHOTO = '/nevera/dentro.webp';
export const FRIDGE_ASPECT = 1520 / 2688;
export const PANTRY_PHOTO = '/despensa/dentro.webp';

export const FRIDGE_GEOMETRY: Partial<Record<Spot, ShelfGeometry>> = {
  congelador: { band: [0, 24.6], floor: { fondo: 19.5, delante: 21.8 }, x: { fondo: [14, 86], delante: [8, 92] }, h: 11, front: { top: 2.2, bottom: 22.7, left: 2.6, right: 2.6, opacity: 0.55 } },
  'balda-1': { band: [24.6, 43.4], floor: { fondo: 41.2, delante: 42.6 }, x: { fondo: [16, 84], delante: [6, 94] }, h: 11.5 },
  'balda-2': { band: [43.4, 57.6], floor: { fondo: 53.4, delante: 56.4 }, x: { fondo: [16, 84], delante: [6, 94] }, h: 9.4 },
  'balda-3': { band: [57.6, 71.8], floor: { fondo: 66, delante: 70.6 }, x: { fondo: [16, 84], delante: [6, 94] }, h: 9.6 },
  cajon: { band: [71.8, 100], floor: { fondo: 92, delante: 97 }, x: { fondo: [14, 86], delante: [8, 92] }, h: 10, front: { top: 74.8, bottom: 98.6, left: 2.6, right: 2.6, opacity: 0.4 } },
};

export const PANTRY_GEOMETRY: Partial<Record<Spot, ShelfGeometry>> = {
  'despensa-1': { band: [0, 38], floor: { fondo: 33.6, delante: 36.4 }, x: { fondo: [12, 88], delante: [6, 94] }, h: 18 },
  'despensa-2': { band: [38, 68.5], floor: { fondo: 62.6, delante: 67.4 }, x: { fondo: [12, 88], delante: [6, 94] }, h: 18 },
  'despensa-3': { band: [68.5, 100], floor: { fondo: 91, delante: 97 }, x: { fondo: [12, 88], delante: [6, 94] }, h: 19 },
};

/** La puerta por dentro, con sus tres bandejas vacías (760×1344). */
export const DOOR_PHOTO = '/nevera/puerta-dentro.webp';
export const DOOR_ASPECT = 760 / 1344;

/** Foto vacía de base, trozo de la foto que es esa balda y proporción, para verla de cerca. */
export function shelfPhoto(spot: Spot): { base: string; band: [number, number]; aspect: number } | null {
  if (spot === 'puerta') return { base: DOOR_PHOTO, band: [14, 97], aspect: DOOR_ASPECT };
  const f = FRIDGE_GEOMETRY[spot];
  if (f) return { base: FRIDGE_PHOTO, band: f.band, aspect: FRIDGE_ASPECT };
  const p = PANTRY_GEOMETRY[spot];
  if (p) return { base: PANTRY_PHOTO, band: p.band, aspect: 1 };
  return null;
}
