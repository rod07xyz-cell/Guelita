import type { FoodEntry } from '@/data/types';
import { dayDate, dayKey, dayLabel, dayTotal, weekOf } from '@/lib/diary';

import { ink, kcalText } from './ui';

const LETTERS = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];
const HEIGHT = 96;

/** La semana en siete barras con la referencia como línea. Tocar una barra lleva a ese día. */
export function WeekBars({ log, day, target, onDay }: { log: FoodEntry[]; day: string; target: number; onDay: (day: string) => void }) {
  const today = dayKey();
  const days = weekOf(day).map((d) => ({ d, ...dayTotal(log, d) }));
  const top = Math.max(target * 1.15, ...days.map((x) => x.kcal));
  return (
    <div style={{ position: 'relative' }}>
      <div aria-hidden style={{ position: 'absolute', left: 0, right: 0, top: 18 + HEIGHT * (1 - target / top), borderTop: '1px dashed rgba(60,68,30,0.55)' }} />
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)' }}>
        {days.map(({ d, kcal, entries }, i) => {
          const future = d > today;
          const on = d === day;
          return (
            <button key={d} type="button" disabled={future} aria-current={on ? 'date' : undefined} onClick={() => onDay(d)}
              aria-label={`${dayLabel(d)}: ${kcal ? `${kcal} kcal` : entries ? 'apuntado, sin calorías' : future ? 'aún no ha llegado' : 'nada apuntado'}`}
              style={{ background: 'none', border: 0, padding: 0, cursor: future ? 'default' : 'pointer', textAlign: 'center', color: ink, opacity: future ? 0.45 : 1 }}>
              <span style={{ display: 'block', height: 18, fontSize: 11, fontWeight: 700 }}>{kcal ? kcalText(kcal) : ''}</span>
              <span style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'center', height: HEIGHT, borderBottom: '1px solid rgba(60,68,30,0.35)' }}>
                <span style={{ width: 20, height: kcal ? Math.max(3, (kcal / top) * HEIGHT) : 0, borderRadius: '4px 4px 0 0', background: on ? 'var(--oliva)' : '#A3AB7E' }} />
              </span>
              <span style={{ display: 'inline-block', marginTop: 6, padding: '3px 8px', borderRadius: 999, fontSize: 13, fontWeight: 800, background: on ? 'var(--oliva)' : 'transparent', color: on ? 'var(--crema)' : ink }}>
                {LETTERS[i]} {dayDate(d).getDate()}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
