import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useEffect, useState } from 'react';

import { Plato } from './Plato';
import { LINEN } from './vajilla';

/** Cuándo golpea el sello (segundos). */
const HIT = 0.75;

/** Fin de la receta: el plato humea, cae el sello de "¡Prestó!" y el contador de la semana sube uno. */
export function Cooked({ before, week }: { /** Platos de la semana antes de este. */ before: number; week: number }) {
  const reduce = useReducedMotion();
  const [counted, setCounted] = useState(Boolean(reduce));
  useEffect(() => {
    const t = setTimeout(() => setCounted(true), (HIT + 0.55) * 1000);
    return () => clearTimeout(t);
  }, []);
  const n = counted ? week : before;
  return (
    <>
      <div className="muesca" style={{ ...LINEN, position: 'relative', display: 'grid', placeItems: 'center', padding: '58px 0 26px', margin: '0 0 16px' }}>
        <motion.div animate={reduce ? undefined : { y: [0, 5, -2, 0], rotate: [0, 1.5, -1, 0] }} transition={{ delay: HIT, duration: 0.35 }} style={{ position: 'relative' }}>
          <Plato size={186} />
          <motion.div initial={reduce ? false : { scale: 2.7, opacity: 0, rotate: 8 }} animate={{ scale: 1, opacity: 1, rotate: -11 }}
            transition={{ delay: HIT - 0.22, duration: 0.22, ease: 'easeIn' }} style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center' }}>
            <Stamp />
          </motion.div>
        </motion.div>
        {!reduce && <Steam />}
      </div>
      <p role="status" style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'center', gap: 9, margin: '0 0 6px', fontSize: 18, fontWeight: 700 }}>
        <span className="titulo" style={{ position: 'relative', display: 'inline-block', overflow: 'hidden', fontSize: 40, lineHeight: '46px', height: 46, minWidth: `${String(week).length * 0.62}em`, color: 'var(--terracota)' }}>
          <AnimatePresence initial={false} mode="popLayout">
            <motion.span key={n} initial={{ y: 46 }} animate={{ y: 0 }} exit={{ y: -46 }} transition={{ type: 'spring', stiffness: 260, damping: 22 }} style={{ display: 'block' }}>{n}</motion.span>
          </AnimatePresence>
        </span>
        {n === 1 ? 'plato esta semana' : 'platos esta semana'}
      </p>
    </>
  );
}

/** Vapor: tres hilos que suben unas pocas veces y se acaban. */
function Steam() {
  return (
    <svg aria-hidden width="120" height="120" viewBox="0 0 120 120" style={{ position: 'absolute', top: 4, left: '50%', marginLeft: -60, filter: 'blur(3px)', pointerEvents: 'none', overflow: 'visible' }}>
      {[30, 60, 90].map((x, i) => (
        <motion.path key={x} d={`M${x} 112 C${x - 16} 90 ${x + 16} 72 ${x} 50 S${x - 12} 22 ${x + 4} 4`} fill="none" stroke="#FFFFFF" strokeWidth="9" strokeLinecap="round"
          initial={{ pathLength: 0, opacity: 0, y: 14 }} animate={{ pathLength: [0, 1, 1], opacity: [0, 0.85, 0], y: [14, 0, -22] }}
          transition={{ duration: 2.3, delay: 0.15 + i * 0.35, repeat: 2, repeatDelay: 0.2, ease: 'easeOut' }} />
      ))}
    </svg>
  );
}

/** Sello de tinta terracota, con el borde ondulado de los precintos de conserva. */
function Stamp() {
  const edge = Array.from({ length: 145 }, (_, i) => {
    const a = (i / 144) * Math.PI * 2;
    const r = 68 + Math.cos(a * 24) * 2.4;
    return `${i ? 'L' : 'M'}${(Math.cos(a) * r).toFixed(1)} ${(Math.sin(a) * r).toFixed(1)}`;
  }).join('');
  return (
    <svg width="158" height="158" viewBox="-76 -76 152 152" role="img" aria-label="¡Prestó!" style={{ display: 'block', mixBlendMode: 'multiply' }}>
      <defs>
        <path id="sello-arriba" d="M-49 0A49 49 0 0 1 49 0" />
        <path id="sello-abajo" d="M-57 0A57 57 0 0 0 57 0" />
      </defs>
      <g fill="none" stroke="#B4532D">
        <path d={edge} strokeWidth="3.5" />
        <circle r="61" strokeWidth="1.3" />
        <path d="M-42 -20H42M-42 19H42" strokeWidth="1.3" />
      </g>
      <g fill="#B4532D" textAnchor="middle">
        <text y="10" fontSize="30" fontFamily="var(--f-titulo)" fontWeight="700">¡Prestó!</text>
        <g fontSize="13" fontFamily="var(--f-texto)" fontWeight="800">
          <text><textPath href="#sello-arriba" startOffset="50%">Hecho por ti</textPath></text>
          <text><textPath href="#sello-abajo" startOffset="50%">Como en casa</textPath></text>
        </g>
      </g>
    </svg>
  );
}
