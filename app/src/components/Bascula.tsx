import { animate, AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';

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

/** Número que sube o baja hasta su valor a la vez que la aguja. */
function Cuenta({ value, delay }: { value: number; delay: number }) {
  const ref = useRef<SVGTSpanElement>(null);
  const from = useRef(0);
  const reduce = useReducedMotion();
  useEffect(() => {
    const write = (n: number) => { from.current = n; if (ref.current) ref.current.textContent = kcalText(Math.round(n)); };
    if (reduce) { write(value); return; }
    const run = animate(from.current, value, { duration: 0.8, delay, ease: 'easeOut', onUpdate: write });
    return () => run.stop();
  }, [value, delay, reduce]);
  return <tspan ref={ref}>0</tspan>;
}

/** La esfera sola: sirve en grande (báscula) y en pequeño (tarjeta de la pantalla principal). */
export function Esfera({ kcal, target, size, small = false, delay = 0, push = 0, unit = 'kcal' }: { kcal: number; target: number; size: number; small?: boolean; /** Segundos que espera la aguja (a que caiga la comida). */ delay?: number; /** Grados de más mientras se aprieta el plato. */ push?: number; unit?: string }) {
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
            {big && <text x={tx} y={ty} textAnchor="middle" dominantBaseline="central" fontSize="12" fontWeight="800" fill="#3C441E" fontFamily="var(--f-texto)">{kcalText(n)}</text>}
          </g>
        );
      })}
      {/* La referencia: una pestaña oliva en el borde, no una zona prohibida. */}
      <path d="M0 -9 L6 5 L-6 5 Z" transform={`translate(${rx} ${ry}) rotate(${angle(target) + 180}) scale(${small ? 2 : 1})`} fill="#5B682E" />
      <motion.g initial={{ rotate: reduce ? angle(kcal) : START }} animate={{ rotate: Math.min(angle(kcal) + push, -START + 6) }}
        transition={reduce ? { duration: 0 } : { type: 'spring', stiffness: push ? 260 : 60, damping: push ? 18 : 8, delay: push ? 0 : delay }} style={{ originX: '0px', originY: '0px', transformBox: 'view-box', transformOrigin: '0px 0px' }}>
        <rect x="-100" y="-100" width="200" height="200" fill="none" />
        <path d="M-2.6 18 L-1 -78 L1 -78 L2.6 18 Z" fill="#B4532C" transform={small ? 'scale(1.9 1)' : undefined} />
      </motion.g>
      <circle r={small ? 13 : 7.5} fill="#3C3528" />
      <circle r={small ? 5 : 2.6} cx="-1" cy="-1" fill="#A79F8E" />
      {!small && (
        <>
          <text y="64" textAnchor="middle" fontSize="20" fontWeight="800" fill="#3C441E" fontFamily="var(--f-titulo)"><Cuenta value={kcal} delay={delay} /></text>
          <text y="75" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#3C441E" fontFamily="var(--f-texto)">{unit}</text>
        </>
      )}
      {/* Brillo del cristal. */}
      <path d="M-74 -46 A87 87 0 0 1 20 -85 A110 110 0 0 0 -74 -46 Z" fill="#fff" opacity=".35" />
    </svg>
  );
}

/** Cuándo toca el plato el número que cae (segundos). La aguja y el número esperan a ese momento. */
const LAND = 0.42;

type Props = {
  kcal: number;
  target: number;
  unit?: string;
  /** Lo recién apuntado: su número cae al plato y se pesa. `id` cambia en cada apunte. */
  drop: { id: number; kcal: number } | null;
};

