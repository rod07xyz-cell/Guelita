import assert from 'node:assert/strict';
import { test } from 'vitest';

import { INGREDIENTS } from '@/data/ingredients';
import { ALL_RECIPES, RECIPES } from '@/data/recipes';
import type { PantryItem, Profile } from '@/data/types';
import { parseShopping } from '@/lib/parseShopping';
import { fitsProfile, suggest } from '@/lib/recommend';
import { computeStats } from '@/lib/stats';
import { initialState, reducer } from '@/store/state';

const ids = (text: string) => parseShopping(text).map((l) => l.ingredient?.id ?? `?${l.raw}`);

test('entiende una compra dictada con cantidades y plurales', () => {
  assert.deepEqual(ids('Leche, media docena de huevos, 2 pechugas de pollo y un paquete de macarrones'), [
    'leche',
    'huevos',
    'pollo',
    'pasta',
  ]);
  assert.deepEqual(ids('tomates, tomate frito, champiñones, latas de atún'), ['tomate', 'tomate-frito', 'champinones', 'atun']);
});

test('lo desconocido se guarda con su nombre', () => {
  assert.deepEqual(ids('kombucha'), ['?Kombucha']);
});

test('todas las recetas usan ingredientes del catálogo', () => {
  const known = new Set(INGREDIENTS.map((i) => i.id));
  for (const r of ALL_RECIPES) for (const ri of r.ingredients) assert.ok(known.has(ri.id), `${r.id}: ${ri.id}`);
});

const profile: Profile = { name: 'Test', diet: 'todo', allergens: [], utensils: ['sarten', 'olla', 'micro'] };

function pantryOf(list: string[], now = '2026-12-14T12:00:00.000Z'): PantryItem[] {
  const state = reducer(initialState, {
    type: 'addItems',
    now,
    items: list.map((id) => ({ ingredient: INGREDIENTS.find((i) => i.id === id)!, name: id })),
  });
  return state.pantry;
}

test('propone primero lo que se puede hacer con lo que hay', () => {
  const [first] = suggest(RECIPES, pantryOf(['huevos', 'aceite', 'queso']), profile);
  assert.equal(first.recipe.id, 'tortilla-francesa-queso');
  assert.deepEqual(first.missing, []);
});

test('nunca recomienda una receta con un alérgeno, tampoco si el ingrediente es opcional', () => {
  const all: Profile = { ...profile, utensils: ['sarten', 'olla', 'micro', 'horno'] };
  for (const allergen of ['gluten', 'lactosa', 'huevo', 'frutos-secos', 'pescado', 'marisco'] as const) {
    const withIt = new Set(INGREDIENTS.filter((i) => i.allergens?.includes(allergen)).map((i) => i.id));
    const ok = ALL_RECIPES.filter((r) => fitsProfile(r, { ...all, allergens: [allergen] }));
    assert.ok(ok.length > 0, allergen);
    for (const r of ok) assert.ok(!r.ingredients.some((ri) => withIt.has(ri.id)), `${allergen}: ${r.title}`);
  }
  // La dieta no cambia: lo opcional que no encaja se deja fuera.
  const optional = { ...RECIPES[0], utensils: [], utensilsAny: undefined, ingredients: [{ id: 'arroz', amount: '' }, { id: 'queso', amount: '', optional: true }] };
  assert.equal(fitsProfile(optional, { ...all, diet: 'vegana' }), true);
  assert.equal(fitsProfile(optional, { ...all, allergens: ['lactosa'] }), false);
});

test('respeta dieta y utensilios', () => {
  const vegan: Profile = { ...profile, diet: 'vegana' };
  assert.equal(fitsProfile(RECIPES.find((r) => r.id === 'tortilla-francesa-queso')!, vegan), false);
  const onlyMicro: Profile = { ...profile, utensils: ['micro'] };
  assert.ok(suggest(RECIPES, pantryOf(['huevos', 'aceite', 'patatas']), onlyMicro).every((s) => s.recipe.utensils.every((u) => u === 'micro')));
});

