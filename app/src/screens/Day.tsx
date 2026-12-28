import { useEffect, useRef, useState } from 'react';

import { DayMeter } from '@/components/DayMeter';
import { Sheet } from '@/components/Sheet';
import { ink, kcalText, line, linkStyle } from '@/components/ui';
import { WeekBars } from '@/components/WeekBars';
import type { Body, FoodEntry, Meal, QuizAnswers } from '@/data/types';
import type { Activity, CalorieGoal } from '@/lib/calories';
import { dailyTarget, dayKey, dayLabel, dayTotal, mealAt, mealLabel, MEALS, shiftDay, weekAverage } from '@/lib/diary';

import { AddFood } from './AddFood';
import { CalcForm } from './CalcForm';

export type DayView = 'dia' | 'apuntar' | 'calculadora';
type Props = {
  open: boolean;
  /** Pantalla con la que se abre. */
  start: DayView;
  onClose: () => void;
  body: Body | null;
  quiz: QuizAnswers | null;
  log: FoodEntry[];
  onAdd: (entries: Omit<FoodEntry, 'id'>[]) => void;
  onRemove: (id: string) => void;
  onBody: (body: Body, activity: Activity, goal: CalorieGoal) => void;
};

/**
 * Mi día: qué has comido y, si has activado la calculadora, cuánto suma frente a tu referencia.
 * Tono neutro a propósito: no hay rojos, rachas ni avisos por pasarse o quedarse corto.
 */
export function Day({ open, ...rest }: Props) {
  // Lo de dentro se monta al abrir, así siempre empieza en hoy y en la pantalla pedida.
  const [view, setView] = useState<DayView>(rest.start);
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) setView(rest.start);
  }
  const title = view === 'apuntar' ? '¿Qué has comido?' : view === 'calculadora' ? 'Tu referencia diaria' : 'Mi día';
  return (
    <Sheet open={open} onClose={rest.onClose} title={title}>
      <Content {...rest} view={view} setView={setView} />
    </Sheet>
  );
}

