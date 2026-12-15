import { existsSync } from 'node:fs';
import { resolve } from 'node:path';

import { describe, expect, it } from 'vitest';

import { ITEM_IMAGES, photoOf } from '@/data/foodImages';
import { INGREDIENTS } from '@/data/ingredients';

describe('fotos de la comida', () => {
  it('cada alimento del catálogo tiene su foto colocada', () => {
    const sinFoto = INGREDIENTS.filter((i) => !ITEM_IMAGES.has(i.id)).map((i) => i.id);
    expect(sinFoto).toEqual([]);
  });

  it('las fotos que dice la lista existen de verdad', () => {
    for (const id of ITEM_IMAGES) expect(existsSync(resolve(__dirname, `../public/comida/i/${id}.webp`)), id).toBe(true);
  });

  it('lo que la app no conoce usa la foto de su tipo', () => {
    expect(photoOf({ ingredientId: null, zone: 'congelador' })).toBe('/comida/congelados.webp');
  });
});
