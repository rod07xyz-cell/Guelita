import { INGREDIENTS } from '@/data/ingredients';
import type { Ingredient } from '@/data/types';

import { capitalize, normalize, singularPhrase } from './text';

export type ParsedLine = {
  /** Texto tal y como lo dijo el usuario (limpio). */
  raw: string;
  ingredient: Ingredient | null;
};

// Cantidades y envases que no forman parte del nombre del producto.
const QUANTITY_WORDS = [
  'un', 'una', 'unos', 'unas', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez',
  'media', 'medio', 'docena', 'kilo', 'kilos', 'kg', 'gramos', 'g', 'gr', 'litro', 'litros', 'l',
  'paquete', 'paquetes', 'bolsa', 'bolsas', 'bote', 'botes', 'lata', 'latas', 'brick', 'bricks',
  'bandeja', 'bandejas', 'barra', 'barras', 'pack', 'tarro', 'tarros', 'botella', 'botellas',
  'algo', 'mas', 'poco', 'de', 'del', 'he', 'comprado', 'compre', 'tambien',
];
const QUANTITY_SET = new Set(QUANTITY_WORDS);

type Candidate = { key: string; ingredient: Ingredient };

// Todas las formas de nombrar cada ingrediente, de la más larga a la más corta.
const CANDIDATES: Candidate[] = INGREDIENTS.flatMap((ingredient) =>
  [ingredient.name, ingredient.id.replace(/-/g, ' '), ...(ingredient.synonyms ?? [])].map((name) => ({
    key: singularPhrase(normalize(name)),
    ingredient,
  })),
).sort((a, b) => b.key.length - a.key.length);

/** Parte una frase dictada ("leche, 6 huevos y pollo") en productos. */
export function splitShopping(text: string): string[] {
  return text
    .split(/[,;\n.]+|\s+y\s+|\s+e\s+|\s+con\s+/i)
    .map((s) => s.trim())
    .filter(Boolean);
}

function stripQuantities(phrase: string): string {
  return phrase
    .split(' ')
    .filter((w) => !/^\d+([.,]\d+)?$/.test(w) && !QUANTITY_SET.has(w))
    .join(' ');
}

export function matchIngredient(phrase: string): Ingredient | null {
  const clean = singularPhrase(stripQuantities(normalize(phrase)));
  if (!clean) return null;
  const padded = ` ${clean} `;
  // Primero coincidencia exacta, luego la forma más larga contenida en la frase.
  const exact = CANDIDATES.find((c) => c.key === clean);
  if (exact) return exact.ingredient;
  const contained = CANDIDATES.find((c) => padded.includes(` ${c.key} `));
  return contained?.ingredient ?? null;
}

export function parseShopping(text: string): ParsedLine[] {
  const seen = new Set<string>();
  const lines: ParsedLine[] = [];
  for (const part of splitShopping(text)) {
    const ingredient = matchIngredient(part);
    const raw = capitalize(stripQuantities(normalize(part)) || normalize(part));
    const key = ingredient?.id ?? raw;
    if (!raw || seen.has(key)) continue;
    seen.add(key);
    lines.push({ raw, ingredient });
  }
  return lines;
}