function Content({ body, quiz, log, onAdd, onRemove, onBody, view, setView }: Omit<Props, 'open' | 'start' | 'onClose'> & { view: DayView; setView: (v: DayView) => void }) {
  const [day, setDay] = useState(() => dayKey());
  const [meal, setMeal] = useState<Meal>(() => mealAt());
  const top = useRef<HTMLDivElement>(null);
  useEffect(() => { top.current?.closest('[role="dialog"]')?.scrollTo(0, 0); }, [view]);

  const calc = dailyTarget(body, quiz);
  const today = dayKey();
  const total = dayTotal(log, day);
  const average = weekAverage(log, day, today);
  const back = <button type="button" onClick={() => setView('dia')} style={{ ...linkStyle, margin: '-10px 0 8px' }}>Volver a mi día</button>;

  if (view === 'apuntar') {
    return (
      <div ref={top}>
        {back}
        {day !== today && <p className="nota" style={{ margin: '0 0 10px' }}>Se apunta en: {dayLabel(day, today)}</p>}
        <AddFood day={day} meal={meal} log={log} counting={Boolean(calc)} onAdd={(entries) => { onAdd(entries); setView('dia'); }} />
      </div>
    );
  }
  if (view === 'calculadora') {
    return (
      <div ref={top}>
        {back}
        <CalcForm body={body} quiz={quiz} onSave={(...args) => { onBody(...args); setView('dia'); }} />
      </div>
    );
  }

  const left = calc ? calc.target - total.kcal : 0;
  const arrow = { ...linkStyle, textDecoration: 'none', fontSize: 26, lineHeight: 1, width: 44, height: 44, padding: 0 } as const;
  return (
    <div ref={top}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', margin: '0 -8px 12px' }}>
        <button type="button" aria-label="Día anterior" onClick={() => setDay(shiftDay(day, -1))} style={arrow}>‹</button>
        <span aria-live="polite" style={{ fontSize: 17, fontWeight: 800, color: ink }}>{dayLabel(day, today)}</span>
        <button type="button" aria-label="Día siguiente" disabled={day >= today} onClick={() => setDay(shiftDay(day, 1))} style={{ ...arrow, opacity: day >= today ? 0.25 : 1 }}>›</button>
      </div>

      {calc ? (
        <section aria-label="Calorías del día" style={{ marginBottom: 20 }}>
          <p style={{ margin: '0 0 10px', color: ink }}>
            <span style={{ fontSize: 40, fontWeight: 800, lineHeight: 1 }}>{kcalText(total.kcal)}</span>
            <span style={{ fontSize: 16, fontWeight: 700 }}> de unas {kcalText(calc.target)} kcal</span>
          </p>
          <DayMeter kcal={total.kcal} target={calc.target} />
          <p className="nota" style={{ margin: '10px 0 0', fontSize: 15 }}>
            {total.entries === 0 ? 'Aún no hay nada apuntado.'
              : left > 0 ? `Quedan unas ${kcalText(left)} kcal hasta tu referencia.`
                : 'Has llegado a tu referencia. Es orientativa: si tienes hambre, come.'}
            {total.unknown > 0 && ` Hay ${total.unknown} ${total.unknown === 1 ? 'cosa' : 'cosas'} sin calorías que no ${total.unknown === 1 ? 'está sumada' : 'están sumadas'}.`}
          </p>
        </section>
      ) : (
        <section className="cartel" style={{ marginBottom: 20 }}>
          <p style={{ margin: '0 0 4px', fontWeight: 600, lineHeight: 1.4 }}>Apunta lo que comes. Si además quieres ver calorías, activa la calculadora.</p>
          <button type="button" onClick={() => setView('calculadora')} style={{ ...linkStyle, paddingLeft: 0 }}>Activar la calculadora</button>
        </section>
      )}

      {MEALS.map((m) => {
        const entries = log.filter((e) => e.day === day && e.meal === m.id);
        const sum = dayTotal(log, day, m.id).kcal;
        const reference = calc?.perMeal[m.id];
        return (
          <section key={m.id} aria-label={m.label} style={{ borderTop: line, padding: '12px 0' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <h3 className="titulo" style={{ fontSize: 19, color: ink }}>{m.label}</h3>
              {calc && <span className="nota" style={{ flex: 1, fontSize: 14 }}>{sum > 0 ? `${kcalText(sum)} kcal` : `orientativo ${kcalText(reference ?? 0)} kcal`}</span>}
              <button type="button" aria-label={`Apuntar en ${mealLabel(m.id)}`} onClick={() => { setMeal(m.id); setView('apuntar'); }} style={{ ...linkStyle, marginLeft: 'auto' }}>Apuntar</button>
            </div>
            {entries.length > 0 && (
              <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
                {entries.map((e) => (
                  <li key={e.id} style={{ display: 'flex', alignItems: 'baseline', gap: 8, fontSize: 16, color: ink }}>
                    <span style={{ flex: 1 }}>{e.name}{e.detail && <span className="nota" style={{ fontSize: 14 }}> · {e.detail}</span>}</span>
                    {calc && <span style={{ fontWeight: 700, whiteSpace: 'nowrap' }}>{e.kcal === undefined ? 'sin kcal' : `${kcalText(e.kcal)} kcal`}</span>}
                    <button type="button" aria-label={`Borrar ${e.name}`} onClick={() => onRemove(e.id)} style={{ ...linkStyle, fontSize: 14, padding: '8px 2px' }}>borrar</button>
                  </li>
                ))}
              </ul>
            )}
          </section>
        );
      })}

      {calc && (
        <section aria-label="Tu semana" style={{ borderTop: line, paddingTop: 16 }}>
          <h3 className="titulo" style={{ fontSize: 19, color: ink }}>Tu semana</h3>
          <p className="nota" style={{ margin: '4px 0 12px', fontSize: 14 }}>
            {average === null ? 'La media sale cuando haya algún día completo apuntado.' : `Media de los días apuntados: ${kcalText(average)} kcal.`} La línea es tu referencia.
          </p>
          <WeekBars log={log} day={day} target={calc.target} onDay={setDay} />
          <button type="button" onClick={() => setView('calculadora')} style={{ ...linkStyle, paddingLeft: 0, marginTop: 10 }}>Cambiar mis datos</button>
        </section>
      )}
      {calc && <p className="nota" style={{ fontSize: 13, margin: '6px 0 0' }}>Calorías aproximadas, no son un consejo médico ni una dieta. Si contar te agobia, puedes borrar tus datos en Ajustes y seguir apuntando sin números.</p>}
    </div>
  );
}
