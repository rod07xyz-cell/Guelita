import type { Shelf } from '@/components/ShelfJourney';

/** Las baldas de la nevera de arriba abajo, cada una con su foto de cerca. */
export const FRIDGE_SHELVES: Shelf[] = [
  { spot: 'congelador', label: 'Congelador', bg: '/nevera/cerca-congelador.webp', empty: 'Ni un cubito, fíu. Aquí cabe una pizza de emergencia.', floor: { fondo: 66, delante: 89 } },
  { spot: 'balda-1', label: 'Balda de arriba', bg: '/nevera/cerca-balda.webp', empty: 'Hueco para los yogures y el queso.' },
  { spot: 'balda-2', label: 'Balda del medio', bg: '/nevera/cerca-balda.webp', empty: 'Aquí va la carne y el pescado. De momento, aire.' },
  { spot: 'balda-3', label: 'Balda de abajo', bg: '/nevera/cerca-balda.webp', empty: 'Balda libre. Lo que no sepa dónde va, aquí lo pongo.' },
  { spot: 'cajon', label: 'Cajón de verduras', bg: '/nevera/cerca-cajon.webp', empty: 'Ni una lechuga. Así no se crece, ho.', floor: { fondo: 62, delante: 90 }, glass: 85 },
  { spot: 'puerta', label: 'La puerta', bg: '/nevera/cerca-puerta.webp', empty: 'Ni leche ni huevos. Apúntalo en la bolsa.', floor: { fondo: 82, delante: 89 }, glass: 77 },
];

/** En la foto de cerca del estante de pino: fondo y borde de la balda. */
const DESPENSA = { fondo: 66, delante: 90 };

export const PANTRY_SHELVES: Shelf[] = [
  { spot: 'despensa-1', label: 'Latas y botes', bg: '/despensa/cerca-estante.webp', empty: 'Ni una lata de atún. Esto no puede ser.', floor: DESPENSA },
  { spot: 'despensa-2', label: 'Pasta y arroz', bg: '/despensa/cerca-estante.webp', empty: 'Sin pasta ni arroz, ¿qué vas a cenar, fía?', floor: DESPENSA },
  { spot: 'despensa-3', label: 'Patatas y fruta', bg: '/despensa/cerca-estante.webp', empty: 'Ni patatas ni cebollas. Así no hay tortilla.', floor: DESPENSA },
];
