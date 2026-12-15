import { describe, expect, it } from 'vitest';

import { existsSync } from 'node:fs';
import { resolve } from 'node:path';

import { levelOf, pickScene, SCENES, type Scene } from '@/data/shelfScenes';

const s = (level: Scene['level'], groups: Scene['groups']): Scene => ({ spot: 'balda-1', level, groups, src: `${level}-${groups.join('+')}` });
const SC = [s('poco', ['lacteos']), s('poco', ['embutido']), s('lleno', ['lacteos', 'embutido'])];
const it_ = (id: string, stock: 'hay' | 'poco' = 'hay') => ({ ingredientId: id, stock });

describe('qué foto de balda se enseña', () => {
  it('balda vacía: ninguna (se ve la nevera vacía)', () => {
    expect(pickScene(SC, 'balda-1', [])).toBeNull();
  });
  it('un yogur: la de pocos lácteos', () => {
    expect(pickScene(SC, 'balda-1', [it_('yogur')])?.src).toBe('poco-lacteos');
  });
  it('solo jamón y chorizo: la de embutido', () => {
    expect(pickScene(SC, 'balda-1', [it_('jamon'), it_('chorizo')])?.src).toBe('poco-embutido');
  });
  it('mucha cosa: la balda llena', () => {
    expect(pickScene(SC, 'balda-1', ['yogur', 'queso', 'jamon', 'bacon', 'nata'].map((i) => it_(i)))?.src).toBe('lleno-lacteos+embutido');
  });
  it('pocas cosas pero de varios grupos: la foto que los enseña todos', () => {
    expect(pickScene(SC, 'balda-1', [it_('yogur'), it_('jamon')])?.src).toBe('lleno-lacteos+embutido');
  });
  it('lo que queda poco pesa la mitad', () => {
    expect(levelOf([it_('a', 'poco'), it_('b', 'poco'), it_('c'), it_('d')])).toBe('medio');
    expect(levelOf([it_('a', 'poco'), it_('b', 'poco')])).toBe('poco');
  });
  it('tres niveles: poco, media balda y llena', () => {
    expect(levelOf([it_('a')])).toBe('poco');
    expect(levelOf([it_('a'), it_('b'), it_('c')])).toBe('medio');
    expect(levelOf([it_('a'), it_('b'), it_('c'), it_('d')])).toBe('lleno');
  });
  it('con el mismo contenido prefiere el nivel exacto y, si no, el vecino', () => {
    const L = [s('poco', ['lacteos']), s('medio', ['lacteos']), s('lleno', ['lacteos'])];
    expect(pickScene(L, 'balda-1', [it_('yogur'), it_('queso')])?.src).toBe('medio-lacteos');
    expect(pickScene([L[0], L[2]], 'balda-1', [it_('yogur'), it_('queso')])?.src).toBe('poco-lacteos');
  });
  it('sin fotos para esa balda: null', () => {
    expect(pickScene(SC, 'cajon', [it_('tomate')])).toBeNull();
  });

  it('todas las fotos de escenas existen y cada balda tiene poco, medio y lleno', () => {
    for (const sc of SCENES) expect(existsSync(resolve(__dirname, `../public${sc.src}`)), sc.src).toBe(true);
    for (const spot of new Set(SCENES.map((x) => x.spot))) {
      const niveles = new Set(SCENES.filter((x) => x.spot === spot).map((x) => x.level));
      expect([...niveles].sort(), spot).toEqual(['lleno', 'medio', 'poco']);
    }
  });
});
