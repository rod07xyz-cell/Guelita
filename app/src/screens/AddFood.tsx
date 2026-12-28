import { useMemo, useState } from 'react';

import { Stepper } from '@/components/Stepper';
import { RecipePicks } from '@/components/RecipePicks';
import { ink, line, linkStyle } from '@/components/ui';
import type { FoodEntry, Meal, PantryItem, Profile, Recipe } from '@/data/types';
import { useDictation } from '@/hooks/useDictation';
import { kcalOf, macrosOf, mealLabel, MEALS, parseEaten, portionLabel, recentFoods, type Said } from '@/lib/diary';

type NewEntry = Omit<FoodEntry, 'id'>;
/** Lo que se ha corregido a mano sobre lo que la app entendió. */
type Fix = { portion?: number; count?: number; kcal?: string; out?: boolean };

/** Apuntar lo comido: se dice o se escribe de corrido y la app lo separa y calcula. `counting`: si se enseñan calorías. */
export function AddFood({ day, meal: initialMeal, log, counting, pantry, profile, onAdd, onRecipe }: { pantry: PantryItem[]; profile: Profile; onRecipe: (r: Recipe) => void; day: string; meal: Meal; log: FoodEntry[]; counting: boolean; onAdd: (entries: NewEntry[]) => void }) {
  const [meal, setMeal] = useState(initialMeal);
  const [text, setText] = useState('');
  const [fixes, setFixes] = useState<Record<string, Fix>>({});
  const dict = useDictation((t) => setText((prev) => (prev ? `${prev}, ${t}` : t)));
  const recents = useMemo(() => recentFoods(log), [log]);

  // La clave es el texto y no la posición: al borrar una cosa, las correcciones de las demás no se mueven.
  const lines = useMemo(() => {
    const times: Record<string, number> = {};
    return parseEaten(text).map((said) => {
      times[said.raw] = (times[said.raw] ?? 0) + 1;
      return { key: `${said.raw}#${times[said.raw]}`, said };
    });
  }, [text]);
  const shown = lines.filter((l) => !fixes[l.key]?.out);
  const fix = (key: string, change: Fix) => setFixes((f) => ({ ...f, [key]: { ...f[key], ...change } }));

  const toEntry = (said: Said, f: Fix = {}): NewEntry => {
    const base = { day, meal };
    if (!said.food) {
      const typed = f.kcal?.trim() ? Number(f.kcal) : undefined;
      return { ...base, name: said.raw, emoji: '🍽️', ...(typed === undefined ? {} : { kcal: typed }) };
    }
    const portion = f.portion ?? said.portion;
    const count = f.count ?? said.count;
    const grams = f.portion === undefined ? said.grams : undefined;
    return {
      ...base, name: said.food.name, emoji: said.food.emoji, kcal: kcalOf(said.food, portion, count, grams), macros: macrosOf(said.food, portion, count, grams),
      detail: grams === undefined ? portionLabel(said.food.portions[portion].label, count) : `${Math.round(grams)} g`,
      ...(said.food.recipeId ? { recipeId: said.food.recipeId } : { foodId: said.food.id }),
    };
  };
  const total = shown.reduce((s, l) => s + (toEntry(l.said, fixes[l.key]).kcal ?? 0), 0);

  return (
    <div>
      <div role="radiogroup" aria-label="Qué comida es" style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 14 }}>
        {MEALS.map((m) => <button key={m.id} type="button" role="radio" aria-checked={meal === m.id} onClick={() => setMeal(m.id)} className="ficha ficha--s">{m.label}</button>)}
      </div>

      <div style={{ display: 'flex', gap: 10, alignItems: 'stretch' }}>
        <textarea value={text} onChange={(e) => setText(e.target.value)} rows={3} aria-label="Lo que has comido" placeholder="Dos huevos, una tostada y un café con leche" className="campo" style={{ flex: 1, resize: 'none' }} />
        {dict.supported && (
          <button type="button" onClick={dict.listening ? dict.stop : dict.start} aria-label={dict.listening ? 'Parar de escuchar' : 'Dictar lo que has comido'}
            className={dict.listening ? 'boton' : 'boton boton--maiz'} style={{ flex: '0 0 82px', height: 'auto', fontSize: 15, padding: 0 }}>
            {dict.listening ? 'parar' : 'hablar'}
          </button>
        )}
      </div>
      {dict.error && <p role="alert" className="nota" style={{ fontSize: 15, margin: '8px 0 0' }}>{dict.error}</p>}

      {shown.length > 0 && (
        <ul style={{ listStyle: 'none', margin: '16px 0 0', padding: 0 }}>
          {shown.map(({ key, said }) => {
            const f = fixes[key] ?? {};
            const entry = toEntry(said, f);
            const usesGrams = said.grams !== undefined && f.portion === undefined && Boolean(said.food);
            return (
              <li key={key} style={{ borderTop: line, padding: '12px 0' }}>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
                  <span style={{ flex: 1, fontSize: 17, fontWeight: 800, color: ink }}>{entry.name}</span>
                  {counting && entry.kcal !== undefined && <span style={{ fontWeight: 800, color: ink, whiteSpace: 'nowrap' }}>{entry.kcal} kcal</span>}
                  <button type="button" aria-label={`Quitar ${entry.name}`} onClick={() => fix(key, { out: true })} style={{ ...linkStyle, padding: '6px 4px', fontSize: 14 }}>quitar</button>
                </div>
                {said.food ? (
                  <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginTop: 8 }}>
                    {usesGrams
                      ? <span className="ficha ficha--on" style={{ display: 'inline-flex', alignItems: 'center' }}>{Math.round(said.grams!)} g</span>
                      : <Stepper label={`Cantidad de ${entry.name}`} value={f.count ?? said.count} onChange={(count) => fix(key, { count })} />}
                    {said.food.portions.map((p, i) => {
                      const on = !usesGrams && (f.portion ?? said.portion) === i;
                      return <button key={p.label} type="button" aria-pressed={on} onClick={() => fix(key, { portion: i })} className="ficha ficha--s">{p.label}</button>;
                    })}
                  </div>
                ) : (
                  <>
                    <p className="nota" style={{ margin: '2px 0 0', fontSize: 14 }}>No lo conozco, pero lo apunto igual.</p>
                    {counting && (
                      <label style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 8, fontWeight: 700, color: ink }}>
                        <input inputMode="numeric" value={f.kcal ?? ''} onChange={(e) => fix(key, { kcal: e.target.value.replace(/\D/g, '').slice(0, 4) })} className="campo" style={{ width: 96 }} />
                        kcal, si las sabes
                      </label>
                    )}
                  </>
                )}
              </li>
            );
          })}
        </ul>
      )}

      {shown.length === 0 && (
        <div style={{ marginTop: 24 }}>
          <RecipePicks key={meal} day={day} meal={meal} pantry={pantry} profile={profile} counting={counting} title={`Recetas para ${meal === 'desayuno' || meal === 'snack' ? 'el' : 'la'} ${mealLabel(meal).toLowerCase()}`} onAdd={onAdd} onRecipe={onRecipe} />
        </div>
      )}

      {shown.length > 0 && (
      <button type="button" className="boton" style={{ width: '100%', margin: '18px 0 0' }}
        onClick={() => onAdd(shown.map((l) => toEntry(l.said, fixes[l.key])))}>
        {counting && total > 0 ? `Apuntar ${total} kcal` : 'Apuntar'}
      </button>
      )}

      {shown.length === 0 && recents.length > 0 && (
        <>
          <h3 className="titulo" style={{ fontSize: 21, margin: '0 0 6px', color: ink }}>Lo último que apuntaste</h3>
          <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
            {recents.map((e) => (
              <li key={e.id} style={{ borderTop: line }}>
                <button type="button" onClick={() => { const { id: _id, ...rest } = e; onAdd([{ ...rest, day, meal }]); }}
                  style={{ display: 'flex', width: '100%', gap: 8, padding: '13px 0', background: 'none', border: 0, textAlign: 'left', cursor: 'pointer', color: ink, fontSize: 16 }}>
                  <span style={{ flex: 1 }}><b>{e.name}</b>{e.detail && <span className="nota" style={{ fontSize: 14 }}> · {e.detail}</span>}</span>
                  <span style={{ fontWeight: 800, color: 'var(--oliva)', whiteSpace: 'nowrap' }}>{counting && e.kcal !== undefined ? `${e.kcal} kcal  +` : '+'}</span>
                </button>
              </li>
            ))}
          </ul>
        </>
      )}

    </div>
  );
}
