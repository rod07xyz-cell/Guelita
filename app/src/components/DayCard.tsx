import type { CSSProperties } from 'react';

import type { FoodEntry } from '@/data/types';
import { dayKey, dayTotal } from '@/lib/diary';

import { Esfera } from './Bascula';
import { kcalText } from './ui';

/** Resumen de hoy en la pantalla principal. Tocar la tarjeta abre "Mi día". */
export function DayCard({ log, target, onOpen, onAdd }: { log: FoodEntry[]; target: number | null; onOpen: () => void; onAdd: () => void }) {
  const { kcal, entries } = dayTotal(log, dayKey());
  return (
    <section aria-label="Mi día" className="muesca pared-oliva" style={{ '--e': '14px', display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20, padding: '14px 16px', color: '#FFF8EC' } as CSSProperties}>
      <button type="button" aria-label="Mi día" onClick={onOpen} style={{ flex: 1, minWidth: 0, display: 'flex', alignItems: 'center', gap: 12, background: 'none', border: 0, padding: 0, textAlign: 'left', cursor: 'pointer', color: 'inherit' }}>
        {target && <Esfera kcal={kcal} target={target} size={62} small />}
        <span>
          <span className="titulo" style={{ display: 'block', fontSize: 21 }}>Mi día</span>
          <span style={{ display: 'block', marginTop: 3, fontSize: 14, fontWeight: 600, lineHeight: 1.3 }}>
            {target ? `${kcalText(kcal)} de unas ${kcalText(target)} kcal` : entries ? `${entries} ${entries === 1 ? 'cosa apuntada' : 'cosas apuntadas'} hoy` : 'Lleva la cuenta de lo que comes'}
          </span>
        </span>
      </button>
      <button type="button" className="boton" style={{ minHeight: 50, padding: '0 18px', fontSize: 16 }} onClick={onAdd}>Apuntar</button>
    </section>
  );
}
