import { useState, type CSSProperties } from 'react';

import { getIngredient } from '@/data/ingredients';
import type { FoodEntry, Meal, PantryItem, Profile, Recipe } from '@/data/types';
import { mealPicks, portionLabel } from '@/lib/diary';
import { recipePhotos } from '@/lib/foodPhoto';
import { recipeKcal } from '@/lib/kcal';

import { ink } from './ui';

/** Foto del plato; si aún no la tiene, sus ingredientes sobre la madera de la despensa. */
function Dish({ recipe }: { recipe: Recipe }) {
  if (recipe.image) return <img src={recipe.image} alt="" loading="lazy" width={800} height={500} style={{ display: 'block', width: '100%', height: '100%', objectFit: 'cover' }} />;
  return (
    <span className="madera-oliva" style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'center', width: '100%', height: '100%', padding: '0 10px 12px', boxShadow: 'inset 0 -26px 0 rgba(20,24,10,.28), inset 0 18px 30px rgba(20,24,10,.35)' }}>
      {recipePhotos(recipe).map((src, i) => <img key={src} src={src} alt="" loading="lazy" style={{ width: '42%', height: 92, objectFit: 'contain', objectPosition: 'bottom', marginLeft: i ? -14 : 0, filter: 'drop-shadow(0 4px 4px rgba(15,18,8,.55))' }} />)}
    </span>
  );
}

type Props = {
  day: string;
  meal: Meal;
  pantry: PantryItem[];
  profile: Profile;
  counting: boolean;
  title: string;
  onAdd: (entries: Omit<FoodEntry, 'id'>[]) => void;
  onRecipe: (r: Recipe) => void;
};

/** Recetas recomendadas para una comida: se abren para cocinarlas o se apuntan directamente. */
export function RecipePicks({ day, meal, pantry, profile, counting, title, onAdd, onRecipe }: Props) {
  /** Ya apuntadas desde aquí: el botón lo confirma y evita apuntarlas dos veces sin querer. */
  const [added, setAdded] = useState<string[]>([]);
  const picks = mealPicks(meal, pantry, profile);
  if (picks.length === 0) return null;
  return (
    <section aria-label={title} style={{ marginBottom: 26 }}>
      <h3 className="titulo" style={{ fontSize: 21, color: ink, marginBottom: 12 }}>{title}</h3>
      <ul style={{ listStyle: 'none', display: 'flex', gap: 14, margin: '0 -20px', padding: '0 20px 4px', overflowX: 'auto', scrollSnapType: 'x proximity', scrollPaddingLeft: 20, scrollbarWidth: 'none' }}>
        {picks.map(({ recipe, missing }) => {
          const estimate = recipeKcal(recipe);
          const kcal = estimate?.perServing;
          const key = `${day}-${meal}-${recipe.id}`;
          const done = added.includes(key);
          return (
            <li key={recipe.id} style={{ flex: '0 0 218px', scrollSnapAlign: 'start', display: 'flex', flexDirection: 'column' }}>
              <button type="button" onClick={() => onRecipe(recipe)} aria-label={`Ver la receta: ${recipe.title}`} style={{ display: 'flex', flexDirection: 'column', flex: 1, background: 'none', border: 0, padding: 0, textAlign: 'left', cursor: 'pointer', color: ink }}>
                <span className="muesca" style={{ '--e': '14px', display: 'block', width: '100%', height: 138 } as CSSProperties}><Dish recipe={recipe} /></span>
                <span className="titulo" style={{ display: 'block', fontSize: 17, lineHeight: 1.18, margin: '10px 0 4px' }}>{recipe.title}</span>
                <span style={{ display: 'block', fontSize: 14, fontWeight: 600, marginBottom: 10 }}>
                  {recipe.minutes} min{counting && kcal !== undefined && `, ${kcal} kcal`}.{' '}
                  {missing.length === 0 ? 'Lo tienes todo.' : missing.length <= 2 ? `Falta ${missing.map((m) => (getIngredient(m)?.name ?? m).toLowerCase()).join(' y ')}.` : `Faltan ${missing.length} cosas.`}
                </span>
              </button>
              <button type="button" className={done ? 'ficha' : 'boton boton--maiz'} style={{ width: '100%', minHeight: 48, padding: 0, fontSize: 15 }} disabled={done} aria-label={done ? `${recipe.title}, apuntada` : `Apuntar ${recipe.title}`}
                onClick={() => {
                  setAdded((a) => [...a, key]);
                  onAdd([{ day, meal, name: recipe.title, emoji: recipe.emoji, detail: portionLabel('ración', 1), recipeId: recipe.id, ...(estimate ? { kcal: estimate.perServing, macros: estimate.macros } : {}) }]);
                }}>
                {done ? 'Apuntada' : 'Apuntar directamente'}
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
