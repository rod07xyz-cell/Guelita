import { motion, AnimatePresence } from 'motion/react';
import type { ReactNode } from 'react';

import type { PantryItem } from '@/data/types';
import { spotOf, type FridgeMode, type Spot } from '@/lib/placement';

import { FoodSticker } from './FoodSticker';

type Props = {
  open: boolean;
  onToggle: () => void;
  pantry: PantryItem[];
  onItem: (item: PantryItem) => void;
  /** Lo que va pegado en la puerta: nota de la güela, contadores… */
  doorFront: ReactNode;
  mode: FridgeMode;
  /** Solo en modo "a mi manera": mover un alimento a otra balda. */
  onMove?: (item: PantryItem, spot: Spot) => void;
};

const W = 320;
const H = 560;

export function Fridge({ open, onToggle, pantry, onItem, doorFront, mode, onMove }: Props) {
  const at = (spot: Spot) => pantry.filter((p) => spotOf(p, mode) === spot);

  return (
    <div style={{ position: 'relative', width: W, height: H, perspective: 1900, margin: '0 auto' }}>
      {/* Cuerpo y hueco de la nevera. `isolation` encierra la sombra de dentro (zIndex 2) para que no tape la puerta cerrada. */}
      <div style={{ position: 'absolute', inset: 0, isolation: 'isolate', background: 'var(--nevera)', border: 'var(--trazo)', borderRadius: 12, boxShadow: '8px 8px 0 var(--tinta)' }}>
        <div
          aria-hidden={!open}
          style={{
            position: 'absolute', inset: 10, border: 'var(--trazo)', borderRadius: 4, overflow: 'hidden',
            // Foto casi fotográfica de la nevera por dentro: las baldas del grid caen sobre las de la foto.
            backgroundImage: 'url(/nevera/interior.webp)', backgroundSize: '100% 100%', backgroundColor: 'var(--luz)',
            display: 'grid', gridTemplateRows: '26% 16.8% 13.4% 15.2% 1fr',
          }}>
          {/* Con la puerta cerrada está a oscuras; al abrir se enciende la luz. */}
          <motion.div
            aria-hidden
            initial={false}
            animate={{ opacity: open ? 0 : 1 }}
            transition={{ duration: 0.18, delay: open ? 0.22 : 0 }}
            style={{ position: 'absolute', inset: 0, background: 'var(--oscuro)', zIndex: 2, pointerEvents: 'none' }}
          />
          <Compartment spot="congelador" onMove={onMove} label="congelador" items={at('congelador')} onItem={onItem} open={open} delay={0.3} cold />
          <Compartment spot="balda-1" onMove={onMove} label="balda de arriba" items={at('balda-1')} onItem={onItem} open={open} delay={0.36} />
          <Compartment spot="balda-2" onMove={onMove} label="balda del medio" items={at('balda-2')} onItem={onItem} open={open} delay={0.42} />
          <Compartment spot="balda-3" onMove={onMove} label="balda de abajo" items={at('balda-3')} onItem={onItem} open={open} delay={0.48} />
          <Compartment spot="cajon" onMove={onMove} label="cajón de verduras" items={at('cajon')} onItem={onItem} open={open} delay={0.54} drawer />
        </div>
      </div>

      {/* Puerta: bisagra a la izquierda, dos caras */}
      <motion.div
        initial={false}
        animate={{ rotateY: open ? -112 : 0 }}
        transition={{ type: 'spring', stiffness: 110, damping: 13, mass: 0.9 }}
        style={{ position: 'absolute', inset: 0, transformOrigin: '0% 50%', transformStyle: 'preserve-3d', pointerEvents: 'none' }}>
        <div
          style={{ position: 'absolute', inset: 0, backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden', background: 'var(--nevera)', border: 'var(--trazo)', borderRadius: 12, pointerEvents: open ? 'none' : 'auto' }}>
          <div style={{ position: 'absolute', left: 0, right: 0, top: 110, borderTop: 'var(--trazo)' }} />
          <button
            type="button"
            onClick={onToggle}
            aria-label="Abrir la nevera"
            style={{ position: 'absolute', right: 14, top: 60, width: 18, height: 170, background: 'var(--tinta)', border: 0, borderRadius: 9, cursor: 'pointer' }}
          />
          {doorFront}
        </div>
        <div
          style={{ position: 'absolute', inset: 0, backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden', transform: 'rotateY(180deg)', background: 'var(--nevera)', border: 'var(--trazo)', borderRadius: 12, pointerEvents: open ? 'auto' : 'none' }}>
          <DoorShelf onMove={onMove} top={150} items={at('puerta').slice(0, 3)} onItem={onItem} open={open} />
          <DoorShelf onMove={onMove} top={330} items={at('puerta').slice(3)} onItem={onItem} open={open} />
        </div>
      </motion.div>
    </div>
  );
}

function Compartment({ spot, onMove, label, items, onItem, open, delay, cold, drawer }: { spot: Spot; onMove?: (i: PantryItem, s: Spot) => void; label: string; items: PantryItem[]; onItem: (i: PantryItem) => void; open: boolean; delay: number; cold?: boolean; drawer?: boolean }) {
  return (
    <section
      data-spot={spot}
      aria-label={label}
      style={{ position: 'relative', minHeight: 0, padding: cold ? '22px 22px 18px' : drawer ? '10px 18px 22px' : '8px 14px 6px', display: 'flex', flexWrap: 'wrap', alignContent: drawer ? 'center' : 'flex-end', gap: '10px 4px' }}>
      <AnimatePresence>
        {open &&
          items.map((item, i) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 10, scale: 0.7 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, transition: { duration: 0.1 } }}
              transition={{ type: 'spring', stiffness: 420, damping: 15, delay: delay + i * 0.03 }}>
              <FoodSticker item={item} onPress={() => onItem(item)} onMove={onMove && ((to) => onMove(item, to))} />
            </motion.div>
          ))}
      </AnimatePresence>
      {open && items.length === 0 && (
        <span className="nota" style={{ position: 'absolute', left: 16, bottom: cold ? 18 : 8, fontSize: 15, opacity: 0.7 }}>
          {cold ? 'congelador vacío' : drawer ? 'ni una lechuga' : 'hueco libre'}
        </span>
      )}
    </section>
  );
}

function DoorShelf({ onMove, top, items, onItem, open }: { onMove?: (i: PantryItem, s: Spot) => void; top: number; items: PantryItem[]; onItem: (i: PantryItem) => void; open: boolean }) {
  return (
    <div data-spot="puerta" style={{ position: 'absolute', left: 14, right: 14, top, height: 92, border: 'var(--trazo)', borderTop: 0, display: 'flex', alignItems: 'flex-end', justifyContent: 'center', gap: 6, padding: 6, transform: 'scaleX(-1)' }}>
      {open && items.map((item) => (
        <div key={item.id} style={{ transform: 'scaleX(-1)' }}>
          <FoodSticker item={item} onPress={() => onItem(item)} onMove={onMove && ((to) => onMove(item, to))} />
        </div>
      ))}
    </div>
  );
}
