import { describe, expect, it } from 'vitest';

import { shelfScale, shelfSlots } from '@/lib/shelfLayout';

describe('shelfSlots', () => {
  it('no reparte nada en una balda vacía', () => {
    expect(shelfSlots(0)).toEqual([]);
  });

  it('pone hasta 3 cosas delante', () => {
    expect(shelfSlots(3).every((s) => s.row === 'delante')).toBe(true);
  });

  it('manda la mitad al fondo cuando hay muchas, y pinta el fondo primero', () => {
    const slots = shelfSlots(7);
    expect(slots).toHaveLength(7);
    expect(slots.filter((s) => s.row === 'fondo')).toHaveLength(3);
    expect(slots.slice(0, 3).every((s) => s.row === 'fondo')).toBe(true);
    expect(Math.max(...slots.filter((s) => s.row === 'fondo').map((s) => s.z))).toBeLessThan(Math.min(...slots.filter((s) => s.row === 'delante').map((s) => s.z)));
  });

  it('nunca se sale de la balda', () => {
    for (let n = 1; n < 20; n++) for (const s of shelfSlots(n, n * 13)) {
      expect(s.x).toBeGreaterThanOrEqual(0.08);
      expect(s.x).toBeLessThanOrEqual(0.92);
    }
  });

  it('encoge las fotos cuando la balda está llena', () => {
    expect(shelfScale(2)).toBeGreaterThan(shelfScale(12));
  });
});

describe('bandeja de la puerta', () => {
  it('lo pone todo en fila, sin fondo', () => {
    expect(shelfSlots(6, 0, true).every((s) => s.row === 'delante')).toBe(true);
  });
});
