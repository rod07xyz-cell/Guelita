import { motion, useReducedMotion } from 'motion/react';

import type { FoodEntry } from '@/data/types';
import { entryPhoto } from '@/lib/foodPhoto';

import { kcalText } from './ui';

/** La aguja recorre 260 grados, con el cero abajo a la izquierda. */
const SWEEP = 260;
const START = -SWEEP / 2;
const polar = (deg: number, r: number) => {
  const a = ((deg - 90) * Math.PI) / 180;
  return [Math.cos(a) * r, Math.sin(a) * r] as const;
};

/** La esfera acaba en un número redondo con sitio de sobra por encima de la referencia. */
function dialMax(target: number): number {
  return Math.ceil((target * 1.25) / 500) * 500;
}

/** La esfera sola: sirve en grande (báscula) y en pequeño (tarjeta de la pantalla principal). */
export function Esfera({ kcal, target, size, small = false }: { kcal: number; target: number; size: number; small?: boolean }) {
  const reduce = useReducedMotion();
  const max = dialMax(target);
  const angle = (n: number) => START + (Math.min(n, max) / max) * SWEEP;
  const ticks = Array.from({ length: max / 100 + 1 }, (_, i) => i * 100);
  const [rx, ry] = polar(angle(target), 88);
  return (
    <svg width={size} height={size} viewBox="-100 -100 200 200" role="meter" aria-label="Calorías del día" aria-valuemin={0} aria-valuemax={max} aria-valuenow={Math.min(kcal, max)} aria-valuetext={`${kcal} de unas ${target} kcal`} style={{ display: 'block', flex: 'none' }}>
      <defs>
        <linearGradient id="aro" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#F4EFE4" /><stop offset=".45" stopColor="#A79F8E" /><stop offset=".55" stopColor="#8B8372" /><stop offset="1" stopColor="#DDD6C6" /></linearGradient>
        <radialGradient id="esfera" cx=".45" cy=".38" r=".75"><stop offset="0" stopColor="#FBF3E2" /><stop offset=".75" stopColor="#F1E4CA" /><stop offset="1" stopColor="#DCCAA6" /></radialGradient>
      </defs>
      <circle r="100" fill="url(#aro)" />
      <circle r="93" fill="#4A4436" />
      <circle r="91.5" fill="url(#esfera)" />
      {!small && ticks.map((n) => {
        const big = n % 500 === 0;
        const [x1, y1] = polar(angle(n), 86);
        const [x2, y2] = polar(angle(n), big ? 74 : 80);
        const [tx, ty] = polar(angle(n), 62);
        return (
          <g key={n}>
            <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#3C441E" strokeWidth={big ? 2 : 0.9} />
            {big && <text x={tx} y={ty} textAnchor="middle" dominantBaseline="central" fontSize="10.5" fontWeight="700" fill="#3C441E" fontFamily="var(--f-titulo)">{kcalText(n)}</text>}
          </g>
        );
      })}
      {/* La referencia: una pestaña oliva en el borde, no una zona prohibida. */}
      <path d="M0 -9 L6 5 L-6 5 Z" transform={`translate(${rx} ${ry}) rotate(${angle(target) + 180}) scale(${small ? 2 : 1})`} fill="#5B682E" />
      <motion.g initial={{ rotate: reduce ? angle(kcal) : START }} animate={{ rotate: angle(kcal) }} transition={reduce ? { duration: 0 } : { type: 'spring', stiffness: 60, damping: 9 }} style={{ originX: '0px', originY: '0px', transformBox: 'view-box', transformOrigin: '0px 0px' }}>
        <rect x="-100" y="-100" width="200" height="200" fill="none" />
        <path d="M-2.6 18 L-1 -78 L1 -78 L2.6 18 Z" fill="#B4532C" transform={small ? 'scale(1.9 1)' : undefined} />
      </motion.g>
      <circle r={small ? 13 : 7.5} fill="#3C3528" />
      <circle r={small ? 5 : 2.6} cx="-1" cy="-1" fill="#A79F8E" />
      {!small && (
        <>
          <text y="64" textAnchor="middle" fontSize="20" fontWeight="800" fill="#3C441E" fontFamily="var(--f-titulo)">{kcalText(kcal)}</text>
          <text y="75" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#3C441E" fontFamily="var(--f-texto)">kcal</text>
        </>
      )}
      {/* Brillo del cristal. */}
      <path d="M-74 -46 A87 87 0 0 1 20 -85 A110 110 0 0 0 -74 -46 Z" fill="#fff" opacity=".35" />
    </svg>
  );
}

