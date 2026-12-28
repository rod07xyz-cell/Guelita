import type { FoodEntry } from '@/data/types';
import { dayKey, dayTotal } from '@/lib/diary';

import { DayMeter } from './DayMeter';
import { ink, kcalText } from './ui';

/** Resumen de hoy en la pantalla principal. Tocar la tarjeta abre "Mi día". */
export function DayCard({ log, target, onOpen, onAdd }: { log: FoodEntry[]; target: number | null; onOpen: () => void; onAdd: () => void }) {
  const { kcal, entries } = dayTotal(log, dayKey());
  return (
    <section aria-label="Mi día" className="cartel" style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 20, padding: '12px 14px' }}>
      <button type="button" onClick={onOpen} style={{ flex: 1, minWidth: 0, background: 'none', border: 0, padding: 0, textAlign: 'left', cursor: 'pointer', color: ink }}>
        <span className="titulo" style={{ display: 'block', fontSize: 18 }}>Mi día</span>
        <span className="nota" style={{ display: 'block', margin: '3px 0 0', fontSize: 14 }}>
          {target ? `${kcalText(kcal)} de unas ${kcalText(target)} kcal` : entries ? `${entries} ${entries === 1 ? 'cosa apuntada' : 'cosas apuntadas'} hoy` : 'Lleva la cuenta de lo que comes'}
        </span>
        {target && <span style={{ display: 'block', marginTop: 8 }}><DayMeter kcal={kcal} target={target} /></span>}
      </button>
      <button type="button" className="boton boton--claro" style={{ minHeight: 48, fontSize: 16 }} onClick={onAdd}>Apuntar</button>
    </section>
  );
}
