import { useState } from 'react';

import { chipStyle, ink, inputStyle, kcalText } from '@/components/ui';
import type { Body, QuizAnswers } from '@/data/types';
import { activityOf, estimateCalories, goalOf, MIN_AGE, validBody, type Activity, type CalorieGoal } from '@/lib/calories';

const ACTIVITY: [Activity, string][] = [['nada', 'Casi nada'], ['poco', '1-2 días/semana'], ['medio', '3-4 días/semana'], ['mucho', '5 días o más']];
const GOAL: [CalorieGoal, string][] = [['mantener', 'Mantener'], ['bajar', 'Bajar algo de grasa'], ['subir', 'Ganar músculo o peso'], ['mejor', 'Solo comer mejor']];
const SEX: [Body['sex'], string][] = [['hombre', 'Hombre'], ['mujer', 'Mujer'], ['nd', 'Prefiero no decirlo']];

const label = { fontWeight: 800, margin: '18px 0 8px', color: ink } as const;

function Choice<T extends string>({ name, options, value, onChange }: { name: string; options: [T, string][]; value?: T; onChange: (v: T) => void }) {
  return (
    <>
      <p style={label}>{name}</p>
      <div role="radiogroup" aria-label={name} style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        {options.map(([v, text]) => <button key={v} type="button" role="radio" aria-checked={value === v} onClick={() => onChange(v)} style={chipStyle(value === v)}>{text}</button>)}
      </div>
    </>
  );
}

type Save = (body: Body, activity: Activity, goal: CalorieGoal) => void;

/** La calculadora en una sola pantalla: se activa o se corrige sin repetir el cuestionario. */
export function CalcForm({ body, quiz, onSave }: { body: Body | null; quiz: QuizAnswers | null; onSave: Save }) {
  const text = (n: unknown) => (typeof n === 'number' ? String(n) : '');
  const [age, setAge] = useState(text(body?.age ?? quiz?.calEdad));
  const [height, setHeight] = useState(text(body?.heightCm));
  const [weight, setWeight] = useState(text(body?.weightKg));
  const [sex, setSex] = useState<Body['sex'] | undefined>(body?.sex);
  const [activity, setActivity] = useState<Activity>(activityOf(String(quiz?.depFrec)));
  const [goal, setGoal] = useState<CalorieGoal>(goalOf(quiz));

  const num = (s: string) => (s.trim() ? Number(s.replace(',', '.')) : undefined);
  const draft = { age: num(age), heightCm: num(height), weightKg: num(weight), sex };
  const minor = draft.age !== undefined && age.length >= 2 && draft.age < MIN_AGE;
  const calc = estimateCalories(draft, activity, goal);
  const filled = draft.age !== undefined && draft.heightCm !== undefined && draft.weightKg !== undefined && sex !== undefined;

  const field = (name: string, unit: string, value: string, set: (v: string) => void) => (
    <label style={{ flex: 1, minWidth: 0, fontWeight: 800, color: ink }}>
      {name} <span className="nota" style={{ fontSize: 13 }}>({unit})</span>
      <input inputMode="decimal" value={value} onChange={(e) => set(e.target.value.replace(/[^\d.,]/g, '').slice(0, 5))} style={{ ...inputStyle, marginTop: 6 }} />
    </label>
  );

  return (
    <div>
      <p style={{ margin: '0 0 14px', fontSize: 16, lineHeight: 1.4 }}>Con esto calculamos una referencia diaria orientativa. Tus medidas se guardan con tu cuenta y puedes borrarlas cuando quieras en Ajustes.</p>
      <div style={{ display: 'flex', gap: 10 }}>
        {field('Edad', 'años', age, setAge)}
        {field('Altura', 'cm', height, setHeight)}
        {field('Peso', 'kg', weight, setWeight)}
      </div>
      {minor ? (
        <p role="alert" style={{ fontWeight: 600, color: ink, marginTop: 16 }}>Esta estimación no es adecuada para menores de 18 años, así que no la calculamos. Puedes seguir apuntando lo que comes, sin calorías.</p>
      ) : (
        <>
          <Choice name="Metabolismo de referencia" options={SEX} value={sex} onChange={setSex} />
          <Choice name="Deporte" options={ACTIVITY} value={activity} onChange={setActivity} />
          <Choice name="Objetivo" options={GOAL} value={goal} onChange={setGoal} />
          <div aria-live="polite" style={{ margin: '22px 0 14px', minHeight: 58 }}>
            {calc ? (
              <>
                <p style={{ margin: 0, fontSize: 30, fontWeight: 800, color: ink }}>{kcalText(calc.target)} kcal <span style={{ fontSize: 16 }}>al día</span></p>
                <p className="nota" style={{ margin: '2px 0 0', fontSize: 14 }}>
                  Tu gasto estimado ronda las {kcalText(calc.maintenance)} kcal.
                  {calc.raisedToMinimum && ' Hemos subido la referencia hasta un mínimo razonable.'}
                  {calc.noDeficit && ' Con tu altura y tu peso no te proponemos comer menos de lo que gastas. Si quieres cambiar de peso, consúltalo con un profesional.'}
                </p>
              </>
            ) : filled ? <p role="alert" style={{ margin: 0, fontWeight: 600, color: ink }}>Revisa los datos: la altura va en centímetros (120-230) y el peso en kilos (30-250).</p>
              : <p className="nota" style={{ margin: 0 }}>Rellena edad, altura, peso y metabolismo para ver tu referencia.</p>}
          </div>
          <button type="button" className="boton" style={{ width: '100%', opacity: calc ? 1 : 0.5 }} disabled={!calc} onClick={() => { if (validBody(draft)) onSave(draft, activity, goal); }}>Guardar</button>
        </>
      )}
      <p className="nota" style={{ fontSize: 13, margin: '14px 0 0' }}>Es una estimación general (fórmula de Mifflin-St Jeor), no un consejo médico ni una dieta.</p>
    </div>
  );
}
