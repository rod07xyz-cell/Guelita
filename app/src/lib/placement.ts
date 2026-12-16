import type { PantryItem } from '@/data/types';

/** Sitio físico de cada cosa: así la app puede dibujar la nevera y la despensa como son. */
export type Spot =
  | 'congelador'
  | 'balda-1'
  | 'balda-2'
  | 'balda-3'
  | 'cajon'
  | 'puerta'
  | 'despensa-1'
  | 'despensa-2'
  | 'despensa-3';

const BY_ID: Record<string, Spot> = {
  leche: 'puerta', 'bebida-avena': 'puerta', huevos: 'puerta', mantequilla: 'puerta', limon: 'puerta',
  yogur: 'balda-1', queso: 'balda-1', nata: 'balda-1', jamon: 'balda-1', bacon: 'balda-1', chorizo: 'balda-1', salchichas: 'balda-1',
  pollo: 'balda-2', 'carne-picada': 'balda-2', lomo: 'balda-2', salmon: 'balda-2', tofu: 'balda-2',
  tomate: 'cajon', lechuga: 'cajon', zanahoria: 'cajon', pimiento: 'cajon', calabacin: 'cajon', champinones: 'cajon',
  espinacas: 'cajon', brocoli: 'cajon', aguacate: 'cajon', pepino: 'cajon', 'frutos-rojos': 'cajon',
  atun: 'despensa-1', 'tomate-frito': 'despensa-1', lentejas: 'despensa-1', garbanzos: 'despensa-1', alubias: 'despensa-1',
  maiz: 'despensa-1', caldo: 'despensa-1', aceite: 'despensa-1', pimenton: 'despensa-1', oregano: 'despensa-1',
  comino: 'despensa-1', curry: 'despensa-1', sal: 'despensa-1', cacao: 'despensa-1',
  chia: 'despensa-1', miel: 'despensa-1', levadura: 'despensa-1', canela: 'despensa-1', cereales: 'despensa-2',
  pasta: 'despensa-2', arroz: 'despensa-2', harina: 'despensa-2', azucar: 'despensa-2', avena: 'despensa-2',
  galletas: 'despensa-2', 'tortillas-trigo': 'despensa-2', pan: 'despensa-2', nueces: 'despensa-2',
  patatas: 'despensa-3', cebolla: 'despensa-3', ajo: 'despensa-3', platano: 'despensa-3', manzana: 'despensa-3',
};

export type FridgeMode = 'ordenada' | 'libre';

/** En modo "a mi manera" manda el sitio donde lo dejaste; si no, el que le toca. */
export function spotOf(item: Pick<PantryItem, 'ingredientId' | 'zone' | 'spot'>, mode: FridgeMode = 'ordenada'): Spot {
  if (mode === 'libre' && item.spot && ALL_SPOTS.includes(item.spot as Spot)) return item.spot as Spot;
  if (item.zone === 'congelador') return 'congelador';
  const known = item.ingredientId ? BY_ID[item.ingredientId] : undefined;
  if (known && (item.zone === 'despensa') === known.startsWith('despensa')) return known;
  // Lo que la app no conoce: balda de abajo de la nevera o estante de arriba de la despensa.
  return item.zone === 'despensa' ? 'despensa-1' : 'balda-3';
}

export const FRIDGE_SPOTS: Spot[] = ['congelador', 'balda-1', 'balda-2', 'balda-3', 'cajon', 'puerta'];
export const PANTRY_SPOTS: Spot[] = ['despensa-1', 'despensa-2', 'despensa-3'];

const ALL_SPOTS: Spot[] = [...FRIDGE_SPOTS, ...PANTRY_SPOTS];
