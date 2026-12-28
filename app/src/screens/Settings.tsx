import { useState } from 'react';

import { Sheet } from '@/components/Sheet';
import { ALLERGENS, DIETS, toggle, UTENSILS } from '@/data/options';
import type { Body, Meal, Profile, QuizAnswers } from '@/data/types';
import { activityOf, estimateCalories, goalOf } from '@/lib/calories';

type Props = {
  open: boolean;
  onClose: () => void;
  profile: Profile;
  quiz: QuizAnswers | null;
  body: Body | null;
  onProfile: (p: Profile) => void;
  onClearBody: () => void;
  onRedoQuiz: () => void;
  /** Abre la calculadora para activarla o cambiar los datos. */
  onCalc: () => void;
  hasFoodLog: boolean;
  onClearFoodLog: () => void;
};

const label = { fontWeight: 800, margin: '18px 0 8px', color: 'var(--oliva-oscuro)' } as const;

/** Ajustes: lo que se puede cambiar cuando quieras. Dieta y alergias viven aquí y no en el cuestionario. */
export function Settings({ open, onClose, profile, quiz, body, onProfile, onClearBody, onRedoQuiz, onCalc, hasFoodLog, onClearFoodLog }: Props) {
  const [sure, setSure] = useState(false);
  const meals = (Array.isArray(quiz?.comidas) ? quiz.comidas : []) as Meal[];
  const calc = body ? estimateCalories(body, activityOf(String(quiz?.depFrec)), goalOf(quiz), meals.length ? meals : undefined) : null;
  return (
    <Sheet open={open} onClose={onClose} title="Ajustes">
      <label style={{ ...label, display: 'block', marginTop: 0 }}>
        Tu nombre
        <input value={profile.name} onChange={(e) => onProfile({ ...profile, name: e.target.value })} maxLength={30}
          className="campo" style={{ marginTop: 6 }} />
      </label>

      <p style={label}>Dieta</p>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        {DIETS.map((d) => <button key={d.id} type="button" aria-pressed={profile.diet === d.id} onClick={() => onProfile({ ...profile, diet: d.id })} className="ficha">{d.label}</button>)}
      </div>

      <p style={label}>Alergias o alimentos que no puedes comer</p>
      <p className="nota" style={{ margin: '-4px 0 8px', fontSize: 13 }}>Nunca te propondremos recetas con ellos. Si tienes una alergia grave, revisa siempre los ingredientes.</p>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        {ALLERGENS.map((a) => {
          const on = profile.allergens.includes(a.id);
          return <button key={a.id} type="button" aria-pressed={on} onClick={() => onProfile({ ...profile, allergens: toggle(profile.allergens, a.id) })} className="ficha">{a.label}</button>;
        })}
      </div>

      <p style={label}>Tu cocina</p>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        {UTENSILS.map((u) => {
          const on = profile.utensils.includes(u.id);
          return <button key={u.id} type="button" aria-pressed={on} onClick={() => onProfile({ ...profile, utensils: toggle(profile.utensils, u.id).length ? toggle(profile.utensils, u.id) : profile.utensils })} className="ficha">{u.label}</button>;
        })}
      </div>

      <p style={label}>Calorías</p>
      {calc ? (
        <>
          <p style={{ margin: '0 0 8px', fontWeight: 700, color: 'var(--oliva-oscuro)' }}>Unas {calc.target} kcal al día (estimación orientativa, no un consejo médico).</p>
          <button type="button" className="boton boton--claro" style={{ width: '100%', marginBottom: 10 }} onClick={onCalc}>Cambiar mis datos</button>
          <button type="button" className="boton boton--claro" style={{ width: '100%' }} onClick={onClearBody}>Borrar mis datos corporales</button>
        </>
      ) : (
        <button type="button" className="boton boton--claro" style={{ width: '100%' }} onClick={onCalc}>Activar la calculadora</button>
      )}

      {hasFoodLog && (
        <>
          <p style={label}>Lo que has comido</p>
          {/* No se puede deshacer, así que se pregunta una vez. */}
          <button type="button" className="boton boton--claro" style={{ width: '100%' }} onBlur={() => setSure(false)}
            onClick={() => { if (sure) onClearFoodLog(); setSure(!sure); }}>{sure ? 'Toca otra vez para borrarlo todo' : 'Borrar todo lo apuntado'}</button>
        </>
      )}

      <p style={label}>Cuestionario</p>
      <button type="button" className="boton boton--claro" style={{ width: '100%' }} onClick={onRedoQuiz}>{quiz ? 'Repetir el cuestionario' : 'Hacer el cuestionario'}</button>
    </Sheet>
  );
}
