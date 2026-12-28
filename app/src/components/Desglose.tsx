import { motion, useReducedMotion } from 'motion/react';
import { useState } from 'react';

import type { FoodEntry, Meal } from '@/data/types';
import { macroShares, MEALS } from '@/lib/diary';

import { kcalText } from './ui';

type Props = { log: FoodEntry[]; day: string; totals: Record<Meal, number>; target: number; focus: Meal | null; onFocus: (m: Meal | null) => void };

const GROOVE = { background: 'rgba(15,18,6,0.5)', boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.45)' } as const;

/**
 * Bajo la báscula: barra de progreso con su porcentaje y el desglose por comidas o por macros.
 * Al tocar una comida, la báscula pesa solo esa y los macros son los suyos; al volver a tocarla, el día entero.
 */
export function Desglose({ log, day, totals, target, focus, onFocus }: Props) {
  const reduce = useReducedMotion();
  const [open, setOpen] = useState(false);
  const sum = MEALS.reduce((s, m) => s + totals[m.id], 0);
  const full = Math.max(sum, target);
  const percent = Math.round((sum / target) * 100);
  const move = reduce ? { duration: 0 } : { type: 'spring' as const, stiffness: 90, damping: 16 };
  const shares = macroShares(log, day, focus);
  const without = log.filter((e) => e.day === day && (!focus || e.meal === focus) && !e.macros).length;
  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 10, margin: '16px 0 8px' }}>
        <span style={{ fontSize: 17, fontWeight: 700 }}>{kcalText(sum)} de unas {kcalText(target)} kcal</span>
        <span className="titulo" style={{ fontSize: 28 }}>{percent} %</span>
      </div>
      <div role="progressbar" aria-label="Progreso del día" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.min(percent, 100)} aria-valuetext={`${percent} %, ${sum} de unas ${target} kcal`}
        style={{ ...GROOVE, position: 'relative', height: 20, display: 'flex' }}>
        {MEALS.map((m) => (
          <motion.span key={m.id} aria-hidden onClick={() => onFocus(focus === m.id ? null : m.id)} initial={{ width: reduce ? `${(totals[m.id] / full) * 100}%` : '0%' }}
            animate={{ width: `${(totals[m.id] / full) * 100}%`, opacity: focus && focus !== m.id ? 0.35 : 1 }} transition={move}
            style={{ display: 'block', height: '100%', background: '#F0E0C2', boxShadow: totals[m.id] ? 'inset -2px 0 0 #3C441E' : undefined, cursor: 'pointer' }} />
        ))}
        {/* Dónde queda la referencia cuando se ha pasado de ella. */}
        {sum > target && <span aria-hidden style={{ position: 'absolute', left: `${(target / full) * 100}%`, top: -4, bottom: -4, width: 3, background: 'var(--terracota)' }} />}
      </div>

      <div role="group" aria-label="Ver una comida en la báscula" style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 6, marginTop: 12 }}>
        {MEALS.map((m) => (
          <button key={m.id} type="button" aria-pressed={focus === m.id} onClick={() => onFocus(focus === m.id ? null : m.id)} className="ficha ficha--pared">
            <span style={{ display: 'block', fontSize: 14 }}>{m.label}</span>
            <span style={{ display: 'block', fontSize: 17, fontWeight: 800 }}>{kcalText(totals[m.id])}</span>
          </button>
        ))}
      </div>

      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}
        style={{ display: 'flex', width: '100%', alignItems: 'center', justifyContent: 'space-between', background: 'none', border: 0, color: 'inherit', padding: '14px 0 6px', cursor: 'pointer', fontSize: 17, fontWeight: 700 }}>
        {focus ? `Macros de ${MEALS.find((m) => m.id === focus)!.label.toLowerCase()}` : 'Macros del día'}
        <motion.span aria-hidden animate={{ rotate: open ? 90 : 0 }} transition={{ duration: reduce ? 0 : 0.2 }} style={{ fontSize: 26, lineHeight: 1 }}>›</motion.span>
      </button>
      <motion.div initial={false} animate={{ height: open ? 'auto' : 0 }} transition={{ duration: reduce ? 0 : 0.25 }} style={{ overflow: 'hidden' }} aria-hidden={!open}>
        <ul style={{ listStyle: 'none', margin: 0, padding: '4px 0 8px', display: 'grid', gap: 10 }}>
          {shares.map((s) => (
            <li key={s.id} style={{ display: 'grid', gridTemplateColumns: '84px 1fr 96px', alignItems: 'center', gap: 10, fontSize: 16, fontWeight: 700 }}>
              <span>{s.label}</span>
              <span aria-hidden style={{ ...GROOVE, height: 12 }}><motion.span initial={{ width: 0 }} animate={{ width: open ? `${s.percent}%` : '0%' }} transition={move} style={{ display: 'block', height: '100%', background: '#F0E0C2' }} /></span>
              <span style={{ textAlign: 'right' }}>{s.grams} g, {s.percent} %</span>
            </li>
          ))}
        </ul>
        <p style={{ margin: '0 0 8px', fontSize: 14, fontWeight: 500, opacity: 0.9 }}>El porcentaje es la parte de la energía que pone cada uno.{without > 0 && ` Falta${without === 1 ? '' : 'n'} ${without} ${without === 1 ? 'cosa' : 'cosas'} sin macros conocidos.`}</p>
      </motion.div>
    </div>
  );
}
