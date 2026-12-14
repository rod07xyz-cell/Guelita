/** Frases de la abuela. Variedad para que no canse, sin pasarse de pesada. */

function pick<T>(list: T[], seed: number): T {
  return list[Math.abs(seed) % list.length];
}

export function greeting(name: string | undefined, now = new Date()): string {
  const h = now.getHours();
  const who = name ? `, ${name}` : ', fi';
  if (h < 12) return `Buenos días${who}`;
  if (h < 20) return `Buenas tardes${who}`;
  return `Buenas noches${who}`;
}

const SUGGEST_LINES = [
  'Mira lo que te propongo hoy:',
  'Con lo que tienes, yo haría esto:',
  'Hoy no hay excusa, que tienes de todo:',
  'Esto te va a quitar el hambre:',
];

export function suggestLine(seed: number): string {
  return pick(SUGGEST_LINES, seed);
}

const EMPTY_LINES = [
  'Esa nevera está más vacía que la biblioteca en agosto. Dime qué compraste.',
  '¿Y qué quieres que te cocine yo con aire? Apunta la compra.',
];

export function emptyLine(seed: number): string {
  return pick(EMPTY_LINES, seed);
}

const COOKED_LINES = [
  '¡Así me gusta! Eso es comer bien.',
  'Muy bien, fi. Ya eres medio cocinero.',
  'Otro plato hecho en casa. Estoy orgullosa.',
  'Ni delivery ni nada: comida de verdad.',
];

export function cookedLine(seed: number): string {
  return pick(COOKED_LINES, seed);
}

export function rescueLine(names: string[]): string {
  if (names.length === 0) return '';
  if (names.length === 1) return `Así aprovechas ${names[0].toLowerCase()}, que caduca ya.`;
  return `Así aprovechas ${names.slice(0, -1).join(', ').toLowerCase()} y ${names.at(-1)!.toLowerCase()}, que caducan ya.`;
}