test('al cocinar descuenta lo usado y cuenta lo salvado', () => {
  let state = reducer(initialState, { type: 'hydrate', state: {} });
  state = { ...state, pantry: pantryOf(['pollo', 'arroz']) };
  state = reducer(state, { type: 'cook', recipeId: 'pollo-limon-arroz', result: { pollo: 'acabado', arroz: 'poco' }, now: '2026-12-15T20:00:00.000Z' });
  assert.deepEqual(state.pantry.map((p) => [p.ingredientId, p.stock]), [['arroz', 'poco']]);
  assert.equal(state.cookLog[0].saved, 1); // el pollo caducaba en 1 día
});

test('racha de semanas con 2 o más platos', () => {
  const log = ['2026-12-01', '2026-12-02', '2026-12-08', '2026-12-10', '2026-12-14'].map((d) => ({ recipeId: 'x', date: `${d}T12:00:00`, saved: 0 }));
  const s = computeStats(log, new Date('2026-12-14T18:00:00'));
  assert.equal(s.thisWeek, 1);
  assert.equal(s.weekStreak, 2);
});

test('cada cosa tiene su sitio en la nevera o la despensa', async () => {
  const { spotOf } = await import('@/lib/placement');
  assert.equal(spotOf({ ingredientId: 'leche', zone: 'nevera' }), 'puerta');
  assert.equal(spotOf({ ingredientId: 'pasta', zone: 'despensa' }), 'despensa-2');
  assert.equal(spotOf({ ingredientId: 'guisantes', zone: 'congelador' }), 'congelador');
  assert.equal(spotOf({ ingredientId: null, zone: 'nevera' }), 'balda-3');
  // Si el usuario lo movió a otra zona, manda la zona.
  assert.equal(spotOf({ ingredientId: 'pan', zone: 'congelador' }), 'congelador');
});

test('categoría genérica de cada alimento', async () => {
  const { categoryOf } = await import('@/lib/category');
  const { expect } = await import('vitest');
  expect(categoryOf({ ingredientId: 'yogur', zone: 'nevera' })).toBe('lacteos');
  expect(categoryOf({ ingredientId: 'pollo', zone: 'nevera' })).toBe('carne');
  expect(categoryOf({ ingredientId: 'pizza', zone: 'congelador' })).toBe('congelados');
  expect(categoryOf({ ingredientId: null, zone: 'despensa' })).toBe('latas');
});

test('modo a mi manera respeta el sitio elegido', async () => {
  const { spotOf } = await import('@/lib/placement');
  const { expect } = await import('vitest');
  const item = { ingredientId: 'leche', zone: 'nevera' as const, spot: 'balda-3' };
  expect(spotOf(item)).toBe('puerta');
  expect(spotOf(item, 'libre')).toBe('balda-3');
  expect(spotOf({ ...item, spot: 'inventado' }, 'libre')).toBe('puerta');
});

test('los desayunos solo salen si se piden, y con utensilios alternativos basta uno', () => {
  const pantry = pantryOf(['pan', 'tomate', 'queso', 'aceite', 'avena', 'platano', 'huevos', 'leche', 'levadura']);
  const prof = { name: '', diet: 'todo', allergens: [], utensils: ['micro'] } as Profile;
  assert.ok(suggest(ALL_RECIPES, pantry, prof).every((s) => s.recipe.meal !== 'desayuno'));
  const ids = suggest(ALL_RECIPES, pantry, prof, { meal: 'desayuno' }).map((s) => s.recipe.id);
  assert.ok(ids.length > 0 && !ids.includes('tostadas-tomate-mozzarella'), 'sin sartén no hay tostadas en sartén');
  assert.ok(ids.includes('banana-bread'), 'con micro basta para el banana bread');
});
