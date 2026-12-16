import { existsSync } from 'node:fs';
import { resolve } from 'node:path';

import { describe, expect, it } from 'vitest';

import { ITEM_IMAGES, photoOf } from '@/data/foodImages';
import { BREAKFASTS } from '@/data/breakfasts';
import { INGREDIENTS } from '@/data/ingredients';

/** Alimentos nuevos (desayunos, 16 dic) cuya foto aún falta: mientras tanto usan la de su tipo. Vaciar al subir las fotos. */
const SIN_FOTO_TODAVIA = ['chia', 'miel', 'cereales', 'levadura', 'canela', 'frutos-rojos'];

describe('fotos de la comida', () => {
  it('cada alimento del catálogo tiene su foto colocada', () => {
    const sinFoto = INGREDIENTS.filter((i) => !ITEM_IMAGES.has(i.id) && !SIN_FOTO_TODAVIA.includes(i.id)).map((i) => i.id);
    expect(sinFoto).toEqual([]);
  });

  it('cada desayuno tiene su foto', () => {
    for (const r of BREAKFASTS) expect(existsSync(resolve(__dirname, `../public${r.image}`)), r.id).toBe(true);
  });

  it('lo que aún no tiene foto propia usa la de su tipo', () => {
    for (const id of SIN_FOTO_TODAVIA) {
      const ing = INGREDIENTS.find((i) => i.id === id)!;
      expect(photoOf({ ingredientId: id, zone: ing.zone }), id).toMatch(/^\/comida\/[a-z-]+\.webp$/);
    }
  });

  it('las fotos que dice la lista existen de verdad', () => {
    for (const id of ITEM_IMAGES) expect(existsSync(resolve(__dirname, `../public/comida/i/${id}.webp`)), id).toBe(true);
  });

  it('lo que la app no conoce usa la foto de su tipo', () => {
    expect(photoOf({ ingredientId: null, zone: 'congelador' })).toBe('/comida/congelados.webp');
  });
});
