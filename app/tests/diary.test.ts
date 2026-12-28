import assert from 'node:assert/strict';
import { test } from 'vitest';

import { INGREDIENTS } from '@/data/ingredients';
import { EXTRA_FOODS, NUTRITION } from '@/data/nutrition';
import { ALL_RECIPES } from '@/data/recipes';
import type { FoodEntry } from '@/data/types';
import { estimateCalories } from '@/lib/calories';
import { dailyTarget, dayKey, dayTotal, kcalOf, macroShares, macrosOf, mealAt, mealPicks, parseEaten, portionLabel, recentFoods, shiftDay, weekAverage, weekOf } from '@/lib/diary';
import { countOf, gramsOf, recipeKcal } from '@/lib/kcal';
import { initialState, reducer } from '@/store/state';

const entry = (day: string, kcal?: number, name = 'Algo'): FoodEntry => ({ id: `${day}-${name}-${kcal}`, day, meal: 'comida', name, emoji: '🍲', kcal });
const said = (t: string) => parseEaten(t).map((s) => [s.food?.id ?? null, s.count, s.food?.portions[s.portion].label]);

test('todos los ingredientes del catálogo tienen calorías', () => {
  assert.deepEqual(INGREDIENTS.filter((i) => !NUTRITION[i.id]).map((i) => i.id), []);
});

test('se entienden todas las cantidades de las recetas y salen calorías creíbles', () => {
  for (const r of ALL_RECIPES) {
    const k = recipeKcal(r);
    assert.ok(k, r.id);
    assert.deepEqual(k.missing, [], r.id);
    assert.ok(k.perServing >= 80 && k.perServing <= 900, `${r.id}: ${k.perServing}`);
  }
});

test('cantidades de receta a gramos', () => {
  assert.equal(gramsOf('pasta', '180 g'), 180);
  assert.equal(gramsOf('avena', '60 g (media taza)'), 60);
  assert.equal(gramsOf('merluza', '1-2 filetes'), 187.5);
  assert.equal(gramsOf('huevos', '2'), 110);
  assert.equal(gramsOf('aguacate', 'medio, maduro'), 75);
  assert.equal(gramsOf('miel', '3 cucharadas'), 60);
  assert.equal(gramsOf('cacao', '1 cucharadita'), 4);
  assert.equal(gramsOf('sal', 'al gusto'), 0);
  assert.equal(gramsOf('extra:kimchi', '2 cucharadas'), null);
  assert.equal(countOf('media docena'), 6);
  assert.equal(countOf('1½'), 1.5);
});

test('una receta con ingredientes desconocidos lo dice, y si no se puede contar no inventa', () => {
  const r = { servings: 1, ingredients: [{ id: 'arroz', amount: '100 g' }, { id: 'huevos', amount: '1' }, { id: 'extra:kimchi', amount: '50 g', name: 'kimchi' }] };
  assert.equal(recipeKcal(r)!.perServing, 440);
  assert.deepEqual(recipeKcal(r)!.missing, ['kimchi']);
  assert.deepEqual(recipeKcal(r)!.macros, [14, 80.4, 5.9]);
  assert.equal(recipeKcal({ servings: 1, ingredients: [{ id: 'extra:x', amount: '1' }] }), null);
});

test('entiende lo que se ha comido dicho de corrido', () => {
  assert.deepEqual(said('dos huevos, una tostada con tomate y un café con leche'), [['huevos', 2, 'unidad'], ['tostada-tomate', 1, 'tostada'], ['cafe-leche', 1, 'taza']]);
  assert.deepEqual(said('arroz con pollo'), [['arroz', 1, 'plato (80 g en seco)'], ['pollo', 1, 'filete (125 g)']]);
  assert.deepEqual(said('medio aguacate'), [['aguacate', 1, 'medio aguacate']]);
  assert.deepEqual(said('un tercio de cerveza'), [['cerveza', 1, 'tercio']]);
  assert.deepEqual(said('un pincho de tortilla'), [['tortilla-patatas', 1, 'pincho']]);
  assert.deepEqual(said('fabada'), [[null, 1, undefined]]);
  const [g] = parseEaten('150 g de pollo');
  assert.equal(kcalOf(g.food!, g.portion, g.count, g.grams), 180);
  assert.equal(parseEaten('1,5 kg de patatas')[0].grams, 1500);
});

test('las recetas de la app se pueden apuntar por su nombre', () => {
  for (const r of ALL_RECIPES) assert.deepEqual(parseEaten(r.title).map((s) => s.food?.recipeId), [r.id]);
});

test('porciones en singular y plural', () => {
  assert.equal(portionLabel('rebanada', 2), '2 rebanadas');
  assert.equal(portionLabel('ración (125 g)', 2), '2 raciones (125 g)');
  assert.equal(portionLabel('unidad', 0.5), '½ unidad');
  assert.equal(portionLabel('medio aguacate', 2), '2 × medio aguacate');
});

test('el día es el de la persona y aguanta el cambio de hora y de año', () => {
  assert.equal(dayKey(new Date(2026, 11, 28, 23, 50)), '2026-12-28');
  assert.equal(shiftDay('2026-12-31', 1), '2027-01-01');
  assert.equal(shiftDay('2026-10-25', 1), '2026-10-26');
  assert.deepEqual(weekOf('2026-12-27'), ['2026-12-21', '2026-12-22', '2026-12-23', '2026-12-24', '2026-12-25', '2026-12-26', '2026-12-27']);
  assert.equal(mealAt(new Date(2026, 1, 1, 14)), 'comida');
  assert.equal(mealAt(new Date(2026, 1, 1, 1)), 'cena');
});

