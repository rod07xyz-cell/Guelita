import { motion, useReducedMotion } from 'motion/react';
import { useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

import type { Recipe } from '@/data/types';

import { Plato } from './Plato';
import { LINEN, PLATE } from './vajilla';

type Box = { left: number; top: number; width: number; height: number };
const SIZE = 168;

/**
 * Cabecera de la receta: su foto o, si no tiene, el plato puesto en la mesa.
 * Si vienes de "¿Qué ceno hoy?" (`from`), el plato que has tocado viaja hasta aquí y se convierte en ella.
 */
export function RecipeHero({ recipe, from }: { recipe: Recipe; from: DOMRect | null }) {
  const reduce = useReducedMotion();
  const target = useRef<HTMLDivElement>(null);
  const [to, setTo] = useState<Box | null>(null);
  const [landed, setLanded] = useState(!from || Boolean(reduce));

  useLayoutEffect(() => {
    const el = target.current;
    const sheet = el?.closest<HTMLElement>('[role="dialog"]');
    if (landed || !el || !sheet) return;
    // El panel todavía está subiendo: se calcula dónde quedará, pegado abajo.
    const r = el.getBoundingClientRect();
    const rise = sheet.getBoundingClientRect().bottom - sheet.parentElement!.getBoundingClientRect().bottom;
    setTo({ left: r.left, top: r.top - rise, width: r.width, height: r.height });
  }, [landed]);

  const hidden = landed ? undefined : ({ visibility: 'hidden' } as const);
  return (
    <>
      {recipe.image ? (
        <div ref={target} className="muesca" style={{ aspectRatio: '16 / 10', margin: '0 0 14px', overflow: 'hidden', ...hidden }}>
          <img src={recipe.image} alt={recipe.title} width={800} height={500} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
        </div>
      ) : (
        <div className="muesca" style={{ ...LINEN, display: 'grid', placeItems: 'center', padding: '16px 0 22px', margin: '0 0 14px' }}>
          <div ref={target} style={{ borderRadius: '50%', ...hidden }}><Plato size={SIZE}><Facts recipe={recipe} /></Plato></div>
        </div>
      )}
      {from && to && !landed && createPortal(
        <motion.div aria-hidden initial={{ left: from.left, top: from.top, width: from.width, height: from.height, borderRadius: from.width / 2, rotate: 0 }}
          animate={{ ...to, borderRadius: recipe.image ? 0 : to.width / 2, rotate: recipe.image ? 0 : [0, -10, 0] }}
          transition={{ type: 'spring', stiffness: 150, damping: 20, rotate: { duration: 0.5 } }} onAnimationComplete={() => setLanded(true)}
          style={{ ...PLATE, position: 'fixed', zIndex: 60, overflow: 'hidden', display: 'grid', placeItems: 'center', textAlign: 'center', pointerEvents: 'none' }}>
          {!recipe.image && <span style={{ position: 'absolute', inset: '8%', borderRadius: '50%', border: '1px solid rgba(60,68,30,0.22)' }} />}
          <motion.span className="titulo" initial={{ opacity: 1 }} animate={{ opacity: 0 }} transition={{ duration: 0.2 }} style={{ position: 'absolute', padding: '0 16%', fontSize: from.width > 180 ? 24 : 15 }}>{recipe.title}</motion.span>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2, duration: 0.3 }} style={recipe.image ? { position: 'absolute', inset: 0 } : undefined}>
            {recipe.image ? <img src={recipe.image} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} /> : <Facts recipe={recipe} />}
          </motion.div>
        </motion.div>, document.body)}
    </>
  );
}

function Facts({ recipe }: { recipe: Recipe }) {
  return (
    <>
      <span className="titulo" style={{ display: 'block', fontSize: 46, lineHeight: 1 }}>{recipe.minutes}</span>
      <span style={{ display: 'block', fontSize: 16, fontWeight: 700 }}>minutos</span>
      <span style={{ display: 'block', fontSize: 14, fontWeight: 700, color: 'var(--oliva)' }}>para {recipe.servings}</span>
    </>
  );
}
