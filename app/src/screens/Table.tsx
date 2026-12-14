import { motion } from 'motion/react';

import { Sheet } from '@/components/Sheet';
import { getIngredient } from '@/data/ingredients';
import { rescueLine, suggestLine } from '@/lib/abuela';
import type { Suggestion } from '@/lib/recommend';

/** ¿Qué ceno hoy? La güela pone un plato en la mesa y deja dos más a un lado. */
export function Table({ open, onClose, suggestions, onPick, seed }: { open: boolean; onClose: () => void; suggestions: Suggestion[]; onPick: (s: Suggestion) => void; seed: number }) {
  const [main, ...rest] = suggestions;
  return (
    <Sheet open={open} onClose={onClose} title="¿Qué ceno hoy?">
      {!main ? (
        <p style={{ fontSize: 18, lineHeight: 1.4 }}>
          Con lo que hay no me sale nada decente, fi. Vacía la bolsa de la compra y te pongo la mesa.
        </p>
      ) : (
        <>
          <p className="nota" style={{ fontSize: 24, margin: '0 0 8px' }}>{suggestLine(seed)}</p>
          {/* Mantel de cuadros */}
          <div style={{ position: 'relative', border: 'var(--trazo)', padding: '28px 12px 20px', backgroundColor: 'var(--nevera)', backgroundImage: 'linear-gradient(90deg, rgba(232,67,42,.85) 50%, transparent 50%), linear-gradient(rgba(232,67,42,.55) 50%, transparent 50%)', backgroundSize: '36px 36px' }}>
            <Plate s={main} big onPick={onPick} delay={0.15} />
            <div style={{ display: 'flex', justifyContent: 'space-around', marginTop: 18 }}>
              {rest.slice(0, 2).map((s, i) => (
                <Plate key={s.recipe.id} s={s} onPick={onPick} delay={0.45 + i * 0.12} />
              ))}
            </div>
          </div>
          {main.rescues.length > 0 && (
            <p className="nota" style={{ fontSize: 21, margin: '14px 0 0' }}>
              {rescueLine(main.rescues.map((id) => getIngredient(id)?.name ?? id))}
            </p>
          )}
        </>
      )}
    </Sheet>
  );
}

function Plate({ s, big, onPick, delay }: { s: Suggestion; big?: boolean; onPick: (s: Suggestion) => void; delay: number }) {
  const size = big ? 230 : 140;
  return (
    <motion.button
      type="button"
      onClick={() => onPick(s)}
      initial={{ y: -260, rotate: big ? -20 : 15, opacity: 0 }}
      animate={{ y: 0, rotate: 0, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 220, damping: 15, delay }}
      whileTap={{ scale: 0.95 }}
      style={{ display: 'block', margin: big ? '0 auto' : 0, width: size, height: size, borderRadius: '50%', border: 'var(--trazo)', background: 'var(--nevera)', boxShadow: '6px 6px 0 var(--tinta)', cursor: 'pointer', padding: big ? 26 : 14, position: 'relative' }}>
      <span aria-hidden style={{ position: 'absolute', inset: big ? 18 : 11, borderRadius: '50%', border: '2px solid var(--tinta)' }} />
      <span style={{ position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', textAlign: 'center' }}>
        <span className="titulo" style={{ fontSize: big ? 24 : 15 }}>{s.recipe.title}</span>
        <span style={{ fontSize: big ? 15 : 12, fontWeight: 600, marginTop: 6 }}>
          {s.recipe.minutes} min{s.missing.length ? ` · falta ${s.missing.length}` : ''}
        </span>
      </span>
    </motion.button>
  );
}
