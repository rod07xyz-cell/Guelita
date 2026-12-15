import { motion, AnimatePresence } from 'motion/react';

import type { PantryItem } from '@/data/types';
import { spotOf, type FridgeMode, type Spot } from '@/lib/placement';

import { overlap } from '@/lib/shelfLayout';

import { EnterTab } from './Fridge';
import { FoodSticker } from './FoodSticker';

const SHELVES: { spot: Spot; label: string }[] = [
  { spot: 'despensa-1', label: 'latas, botes y especias' },
  { spot: 'despensa-2', label: 'pasta, arroz y legumbre' },
  { spot: 'despensa-3', label: 'patatas, cebollas y fruta' },
];

/** El armario de la despensa: dos puertas de madera pintada que se abren hacia fuera. */
export function Pantry({ open, onToggle, pantry, onItem, mode, onMove, onEnter }: { open: boolean; onToggle: () => void; pantry: PantryItem[]; onItem: (i: PantryItem) => void; mode: FridgeMode; onMove?: (i: PantryItem, s: Spot) => void; onEnter?: (s: Spot, r: DOMRect) => void }) {
  return (
    <div style={{ position: 'relative', width: 320, height: 330, margin: '0 auto', perspective: 1400 }}>
      <div style={{ position: 'absolute', inset: 0, background: 'var(--maiz)', border: 'var(--trazo)', boxShadow: '8px 8px 0 var(--tinta)' }}>
        {/* Foto casi fotográfica de la despensa por dentro: cada sección acaba justo encima de su balda de madera. */}
        <div style={{ position: 'absolute', inset: 10, border: 'var(--trazo)', backgroundColor: '#F3E3C0', backgroundImage: 'url(/despensa/interior.webp)', backgroundSize: '100% 100%', display: 'grid', gridTemplateRows: '30.5% 28.5% 29.5%', gridTemplateColumns: 'minmax(0, 1fr)' }}>
          {SHELVES.map(({ spot, label }, s) => {
            const items = pantry.filter((p) => spotOf(p, mode) === spot);
            return (
              <section key={spot} data-spot={spot} aria-label={label}
                onClick={(e) => { if (open && onEnter && e.target === e.currentTarget) onEnter(spot, e.currentTarget.getBoundingClientRect()); }}
                style={{ position: 'relative', minHeight: 0, padding: '6px 30px 2px 16px', display: 'flex', flexWrap: 'nowrap', alignItems: 'flex-end', cursor: open && onEnter ? 'zoom-in' : undefined }}>
                <AnimatePresence>
                  {open &&
                    items.map((item, i) => (
                      <motion.div key={item.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ delay: 0.25 + s * 0.05 + i * 0.03 }}
                        style={{ marginLeft: i === 0 ? 0 : overlap(items.length, 240), zIndex: i % 2 ? 1 : 2, flexShrink: 0 }}>
                        <FoodSticker item={item} onPress={() => onItem(item)} onMove={onMove && ((to) => onMove(item, to))} />
                      </motion.div>
                    ))}
                </AnimatePresence>
                {open && onEnter && <EnterTab label={label} onPress={(r) => onEnter(spot, r)} />}
                {open && items.length === 0 && (
                  <span className="nota" style={{ position: 'absolute', left: 10, bottom: 4, fontSize: 15, opacity: 0.6, pointerEvents: 'none' }}>{label}</span>
                )}
              </section>
            );
          })}
        </div>
      </div>
      {(['left', 'right'] as const).map((side) => (
        <motion.button
          key={side}
          type="button"
          onClick={onToggle}
          aria-label={open ? 'Cerrar la despensa' : 'Abrir la despensa'}
          initial={false}
          animate={{ rotateY: open ? (side === 'left' ? -105 : 105) : 0 }}
          transition={{ type: 'spring', stiffness: 120, damping: 14 }}
          style={{
            position: 'absolute', top: 0, bottom: 0, width: '50%', [side]: 0,
            transformOrigin: side === 'left' ? '0% 50%' : '100% 50%',
            background: 'var(--maiz)', border: 'var(--trazo)', cursor: 'pointer',
            pointerEvents: open ? 'none' : 'auto', padding: 0, transformStyle: 'preserve-3d',
          }}>
          <span aria-hidden style={{ position: 'absolute', inset: 18, border: 'var(--trazo)' }} />
          <span aria-hidden style={{ position: 'absolute', top: '46%', [side === 'left' ? 'right' : 'left']: 14, width: 16, height: 16, borderRadius: 99, background: 'var(--tinta)' }} />
          {side === 'left' && (
            <span className="titulo" style={{ position: 'absolute', left: 0, right: 0, top: 40, fontSize: 26, textAlign: 'center', backfaceVisibility: 'hidden' }}>Despensa</span>
          )}
        </motion.button>
      ))}
      {open && (
        <button type="button" onClick={onToggle} className="nota" style={{ position: 'absolute', right: -6, top: -30, background: 'none', border: 0, fontSize: 20, cursor: 'pointer' }}>
          cerrar
        </button>
      )}
    </div>
  );
}
