import assert from 'node:assert/strict';
import { test } from 'vitest';

import { STEPS } from '@/data/quiz';
import { ALL_RECIPES } from '@/data/recipes';
import type { QuizAnswers } from '@/data/types';
import { basalMetabolism, estimateCalories } from '@/lib/calories';
import { bodyFrom, nextIndex, prefsFrom, profileFrom, renderTemplate, utensilsFrom, visibleCount } from '@/lib/quiz';
import { prefsScore, starterRecipes } from '@/lib/recommend';
import { initialState, reducer } from '@/store/state';

const male = { age: 25, sex: 'hombre' as const, heightCm: 180, weightKg: 75 };

test('Mifflin-St Jeor: hombre de 25 años, 180 cm y 75 kg', () => {
  assert.equal(Math.round(basalMetabolism(male)), 1755);
  const r = estimateCalories(male, 'medio', 'mantener')!;
  assert.equal(r.maintenance, 2720);
  assert.equal(r.target, 2720);
});

test('bajar peso resta un 15 % y nunca baja del mínimo', () => {
  assert.equal(estimateCalories(male, 'nada', 'bajar')!.target, 1790);
  const light = { age: 60, sex: 'mujer' as const, heightCm: 150, weightKg: 45 };
  const r = estimateCalories(light, 'nada', 'bajar')!;
  assert.equal(r.target, 1200);
  assert.equal(r.raisedToMinimum, true);
});

test('no calcula para menores de 18 ni con datos fuera de rango', () => {
  assert.equal(estimateCalories({ ...male, age: 17 }, 'medio', 'mantener'), null);
  assert.equal(estimateCalories({ ...male, weightKg: 5 }, 'medio', 'mantener'), null);
  assert.equal(estimateCalories({}, 'medio', 'mantener'), null);
});

test('el reparto entre comidas suma el objetivo (con redondeo a 10 kcal)', () => {
  const r = estimateCalories(male, 'medio', 'mantener', ['desayuno', 'comida', 'cena'])!;
  const sum = Object.values(r.perMeal).reduce((a, b) => a + b, 0);
  assert.ok(Math.abs(sum - r.target) <= 20);
  assert.equal(Object.keys(r.perMeal).length, 3);
});

test('el cuestionario no tiene ids repetidos ni preguntas de dieta o alergias', () => {
  const ids = STEPS.map((s) => s.id);
  assert.equal(new Set(ids).size, ids.length);
  assert.ok(!ids.includes('dieta') && !ids.includes('alergias'));
});

const base: QuizAnswers = { calQuiere: 'no', depFrec: 'nada' };

test('se salta lo que no viene al caso', () => {
  const ids = (a: QuizAnswers) => {
    const out: string[] = [];
    for (let i = nextIndex(-1, a); i !== -1; i = nextIndex(i, a)) out.push(STEPS[i].id);
    return out;
  };
  const without = ids(base);
  assert.ok(!without.includes('depTipos') && !without.includes('calMeta') && !without.includes('calResultado'));
  const withAll = ids({ calQuiere: 'si', depFrec: 'medio', calEdad: 30 });
  assert.ok(withAll.includes('depTipos') && withAll.includes('calMedidas') && withAll.includes('calResultado'));
  assert.ok(!ids({ calQuiere: 'si', depFrec: 'nada', calEdad: 17 }).includes('calMedidas'));
  assert.equal(visibleCount(base), without.length);
});

test('las respuestas se convierten en perfil sin tocar dieta y alergias', () => {
  const answers: QuizAnswers = { name: ' Ana ', utensilios: ['fuegos', 'micro'], tiempo: '30', nivel: 'empiezo', presupuesto: 'bajo', comidas: ['cena', 'desayuno'], gusto_pollo_x: 'si', 'gusto_pollo-arroz': 'si', gusto_lentejas: 'no', 'gusto_tortilla-atun': 'no', 'gusto_pasta-atun': 'si' };
  const p = profileFrom(answers, { name: '', diet: 'vegetariana', allergens: ['gluten'], utensils: ['horno'] });
  assert.equal(p.name, 'Ana');
  assert.equal(p.diet, 'vegetariana');
  assert.deepEqual(p.allergens, ['gluten']);
  assert.deepEqual([...p.utensils].sort(), ['micro', 'olla', 'sarten']);
  assert.equal(p.prefs?.maxMinutes, 30);
  assert.deepEqual(p.prefs?.liked?.sort(), ['arroz', 'atun', 'pasta', 'pollo']);
  // El atún le gusta en la pasta: no cuenta como rechazado por la tortilla.
  assert.deepEqual(p.prefs?.disliked?.sort(), ['huevos', 'lentejas']);
});

test('sin utensilios elegidos queda al menos la sartén; "nada" deja el micro', () => {
  assert.deepEqual(utensilsFrom({}), ['sarten']);
  assert.deepEqual(utensilsFrom({ utensilios: ['nada'] }), ['micro']);
});

test('los datos corporales solo salen si la persona los dio y son válidos', () => {
  assert.equal(bodyFrom(base), null);
  assert.deepEqual(bodyFrom({ calQuiere: 'si', calEdad: 25, calSexo: 'hombre', calAltura: 180, calPeso: 75 }), male);
  assert.equal(bodyFrom({ calQuiere: 'si', calEdad: 16, calSexo: 'hombre', calAltura: 180, calPeso: 75 }), null);
});

test('las plantillas usan lo contestado', () => {
  const t = renderTemplate('Con {utensilios} en {casa}. Recetas {tiempo}.', { casa: 'piso', utensilios: ['micro', 'horno'], tiempo: '15' });
  assert.equal(t, 'Con microondas y horno en piso compartido. Recetas de hasta 15 minutos.');
});

test('las preferencias ordenan pero no descartan recetas', () => {
  const slow = ALL_RECIPES.find((r) => r.minutes >= 30)!;
  assert.ok(prefsScore(slow, { maxMinutes: 15 }) < 0);
  assert.equal(prefsScore(slow, undefined), 0);
  const profile = profileFrom({ utensilios: ['fuegos', 'micro', 'horno'], comidas: ['cena'], tiempo: '15' }, null);
  const picks = starterRecipes(ALL_RECIPES, profile);
  assert.equal(picks.length, 3);
  assert.ok(picks.every((r) => r.meal !== 'desayuno'));
  assert.ok(prefsFrom({}).liked?.length === 0);
});

test('terminar el cuestionario guarda perfil y datos; borrar los datos corporales no toca el resto', () => {
  const quiz: QuizAnswers = { calQuiere: 'si', calEdad: 25, calSexo: 'hombre', calAltura: 180, calPeso: 75, tiempo: '30' };
  let s = reducer(initialState, { type: 'finishQuiz', profile: profileFrom(quiz, null), quiz, body: male });
  assert.equal(s.body?.weightKg, 75);
  s = reducer(s, { type: 'clearBody' });
  assert.equal(s.body, null);
  assert.equal(s.quiz?.tiempo, '30');
  assert.equal(s.quiz?.calPeso, undefined);
  assert.equal(s.quiz?.calQuiere, 'no');
});
