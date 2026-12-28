import { useState } from 'react';

import { Sheet } from '@/components/Sheet';
import { Stepper } from '@/components/Stepper';
import { ink } from '@/components/ui';
import { getIngredient } from '@/data/ingredients';
import type { FoodEntry, Meal, PantryItem, Recipe } from '@/data/types';
import { cookedLine } from '@/lib/abuela';
import { dayKey, mealAt, mealLabel, MEALS, portionLabel } from '@/lib/diary';
import { recipeKcal, scaleMacros } from '@/lib/kcal';
import { isAvailable } from '@/lib/recommend';
import { normalize } from '@/lib/text';
import { defaultCookResult, type CookResult } from '@/store/state';

const NEXT: Record<CookResult[string], CookResult[string]> = { queda: 'poco', poco: 'acabado', acabado: 'queda' };
const LABEL: Record<CookResult[string], string> = { queda: 'queda', poco: 'queda poco', acabado: 'se acabó' };

export function RecipeView({ recipe, pantry, onClose, onCooked, seed, counting, onLog }: { /** Si se enseñan calorías (calculadora activada). */ counting: boolean; onLog: (entry: Omit<FoodEntry, 'id'>) => void; recipe: Recipe | null; pantry: PantryItem[]; onClose: () => void; onCooked: (r: Recipe, result: CookResult) => void; seed: number }) {
  const [phase, setPhase] = useState<'leer' | 'gastado' | 'hecho'>('leer');
  const [result, setResult] = useState<CookResult>({});

  const kcal = recipe ? recipeKcal(recipe) : null;

  const close = () => {
    setPhase('leer');
    onClose();
  };

  return (
    <Sheet open={Boolean(recipe)} onClose={close} title={recipe?.title ?? ''}>
      {recipe && phase === 'leer' && (
        <>
          {recipe.meal && (
            <div style={{ position: 'relative', aspectRatio: '16 / 10', margin: '0 0 14px', overflow: 'hidden' }} className="muesca">
              {recipe.image ? (
                <img src={recipe.image} alt={recipe.title} width={800} height={500} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
              ) : (
                // Hueco hasta que esté la foto: pared de cal con el emoji del plato.
                <div aria-hidden className="pared-crema" style={{ width: '100%', height: '100%', display: 'grid', placeItems: 'center', fontSize: 64 }}>{recipe.emoji}</div>
              )}
            </div>
          )}
          {(recipe.difficulty || recipe.cost || recipe.prep) && (
            <p style={{ margin: '0 0 10px', display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {[
                recipe.difficulty && (recipe.difficulty === 'facil' ? 'Fácil' : 'Media'),
                recipe.cost && (recipe.cost === 'barato' ? 'Barato' : 'Precio normal'),
                recipe.prep === 'noche-antes' && 'Se deja la noche antes',
                recipe.prep === 'tupper' && 'Aguanta en tupper',
              ].filter(Boolean).map((t) => (
                <span key={String(t)} style={{ background: 'rgba(60,68,30,0.13)', padding: '4px 10px', fontSize: 13, fontWeight: 700, color: 'var(--oliva)' }}>{t}</span>
              ))}
            </p>
          )}
          <p style={{ margin: '0 0 14px', fontWeight: 600 }}>
            {recipe.minutes} minutos, para {recipe.servings}
            {recipe.example && <span className="nota" style={{ fontSize: 19, marginLeft: 8 }}>(receta de ejemplo)</span>}
            {recipe.ai && <span className="nota" style={{ fontSize: 15, marginLeft: 8 }}>(inventada por la güela, revisa que te cuadre)</span>}
            {counting && kcal && (
              <span className="nota" style={{ display: 'block', fontSize: 15, marginTop: 2 }}>
                Unas {kcal.perServing} kcal por ración{kcal.missing.length > 0 && `, sin contar ${kcal.missing.map((m) => (getIngredient(m)?.name ?? m).toLowerCase()).join(', ')}`}
              </span>
            )}
          </p>
          <h3 className="titulo" style={{ fontSize: 20, margin: '0 0 8px' }}>Lo que necesitas</h3>
          <ul style={{ listStyle: 'none', padding: 0, margin: '0 0 18px', display: 'grid', gap: 6 }}>
            {recipe.ingredients.map((ri) => {
              // Lo que no está en el catálogo (recetas de la IA) se busca por nombre en lo que tienes.
              const have = isAvailable(pantry, ri.id) || Boolean(ri.name && pantry.some((p) => normalize(p.name) === normalize(ri.name!)));
              return (
                <li key={ri.id} style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '2px dashed var(--tinta)', paddingBottom: 4, fontSize: 17 }}>
                  <span style={{ textDecoration: have ? undefined : 'none', fontWeight: have ? 600 : 400 }}>
                    {ri.name ?? getIngredient(ri.id)?.name ?? ri.id} <span style={{ opacity: 0.7 }}>{ri.amount}</span>
                    {ri.optional && <span className="nota" style={{ fontSize: 17 }}> si hay</span>}
                  </span>
                  <span className="nota" style={{ fontSize: 19, flexShrink: 0, marginLeft: 12, whiteSpace: 'nowrap', color: have ? 'var(--boli)' : 'var(--tomate)' }}>{have ? 'lo tienes' : 'comprar'}</span>
                </li>
              );
            })}
          </ul>
          <h3 className="titulo" style={{ fontSize: 20, margin: '0 0 8px' }}>Cómo se hace</h3>
          <ol style={{ margin: '0 0 16px', paddingLeft: 22, display: 'grid', gap: 10, fontSize: 17, lineHeight: 1.45 }}>
            {recipe.steps.map((s, i) => <li key={i}>{s}</li>)}
          </ol>
          <p className="nota" style={{ fontSize: 22, margin: '0 0 20px', rotate: '-1deg' }}>“{recipe.tip}”</p>
          <button
            type="button"
            className="boton"
            style={{ width: '100%' }}
            onClick={() => {
              setResult(defaultCookResult(recipe.ingredients.filter((ri) => isAvailable(pantry, ri.id))));
              setPhase('gastado');
            }}>
            ¡Lo he cocinado!
          </button>
        </>
      )}

      {recipe && phase === 'gastado' && (
        <>
          <p style={{ fontSize: 18, margin: '0 0 14px' }}>¿Cómo quedó la nevera? Toca para cambiarlo.</p>
          <div style={{ display: 'grid', gap: 8 }}>
            {Object.entries(result).map(([id, r]) => (
              <button
                key={id}
                type="button"
                onClick={() => setResult({ ...result, [id]: NEXT[r] })}
                style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', border: 'var(--trazo)', background: r === 'acabado' ? 'var(--nevera)' : r === 'poco' ? 'var(--maiz)' : 'var(--menta)', padding: '10px 14px', fontSize: 17, fontWeight: 600, cursor: 'pointer', textDecoration: r === 'acabado' ? 'line-through' : undefined }}>
                <span>{getIngredient(id)?.name ?? id}</span>
                <span className="nota" style={{ fontSize: 19, textDecoration: 'none' }}>{LABEL[r]}</span>
              </button>
            ))}
          </div>
          <button
            type="button"
            className="boton"
            style={{ width: '100%', marginTop: 20 }}
            onClick={() => {
              onCooked(recipe, result);
              setPhase('hecho');
            }}>
            Apuntado
          </button>
        </>
      )}

      {recipe && phase === 'hecho' && (
        <div style={{ textAlign: 'center', padding: '10px 0' }}>
          <p className="titulo" style={{ fontSize: 34, color: 'var(--tomate)', margin: '0 0 10px' }}>¡Prestó!</p>
          <p className="nota" style={{ fontSize: 24, margin: '0 0 20px' }}>{cookedLine(seed)}</p>
          <LogRecipe key={recipe.id} recipe={recipe} kcal={kcal?.perServing} macros={kcal?.macros} counting={counting} onLog={onLog} />
          <button type="button" className="boton boton--claro" onClick={close}>Volver a la cocina</button>
        </div>
      )}
    </Sheet>
  );
}

