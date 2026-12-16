import { motion } from 'motion/react';

import { Sheet } from '@/components/Sheet';
import { getIngredient } from '@/data/ingredients';
import { rescueLine, suggestLine } from '@/lib/abuela';
import type { Suggestion } from '@/lib/recommend';

/** ¿Qué ceno hoy? La güela pone un plato en la mesa y deja dos más a un lado. */
/** Estado del botón "invéntate algo" (solo sale si hay nube configurada). */
export type Invent = { run: () => void; busy: boolean; error: string | null };

export function Table({ open, onClose, suggestions, onPick, seed, invent, meal, onMeal }: { meal?: 'desayuno'; onMeal: (m: 'desayuno' | undefined) => void; open: boolean; onClose: () => void; suggestions: Suggestion[]; onPick: (s: Suggestion) => void; seed: number; invent?: Invent }) {
  const [main, ...rest] = suggestions;
  return (
    <Sheet open={open} onClose={onClose} title={meal === 'desayuno' ? '¿Qué desayuno?' : '¿Qué ceno hoy?'}>
      <div role="radiogroup" aria-label="Momento del día" style={{ display: 'flex', padding: 3, borderRadius: 12, background: 'var(--crema-oscura)', margin: '0 0 16px', width: 'fit-content' }}>
        {([[undefined, 'Cena'], ['desayuno', 'Desayuno']] as const).map(([m, label]) => (
          <button key={label} type="button" role="radio" aria-checked={meal === m} onClick={() => onMeal(m)}
            style={{ border: 0, borderRadius: 9, padding: '8px 16px', fontWeight: 700, fontSize: 15, cursor: 'pointer', background: meal === m ? 'var(--nevera)' : 'transparent', color: 'var(--oliva-oscuro)' }}>
            {label}
          </button>
        ))}
      </div>
      {!main ? (
        <p style={{ fontSize: 18, lineHeight: 1.4 }}>
          {meal === 'desayuno' ? 'Con lo que hay no me sale ningún desayuno, fi. Apunta la compra y te lo preparo.' : 'Con lo que hay no me sale nada decente, fi. Vacía la bolsa de la compra y te pongo la mesa.'}
        </p>
      ) : (
        <>
          <p className="nota" style={{ fontSize: 24, margin: '0 0 8px' }}>{suggestLine(seed)}</p>
          {/* Mantel de lino crema (trama fina), nada de cuadros. */}
          <div style={{ position: 'relative', border: 'var(--trazo)', borderRadius: 4, padding: '28px 12px 20px', backgroundColor: '#EFE4CF', backgroundImage: 'repeating-linear-gradient(0deg, rgba(60,68,30,0.05) 0 1px, transparent 1px 3px), repeating-linear-gradient(90deg, rgba(255,255,255,0.35) 0 1px, transparent 1px 4px), var(--pared-crema)', backgroundSize: 'auto, auto, var(--pared-crema-tam)' }}>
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
      {invent && (
        <div style={{ marginTop: 22 }}>
          <button type="button" className="boton boton--claro" style={{ width: '100%' }} disabled={invent.busy} onClick={invent.run}>
            {invent.busy ? 'La güela está pensando…' : 'Invéntate algo con lo que tengo'}
          </button>
          {invent.error && <p role="alert" style={{ margin: '10px 2px 0', fontSize: 15, fontWeight: 600, color: 'var(--terracota)' }}>{invent.error}</p>}
        </div>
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
      style={{ display: 'block', margin: big ? '0 auto' : 0, width: size, height: size, borderRadius: '50%', border: 'var(--trazo)', background: 'var(--nevera)', boxShadow: '0 8px 18px rgba(35,39,26,0.22), 0 1px 2px rgba(35,39,26,0.2)', cursor: 'pointer', padding: big ? 26 : 14, position: 'relative' }}>
      <span aria-hidden style={{ position: 'absolute', inset: big ? 18 : 11, borderRadius: '50%', border: '1px solid rgba(60,68,30,0.25)' }} />
      <span style={{ position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', textAlign: 'center' }}>
        <span className="titulo" style={{ fontSize: big ? 24 : 15 }}>{s.recipe.title}</span>
        <span style={{ fontSize: big ? 15 : 12, fontWeight: 600, marginTop: 6 }}>
          {s.recipe.minutes} min{s.missing.length ? ` · falta ${s.missing.length}` : ''}
        </span>
      </span>
    </motion.button>
  );
}
