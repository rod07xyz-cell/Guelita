import type { Spot } from '@/lib/placement';

/**
 * Dónde está cada balda dentro de la foto de la nevera y de la despensa (en % del alto y del ancho
 * de la foto), para poner la comida de pie encima y no flotando. Medido sobre
 * public/nevera/interior.webp (640×1144) y public/despensa/interior.webp (600×600).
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

export const FRIDGE_GEOMETRY: Partial<Record<Spot, ShelfGeometry>> = {
  congelador: { band: [5, 25], floor: { fondo: 21, delante: 22.6 }, x: { fondo: [22, 80], delante: [18, 84] }, h: 10, front: { top: 7.6, bottom: 23, left: 14.6, right: 11.6, opacity: 0.5 } },
  'balda-1': { band: [25, 43], floor: { fondo: 40.4, delante: 42.4 }, x: { fondo: [22, 78], delante: [12, 88] }, h: 10.5 },
  'balda-2': { band: [43, 56], floor: { fondo: 52.3, delante: 55.2 }, x: { fondo: [22, 78], delante: [12, 88] }, h: 8.6 },
  'balda-3': { band: [56, 71], floor: { fondo: 64.6, delante: 70.2 }, x: { fondo: [22, 78], delante: [12, 88] }, h: 9.4 },
  cajon: { band: [71, 97], floor: { fondo: 86, delante: 92 }, x: { fondo: [20, 80], delante: [14, 86] }, h: 11, front: { top: 74.6, bottom: 94.6, left: 6.4, right: 6.2, opacity: 0.42 } },
};

export const PANTRY_GEOMETRY: Partial<Record<Spot, ShelfGeometry>> = {
  'despensa-1': { band: [0, 32], floor: { fondo: 29.6, delante: 31.8 }, x: { fondo: [18, 82], delante: [12, 88] }, h: 17 },
  'despensa-2': { band: [32, 61], floor: { fondo: 58.4, delante: 60.6 }, x: { fondo: [18, 82], delante: [12, 88] }, h: 17 },
  'despensa-3': { band: [61, 100], floor: { fondo: 89, delante: 95 }, x: { fondo: [18, 82], delante: [12, 88] }, h: 19 },
};