/** Recién cocinado: apuntarlo en "Mi día" con un toque. */
function LogRecipe({ recipe, kcal, macros, counting, onLog }: { recipe: Recipe; kcal?: number; macros?: [number, number, number]; counting: boolean; onLog: (entry: Omit<FoodEntry, 'id'>) => void }) {
  const [meal, setMeal] = useState<Meal>(() => mealAt());
  const [count, setCount] = useState(1);
  const [done, setDone] = useState(false);
  if (done) return <p role="status" style={{ margin: '0 0 20px', fontWeight: 700, color: ink }}>Apuntado en Mi día ({mealLabel(meal).toLowerCase()}).</p>;
  return (
    <section aria-label="Apuntar en Mi día" className="cartel" style={{ textAlign: 'left', margin: '0 0 20px' }}>
      <p style={{ margin: '0 0 10px', fontWeight: 800, color: ink }}>¿Lo apuntas en Mi día?</p>
      <div role="radiogroup" aria-label="Qué comida es" style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
        {MEALS.map((m) => <button key={m.id} type="button" role="radio" aria-checked={meal === m.id} onClick={() => setMeal(m.id)} className="ficha ficha--s">{m.label}</button>)}
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, margin: '12px 0' }}>
        <Stepper label="Raciones que te has comido" value={count} onChange={setCount} />
        <span style={{ fontWeight: 700, color: ink }}>{count > 1 ? 'raciones' : 'ración'}{counting && kcal !== undefined && ` · ${Math.round(kcal * count)} kcal`}</span>
      </div>
      <button type="button" className="boton boton--maiz" style={{ width: '100%' }}
        onClick={() => {
          onLog({ day: dayKey(), meal, name: recipe.title, emoji: recipe.emoji, detail: portionLabel('ración', count), recipeId: recipe.id, ...(kcal === undefined ? {} : { kcal: Math.round(kcal * count) }), ...(macros ? { macros: scaleMacros(macros, count) } : {}) });
          setDone(true);
        }}>
        Apuntarlo
      </button>
    </section>
  );
}