/** Báscula de cocina de las de siempre: lo que has comido va al plato y la aguja marca lo que suma. */
export function Bascula({ entries, kcal, target }: { entries: FoodEntry[]; kcal: number; target: number }) {
  const reduce = useReducedMotion();
  const photos = entries.map((e) => ({ id: e.id, src: entryPhoto(e) })).filter((x): x is { id: string; src: string } => x.src !== null).slice(-6);
  return (
    <div style={{ position: 'relative', width: 300, margin: '0 auto', paddingTop: 72 }}>
      <div aria-hidden style={{ position: 'absolute', left: 34, right: 34, top: 0, height: 84, zIndex: 1, display: 'flex', alignItems: 'flex-end', justifyContent: 'center' }}>
        {photos.map((p, i) => (
          <motion.img key={p.id} src={p.src} alt="" initial={reduce ? false : { y: -50, opacity: 0 }} animate={{ y: i % 2 ? 0 : 3, opacity: 1 }} transition={{ type: 'spring', stiffness: 260, damping: 19 }}
            style={{ width: 74, height: 70, objectFit: 'contain', objectPosition: 'bottom', marginLeft: i ? -Math.min(34, photos.length * 5 + 6) : 0, zIndex: i % 2, filter: 'drop-shadow(0 3px 3px rgba(20,22,10,.45))' }} />
        ))}
      </div>
      <svg aria-hidden viewBox="0 0 300 250" width="300" height="250" style={{ display: 'block' }}>
        <defs>
          <linearGradient id="plato" x1="0" x2="1"><stop offset="0" stopColor="#8F8877" /><stop offset=".22" stopColor="#F7F2E7" /><stop offset=".55" stopColor="#CFC7B5" /><stop offset=".8" stopColor="#F0EADC" /><stop offset="1" stopColor="#857E6D" /></linearGradient>
          <linearGradient id="cuerpo" x1="0" x2="1"><stop offset="0" stopColor="#8E4424" /><stop offset=".18" stopColor="#C96D45" /><stop offset=".6" stopColor="#BC5F38" /><stop offset="1" stopColor="#7C391C" /></linearGradient>
          <linearGradient id="sombra" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#000" stopOpacity=".28" /><stop offset=".2" stopColor="#000" stopOpacity="0" /></linearGradient>
        </defs>
        <ellipse cx="150" cy="242" rx="128" ry="7" fill="#14180A" opacity=".45" />
        <rect x="134" y="20" width="32" height="26" fill="url(#plato)" />
        <path d="M96 38 H204 C214 38 220 44 223 54 L262 226 C264 236 258 241 249 241 H51 C42 241 36 236 38 226 L77 54 C80 44 86 38 96 38 Z" fill="url(#cuerpo)" />
        <path d="M96 38 H204 C214 38 220 44 223 54 L262 226 C264 236 258 241 249 241 H51 C42 241 36 236 38 226 L77 54 C80 44 86 38 96 38 Z" fill="url(#sombra)" />
        <path d="M98 41.5 H202 C210 41.5 215 46 218 54" fill="none" stroke="#F2B596" strokeOpacity=".6" strokeWidth="1.5" />
        <path d="M24 4 H276 C270 20 236 27 150 27 C64 27 30 20 24 4 Z" fill="url(#plato)" />
        <ellipse cx="150" cy="5" rx="128" ry="4.5" fill="#EFE9DB" /><ellipse cx="150" cy="5.6" rx="121" ry="3" fill="#A39B89" />
      </svg>
      <div style={{ position: 'absolute', left: 57, top: 72 + 48 }}><Esfera kcal={kcal} target={target} size={186} /></div>
    </div>
  );
}
