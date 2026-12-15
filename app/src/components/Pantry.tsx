import { motion } from 'motion/react';

import { PANTRY_GEOMETRY, PANTRY_PHOTO } from '@/data/geometry';
import { SCENES } from '@/data/shelfScenes';
import type { PantryItem } from '@/data/types';
import { spotOf, type FridgeMode, type Spot } from '@/lib/placement';

import { StockedShelves } from './StockedShelves';

const PHOTO = PANTRY_PHOTO;
/** Madera pintada en el oliva de la marca. */
const MADERA = 'var(--oliva)';
const LABELS: Partial<Record<Spot, string>> = { 'despensa-1': 'latas, botes y especias', 'despensa-2': 'pasta, arroz y legumbre', 'despensa-3': 'patatas, cebollas y fruta' };

/** El armario de la despensa: dos puertas de madera pintada que se abren hacia fuera. */
export function Pantry({ open, onToggle, pantry, onItem, mode, onMove, onEnter }: { open: boolean; onToggle: () => void; pantry: PantryItem[]; onItem: (i: PantryItem) => void; mode: FridgeMode; onMove?: (i: PantryItem, s: Spot) => void; onEnter?: (s: Spot, r: DOMRect) => void }) {
  return (
    <div style={{ position: 'relative', width: 320, height: 330, margin: '0 auto', perspective: 1400 }}>
      <div aria-hidden style={{ position: 'absolute', left: '6%', right: '6%', bottom: -12, height: 20, borderRadius: '50%', background: 'rgba(35,39,26,0.25)', filter: 'blur(9px)' }} />
      <div style={{ position: 'absolute', inset: 0, background: MADERA, borderRadius: 6 }}>
        {/* Foto casi fotográfica de la despensa por dentro: la comida va de pie sobre sus estantes de madera. */}
        <div style={{ position: 'absolute', inset: 10, borderRadius: 3, boxShadow: 'inset 0 0 0 1px rgba(0,0,0,0.1)', overflow: 'hidden', backgroundColor: '#F3E3C0', backgroundImage: `url(${PHOTO})`, backgroundSize: '100% 100%' }}>
          <StockedShelves scenes={SCENES} geometry={PANTRY_GEOMETRY} photo={PHOTO} height={304} labels={LABELS} itemsAt={(spot) => pantry.filter((p) => spotOf(p, mode) === spot)} open={open} delay={0.25} onItem={onItem} onMove={onMove} onEnter={onEnter} />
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
            background: MADERA, border: 0, borderRadius: side === 'left' ? '6px 0 0 6px' : '0 6px 6px 0', boxShadow: side === 'left' ? 'inset -1px 0 0 rgba(0,0,0,0.25)' : 'inset 1px 0 0 rgba(0,0,0,0.25)', cursor: 'pointer',
            pointerEvents: open ? 'none' : 'auto', padding: 0, transformStyle: 'preserve-3d',
          }}>
          {/* Puerta de cuarterón pintada en el verde de la marca, con tirador de latón. */}
          <span aria-hidden style={{ position: 'absolute', inset: 16, borderRadius: 2, boxShadow: 'inset 1px 1px 0 rgba(0,0,0,0.22), inset -1px -1px 0 rgba(255,255,255,0.18)' }} />
          <span aria-hidden style={{ position: 'absolute', top: '44%', [side === 'left' ? 'right' : 'left']: 10, width: 6, height: 38, borderRadius: 3, background: '#C9A86A', boxShadow: '0 1px 2px rgba(0,0,0,0.35)' }} />
        </motion.button>
      ))}
      {open && (
        <button type="button" onClick={onToggle} style={{ position: 'absolute', right: 0, top: -30, background: 'none', border: 0, fontSize: 15, fontWeight: 700, color: 'var(--oliva)', cursor: 'pointer' }}>
          Cerrar despensa
        </button>
      )}
    </div>
  );
}