/** Báscula de cocina de las de siempre. Al apuntar, el número cae al plato y la aguja sube; el plato se puede apretar con el dedo. */
export function Bascula({ kcal, target, unit, drop }: Props) {
  const reduce = useReducedMotion();
  const [pressed, setPressed] = useState(false);
  const [gone, setGone] = useState<number | null>(null);
  const landing = drop !== null && drop.id !== gone && !reduce;
  const id = drop?.id;
  useEffect(() => {
    if (id === undefined) return;
    const t = setTimeout(() => setGone(id), 1100);
    return () => clearTimeout(t);
  }, [id]);
  const release = () => setPressed(false);
  return (
    <div style={{ position: 'relative', width: 300, margin: '0 auto', paddingTop: 40 }}>
      <svg aria-hidden viewBox="0 0 300 250" width="300" height="250" style={{ display: 'block' }}>
        <defs>
          <linearGradient id="cuerpo" x1="0" x2="1"><stop offset="0" stopColor="#8E4424" /><stop offset=".18" stopColor="#C96D45" /><stop offset=".6" stopColor="#BC5F38" /><stop offset="1" stopColor="#7C391C" /></linearGradient>
          <linearGradient id="sombra" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#000" stopOpacity=".28" /><stop offset=".2" stopColor="#000" stopOpacity="0" /></linearGradient>
        </defs>
        <ellipse cx="150" cy="242" rx="128" ry="7" fill="#14180A" opacity=".45" />
        <path d="M96 38 H204 C214 38 220 44 223 54 L262 226 C264 236 258 241 249 241 H51 C42 241 36 236 38 226 L77 54 C80 44 86 38 96 38 Z" fill="url(#cuerpo)" />
        <path d="M96 38 H204 C214 38 220 44 223 54 L262 226 C264 236 258 241 249 241 H51 C42 241 36 236 38 226 L77 54 C80 44 86 38 96 38 Z" fill="url(#sombra)" />
        <path d="M98 41.5 H202 C210 41.5 215 46 218 54" fill="none" stroke="#F2B596" strokeOpacity=".6" strokeWidth="1.5" />
      </svg>
      <div style={{ position: 'absolute', left: 57, top: 40 + 48 }}><Esfera kcal={kcal} target={target} size={186} unit={unit} delay={landing ? LAND : 0} push={pressed ? 34 : 0} /></div>

      {/* Plato: baja al caer algo encima y mientras se aprieta. */}
      <motion.div aria-hidden onPointerDown={() => setPressed(true)} onPointerUp={release} onPointerCancel={release} onPointerLeave={release}
        animate={{ y: pressed ? 10 : 0 }} transition={{ type: 'spring', stiffness: 420, damping: 13 }}
        style={{ position: 'absolute', left: 0, top: 40 - 12, width: 300, height: 58, cursor: 'pointer' }}>
        <motion.div key={landing ? id : 'quieto'} animate={landing ? { y: [0, 11, -3, 2, 0] } : { y: 0 }} transition={{ duration: 0.7, delay: landing ? LAND - 0.06 : 0 }}>
          <svg viewBox="0 -12 300 58" width="300" height="58" style={{ display: 'block' }}>
            <defs><linearGradient id="plato" x1="0" x2="1"><stop offset="0" stopColor="#8F8877" /><stop offset=".22" stopColor="#F7F2E7" /><stop offset=".55" stopColor="#CFC7B5" /><stop offset=".8" stopColor="#F0EADC" /><stop offset="1" stopColor="#857E6D" /></linearGradient></defs>
            <clipPath id="cuello"><rect x="130" y="18" width="40" height="20" /></clipPath>
            <rect x="134" y="16" width="32" height="26" fill="url(#plato)" clipPath="url(#cuello)" />
            <path d="M24 4 H276 C270 20 236 27 150 27 C64 27 30 20 24 4 Z" fill="url(#plato)" />
            <ellipse cx="150" cy="5" rx="128" ry="4.5" fill="#EFE9DB" /><ellipse cx="150" cy="5.6" rx="121" ry="3" fill="#A39B89" />
          </svg>
        </motion.div>
      </motion.div>

      <AnimatePresence>
        {landing && (
          <motion.span key={id} aria-hidden className="titulo" initial={{ y: -46, opacity: 0, x: '-50%' }} animate={{ y: 0, opacity: 1, x: '-50%' }} exit={{ opacity: 0, y: 8, x: '-50%', transition: { duration: 0.2 } }}
            transition={{ y: { duration: LAND, ease: [0.5, 0, 0.9, 0.6] }, opacity: { duration: 0.15 } }}
            style={{ position: 'absolute', left: '50%', top: 8, fontSize: 27, color: '#FFF8EC', pointerEvents: 'none', whiteSpace: 'nowrap', textShadow: '0 2px 3px rgba(20,22,10,.6)' }}>
            +{kcalText(drop.kcal)}
          </motion.span>
        )}
      </AnimatePresence>
    </div>
  );
}
