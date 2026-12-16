import { describe, expect, it } from 'vitest';

import type { PantryItem } from '@/data/types';
import { buildAiRequest, toRecipe } from '@/lib/aiRecipe';

const item = (name: string, ingredientId: string | null, expiresAt?: string): PantryItem => ({
  id: name, ingredientId, name, emoji: '', zone: 'nevera', stock: 'hay', addedAt: '2026-12-10T00:00:00Z', reviewedAt: '2026-12-10T00:00:00Z', expiresAt,
});

describe('receta de la IA', () => {
  it('une los ingredientes con el catálogo y guarda el nombre de los que no conoce', () => {
    const r = toRecipe({
      titulo: 'Pollo con arroz y pimiento', emoji: '🍗', minutos: 20, raciones: 1, utensilios: ['sarten', 'freidora'],
      ingredientes: [{ nombre: 'Pechuga de pollo', cantidad: '1' }, { nombre: 'arroz', cantidad: '80 g' }, { nombre: 'Salsa de soja', cantidad: 'un chorrito', opcional: true }, { nombre: 'arroz', cantidad: 'repetido' }],
      pasos: ['Cuece el arroz.', 'Haz el pollo a la plancha.'], consejo: 'Fuego medio, fi.',
    }, 'x');
    expect(r).not.toBeNull();
    expect(r!.ai).toBe(true);
    expect(r!.utensils).toEqual(['sarten']);
    expect(r!.ingredients.map((i) => i.id)).toEqual(['pollo', 'arroz', 'extra:salsa de soja']);
    expect(r!.ingredients[2]).toMatchObject({ name: 'Salsa de soja', optional: true });
  });

  it('descarta respuestas sin título, pasos o ingredientes, y acota números raros', () => {
    expect(toRecipe(null)).toBeNull();
    expect(toRecipe({ titulo: 'Algo', pasos: [], ingredientes: [{ nombre: 'huevo' }] })).toBeNull();
    const r = toRecipe({ titulo: 'Huevos', minutos: 900, raciones: -2, pasos: ['Bate'], ingredientes: [{ nombre: 'huevos' }] });
    expect(r!.minutes).toBe(120);
    expect(r!.servings).toBe(1);
  });

  it('manda a la IA solo nombres y lo que caduca pronto', () => {
    const now = new Date('2026-12-16T10:00:00Z');
    const req = buildAiRequest([item('Pollo', 'pollo', '2026-12-17T00:00:00Z'), item('Arroz', 'arroz')], { name: 'Carlos', diet: 'todo', allergens: [], utensils: ['sarten'] }, now);
    expect(req.despensa).toEqual([{ nombre: 'Pollo', caducaPronto: true }, { nombre: 'Arroz', caducaPronto: false }]);
    expect(JSON.stringify(req)).not.toContain('Carlos');
  });
});
