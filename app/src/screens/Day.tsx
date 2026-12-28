import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';

import { Bascula } from '@/components/Bascula';
import { Desglose } from '@/components/Desglose';
import { RecipePicks } from '@/components/RecipePicks';
import { Sheet } from '@/components/Sheet';
import { ink, kcalText, linkStyle } from '@/components/ui';
import { WeekBars } from '@/components/WeekBars';
import type { Body, FoodEntry, Meal, PantryItem, Profile, QuizAnswers, Recipe } from '@/data/types';
import type { Activity, CalorieGoal } from '@/lib/calories';
import { entryPhoto } from '@/lib/foodPhoto';
import { dailyTarget, dayKey, dayLabel, dayTotal, mealAt, mealLabel, MEALS, mealTotals, shiftDay, weekAverage } from '@/lib/diary';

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
  pantry: PantryItem[];
  profile: Profile;
  onRecipe: (r: Recipe) => void;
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

function Content({ body, quiz, log, pantry, profile, onRecipe, onAdd, onRemove, onBody, view, setView }: Omit<Props, 'open' | 'start' | 'onClose'> & { view: DayView; setView: (v: DayView) => void }) {
  const [day, setDay] = useState(() => dayKey());
  const [meal, setMeal] = useState<Meal>(() => mealAt());
  const top = useRef<HTMLDivElement>(null);
  /** Comida que se está viendo en la báscula; null: el día entero. */
  const [focus, setFocus] = useState<Meal | null>(null);
  const [drop, setDrop] = useState<{ id: number; kcal: number } | null>(null);
  const goTo = (d: string) => { setDay(d); setFocus(null); setDrop(null); };

  /** Apunta y lo pesa: el número cae al plato y la aguja sube. */
  const addAndWeigh = (entries: Omit<FoodEntry, 'id'>[]) => {
    onAdd(entries);
    setFocus(null);
    const kcal = entries.reduce((s, e) => s + (e.kcal ?? 0), 0);
    if (kcal > 0) setDrop({ id: Date.now(), kcal });
    top.current?.closest('[role="dialog"]')?.scrollTo({ top: 0, behavior: 'smooth' });
  };
  useEffect(() => { top.current?.closest('[role="dialog"]')?.scrollTo(0, 0); }, [view]);

  const calc = dailyTarget(body, quiz);
  const today = dayKey();
  const total = dayTotal(log, day);
  const totals = mealTotals(log, day);
  const average = weekAverage(log, day, today);
  const back = <button type="button" onClick={() => setView('dia')} style={{ ...linkStyle, margin: '-10px 0 4px', paddingLeft: 0 }}>Volver a mi día</button>;

  if (view === 'apuntar') {
    return (
      <div ref={top}>
        {back}
        {day !== today && <p className="nota" style={{ margin: '0 0 10px' }}>Se apunta en: {dayLabel(day, today)}</p>}
        <AddFood day={day} meal={meal} log={log} pantry={pantry} profile={profile} onRecipe={onRecipe} counting={Boolean(calc)} onAdd={(entries) => { addAndWeigh(entries); setView('dia'); }} />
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
  const entriesOfDay = log.filter((e) => e.day === day);
  const arrow = { background: 'none', border: 0, color: 'inherit', cursor: 'pointer', fontSize: 30, lineHeight: 1, width: 48, height: 44, padding: 0 } as const;
  const now = mealAt();
  return (
    <div ref={top}>
      {/* La pared oliva sigue desde la cabecera: la báscula está apoyada en la encimera, donde empieza la cal crema. */}
      <div className="pared-oliva" style={{ margin: '-18px -20px 24px', padding: '0 20px 14px', color: '#FFF8EC', borderBottom: '7px solid #D8C6A2', position: 'relative', zIndex: 2 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', margin: '0 -12px 4px' }}>
          <button type="button" aria-label="Día anterior" onClick={() => goTo(shiftDay(day, -1))} style={arrow}>‹</button>
          <span aria-live="polite" style={{ fontSize: 17, fontWeight: 800 }}>{dayLabel(day, today)}</span>
          <button type="button" aria-label="Día siguiente" disabled={day >= today} onClick={() => goTo(shiftDay(day, 1))} style={{ ...arrow, opacity: day >= today ? 0.3 : 1 }}>›</button>
        </div>
        {calc ? (
          <section aria-label="Calorías del día">
            {/* Deslizar la báscula cambia de día, como pasar una hoja. */}
            <motion.div key={day} drag="x" dragConstraints={{ left: 0, right: 0 }} dragElastic={0.35} style={{ touchAction: 'pan-y' }}
              onDragEnd={(_, info) => {
                if (info.offset.x > 70) goTo(shiftDay(day, -1));
                else if (info.offset.x < -70 && day < today) goTo(shiftDay(day, 1));
              }}>
              <Bascula kcal={focus ? totals[focus] : total.kcal} unit={focus ? mealLabel(focus).toLowerCase() : 'kcal'} target={calc.target} drop={drop} />
            </motion.div>
            <Desglose log={log} day={day} totals={totals} target={calc.target} focus={focus} onFocus={setFocus} />
            {(left <= 0 || total.unknown > 0) && (
              <p style={{ margin: '6px 0 0', fontSize: 15, fontWeight: 500, lineHeight: 1.35 }}>
                {left <= 0 && 'Has llegado a tu referencia. Es orientativa: si tienes hambre, come. '}
                {total.unknown > 0 && `Hay ${total.unknown} ${total.unknown === 1 ? 'cosa' : 'cosas'} sin calorías que no ${total.unknown === 1 ? 'está sumada' : 'están sumadas'}.`}
              </p>
            )}
          </section>
        ) : (
          <section style={{ padding: '6px 0 8px' }}>
            <p style={{ margin: '0 0 14px', fontSize: 17, fontWeight: 600, lineHeight: 1.4 }}>Apunta lo que comes. Si además quieres ver calorías, activa la calculadora.</p>
            <button type="button" className="boton boton--claro" onClick={() => setView('calculadora')}>Activar la calculadora</button>
          </section>
        )}
      </div>

      <button type="button" className="boton" style={{ width: '100%', marginBottom: 28 }} onClick={() => { setMeal(now); setView('apuntar'); }}>Apuntar lo que he comido</button>

      {day === today && (
        <RecipePicks day={day} meal={now} pantry={pantry} profile={profile} counting={Boolean(calc)} onAdd={addAndWeigh} onRecipe={onRecipe}
          title={now === 'desayuno' ? 'Para desayunar hoy' : now === 'comida' ? 'Para comer hoy' : now === 'cena' ? 'Para cenar hoy' : 'Para picar algo'} />
      )}

      {MEALS.map((m) => {
        const entries = entriesOfDay.filter((e) => e.meal === m.id);
        const sum = dayTotal(log, day, m.id).kcal;
        const reference = calc?.perMeal[m.id];
        return (
          <section key={m.id} aria-label={m.label} style={{ marginBottom: 20 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, paddingBottom: 8, borderBottom: '3px solid var(--oliva-oscuro)' }}>
              <h3 className="titulo" style={{ fontSize: 21, color: ink }}>{m.label}</h3>
              {calc && <span style={{ fontSize: 14, fontWeight: 600, color: ink }}>{sum > 0 ? `${kcalText(sum)} kcal` : `unas ${kcalText(reference ?? 0)} kcal`}</span>}
              <button type="button" className="ficha ficha--s" aria-label={`Apuntar en ${mealLabel(m.id)}`} onClick={() => { setMeal(m.id); setView('apuntar'); }} style={{ marginLeft: 'auto' }}>Apuntar</button>
            </div>
            <ul style={{ listStyle: 'none', margin: '6px 0 0', padding: 0 }}>
              <AnimatePresence initial={false}>
                {entries.map((e) => {
                  const src = entryPhoto(e);
                  return (
                    <motion.li key={e.id} initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0, x: 60 }} transition={{ duration: 0.25 }} style={{ overflow: 'hidden', color: ink }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12, minHeight: 58 }}>
                      <span aria-hidden style={{ flex: '0 0 48px', height: 46 }}>{src && <img src={src} alt="" style={{ width: 48, height: 46, objectFit: 'contain', filter: 'drop-shadow(0 2px 2px rgba(35,39,26,.35))' }} />}</span>
                      <span style={{ flex: 1, minWidth: 0, fontSize: 16, fontWeight: 700, lineHeight: 1.25 }}>{e.name}{e.detail && <span style={{ display: 'block', fontSize: 14, fontWeight: 600, opacity: 0.85 }}>{e.detail}</span>}</span>
                      {calc && <span style={{ fontWeight: 800, whiteSpace: 'nowrap' }}>{e.kcal === undefined ? 'sin kcal' : kcalText(e.kcal)}</span>}
                      <button type="button" aria-label={`Borrar ${e.name}`} onClick={() => onRemove(e.id)} style={{ background: 'none', border: 0, width: 36, height: 44, padding: 0, marginRight: -8, fontSize: 22, lineHeight: 1, color: ink, opacity: 0.7, cursor: 'pointer' }}>×</button>
                      </div>
                    </motion.li>
                  );
                })}
              </AnimatePresence>
            </ul>
          </section>
        );
      })}

      {calc && (
        <section aria-label="Tu semana" style={{ paddingTop: 8 }}>
          <h3 className="titulo" style={{ fontSize: 21, color: ink }}>Tu semana</h3>
          <p className="nota" style={{ margin: '4px 0 12px', fontSize: 14 }}>
            {average === null ? 'La media sale cuando haya algún día completo apuntado.' : `Media de los días apuntados: ${kcalText(average)} kcal.`} La línea es tu referencia.
          </p>
          <WeekBars log={log} day={day} target={calc.target} onDay={(d) => { goTo(d); top.current?.closest('[role="dialog"]')?.scrollTo({ top: 0, behavior: 'smooth' }); }} />
          <button type="button" onClick={() => setView('calculadora')} style={{ ...linkStyle, paddingLeft: 0, marginTop: 10 }}>Cambiar mis datos</button>
        </section>
      )}
      {calc && <p className="nota" style={{ fontSize: 13, margin: '6px 0 0' }}>Calorías aproximadas, no son un consejo médico ni una dieta. Si contar te agobia, puedes borrar tus datos en Ajustes y seguir apuntando sin números.</p>}
    </div>
  );
}