test('totales: lo que no tiene calorías no cuenta como cero, y la media no usa hoy ni días vacíos', () => {
  const log = [entry('2026-12-21', 1800), entry('2026-12-22', 2200), entry('2026-12-22'), entry('2026-12-24', 300)];
  assert.deepEqual(dayTotal(log, '2026-12-22'), { kcal: 2200, entries: 2, unknown: 1 });
  assert.equal(weekAverage(log, '2026-12-24', '2026-12-24'), 2000);
  assert.equal(weekAverage([], '2026-12-24', '2026-12-24'), null);
  assert.deepEqual(recentFoods([entry('a', 1, 'Pan'), entry('b', 2, 'Té'), entry('c', 3, 'Pan')]).map((e) => e.kcal), [3, 2]);
});

test('apuntar, borrar y vaciar el diario; activar la calculadora fuera del cuestionario', () => {
  const body = { age: 22, sex: 'mujer' as const, heightCm: 165, weightKg: 60 };
  let s = reducer(initialState, { type: 'setBody', body, activity: 'poco', goal: 'mantener' });
  const target = dailyTarget(s.body, s.quiz)!;
  assert.equal(target.target, estimateCalories(body, 'poco', 'mantener')!.target);
  assert.equal(Object.keys(target.perMeal).length, 4);
  const { id: _id, ...e } = entry('2026-12-28', 500);
  s = reducer(s, { type: 'logFood', entries: [e, e], now: '2026-12-28T12:00:00.000Z' });
  assert.equal(new Set(s.foodLog.map((x) => x.id)).size, 2);
  s = reducer(s, { type: 'removeFood', id: s.foodLog[0].id });
  assert.equal(s.foodLog.length, 1);
  s = reducer(s, { type: 'clearBody' });
  assert.equal(dailyTarget(s.body, s.quiz), null);
  assert.equal(s.foodLog.length, 1);
  assert.equal(reducer(s, { type: 'clearFoodLog' }).foodLog.length, 0);
});

test('con un peso por debajo de lo saludable nunca se propone comer menos de lo que se gasta', () => {
  const r = estimateCalories({ age: 22, sex: 'mujer', heightCm: 170, weightKg: 50 }, 'poco', 'bajar')!;
  assert.equal(r.noDeficit, true);
  assert.equal(r.target, r.maintenance);
});

test('recetas recomendadas: por comida, primero lo que hay en casa y nunca con alergias', () => {
  const item = (id: string) => ({ id, ingredientId: id, name: id, emoji: '', zone: 'nevera' as const, stock: 'hay' as const, addedAt: '', reviewedAt: '' });
  const profile = { name: '', diet: 'todo' as const, allergens: [], utensils: ['sarten' as const, 'olla' as const, 'micro' as const, 'horno' as const] };
  const dinner = mealPicks('cena', [item('huevos'), item('aceite'), item('queso')], profile);
  assert.equal(dinner[0].recipe.id, 'tortilla-francesa-queso');
  assert.deepEqual(dinner[0].missing, []);
  assert.ok(dinner.every((p) => p.recipe.meal !== 'desayuno'));
  assert.ok(mealPicks('desayuno', [], profile).every((p) => p.recipe.meal === 'desayuno'));
  for (const m of ['desayuno', 'comida', 'cena', 'snack'] as const) {
    assert.ok(mealPicks(m, [], profile).length > 0, m);
    const safe = mealPicks(m, [item('huevos')], { ...profile, allergens: ['huevo'] });
    assert.ok(safe.every((p) => p.recipe.ingredients.every((ri) => ri.optional || ri.id !== 'huevos')), m);
  }
});

test('los macros de cada alimento cuadran con sus calorías', () => {
  // El alcohol pone energía que no es de ningún macro, y las especias son casi todo fibra.
  const skip = new Set(['cerveza', 'vino', 'sidra', 'levadura', 'canela', 'oregano', 'curry', 'comino', 'pimenton', 'limon', 'chia']);
  for (const [id, f] of [...Object.entries(NUTRITION), ...EXTRA_FOODS.map((e) => [e.id, e] as const)]) {
    if (skip.has(id)) continue;
    const energy = f.macros[0] * 4 + f.macros[1] * 4 + f.macros[2] * 9;
    assert.ok(Math.abs(energy - f.kcal) <= Math.max(12, f.kcal * 0.15), `${id}: ${energy} frente a ${f.kcal}`);
  }
});

test('macros: gramos de lo apuntado y porcentajes que suman 100', () => {
  const [egg] = parseEaten('dos huevos');
  assert.deepEqual(macrosOf(egg.food!, egg.portion, egg.count), [13.8, 0.8, 10.4]);
  const log = [{ ...entry('d', 155), macros: [13.8, 0.8, 10.4] as [number, number, number] }, { ...entry('d', 100), meal: 'cena' as const, macros: [1.2, 25.1, 0.3] as [number, number, number] }, entry('d')];
  const all = macroShares(log, 'd');
  assert.deepEqual(all.map((m) => m.grams), [15, 26, 11]);
  assert.equal(all.reduce((s, m) => s + m.percent, 0), 100);
  assert.equal(macroShares(log, 'd', 'cena')[1].percent, 93);
  assert.deepEqual(macroShares([], 'd').map((m) => m.percent), [0, 0, 0]);
});
