/** Minúsculas, sin tildes ni signos, espacios simples. */
export function normalize(s: string): string {
  return s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9ñ\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Plural sencillo del español a singular, para comparar. */
export function singular(word: string): string {
  if (word.length > 4 && word.endsWith('es') && !word.endsWith('ces')) return word.slice(0, -2);
  if (word.length > 3 && word.endsWith('ces')) return word.slice(0, -3) + 'z';
  if (word.length > 3 && word.endsWith('s')) return word.slice(0, -1);
  return word;
}

export function singularPhrase(s: string): string {
  return s.split(' ').map(singular).join(' ');
}

export function capitalize(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}
