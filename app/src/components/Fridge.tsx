import { motion } from 'motion/react';
import type { ReactNode } from 'react';

import { FRIDGE_GEOMETRY, FRIDGE_PHOTO } from '@/data/geometry';
import { SCENES } from '@/data/shelfScenes';
import type { PantryItem } from '@/data/types';
import { spotOf, type FridgeMode, type Spot } from '@/lib/placement';

import { PlacedFood } from './PlacedFood';
import { StockedShelves } from './StockedShelves';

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
  /** Meterse en una balda: se pasa la balda y dónde está en pantalla para arrancar el viaje desde ahí. */
  onEnter?: (spot: Spot, from: DOMRect) => void;
};

const W = 320;
const H = 574;
/** Alto de la foto por dentro: el cuerpo menos el marco de 10 px de cada lado (la foto es 1520×2688). */
const INNER_H = H - 20;
const PHOTO = FRIDGE_PHOTO;
const DOOR_OUT = '/nevera/puerta-fuera.webp';
const DOOR_IN = '/nevera/puerta-dentro.webp';
/** Color del casco de la nevera, el blanco roto de las fotos. */
const CASCO = '#F4F0E8';
const LABELS: Partial<Record<Spot, string>> = { congelador: 'congelador', 'balda-1': 'balda de arriba', 'balda-2': 'balda del medio', 'balda-3': 'balda de abajo', cajon: 'cajón de verduras' };

export function Fridge({ open, onToggle, pantry, onItem, doorFront, mode, onMove, onEnter }: Props) {
  const at = (spot: Spot) => pantry.filter((p) => spotOf(p, mode) === spot);

  return (
    <div style={{ position: 'relative', width: W, height: H, perspective: 1900, margin: '0 auto' }}>
      {/* Cuerpo y hueco de la nevera */}
      {/* Sombra en el suelo: la nevera está de pie en la cocina, no pegada a la pantalla. */}
      <div aria-hidden style={{ position: 'absolute', left: '6%', right: '6%', bottom: -14, height: 24, borderRadius: '50%', background: 'rgba(35,39,26,0.28)', filter: 'blur(10px)' }} />
      <div style={{ position: 'absolute', inset: 0, background: CASCO, border: '1px solid #D9D1C2', borderRadius: 14 }}>
        <div
          aria-hidden={!open}
          style={{
            position: 'absolute', inset: 10, borderRadius: 6, overflow: 'hidden', boxShadow: 'inset 0 0 0 1px rgba(0,0,0,0.08)',
            // Foto casi fotográfica de la nevera por dentro: la comida se coloca encima de sus baldas.
            backgroundImage: `url(${PHOTO})`, backgroundSize: '100% 100%', backgroundColor: 'var(--luz)',
          }}>
          <StockedShelves scenes={SCENES} geometry={FRIDGE_GEOMETRY} photo={PHOTO} height={INNER_H} labels={LABELS} itemsAt={at} open={open} delay={0.3} onItem={onItem} onMove={onMove} onEnter={onEnter} />
          {/* Con la puerta cerrada está a oscuras; al abrir se enciende la luz. */}
          <motion.div
            aria-hidden
            initial={false}
            animate={{ opacity: open ? 0 : 1 }}
            transition={{ duration: 0.18, delay: open ? 0.22 : 0 }}
            style={{ position: 'absolute', inset: 0, background: 'var(--oscuro)', zIndex: 50, pointerEvents: 'none' }}
          />
        </div>
      </div>

      {/* Puerta: bisagra a la izquierda, dos caras */}
      <motion.div
        initial={false}
        animate={{ rotateY: open ? -112 : 0 }}
        transition={{ type: 'spring', stiffness: 110, damping: 13, mass: 0.9 }}
        style={{ position: 'absolute', inset: 0, transformOrigin: '0% 50%', transformStyle: 'preserve-3d', pointerEvents: 'none' }}>
        <div
          style={{ position: 'absolute', inset: 0, backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden', background: `${CASCO} url(${DOOR_OUT}) center / cover`, border: '1px solid #D9D1C2', borderRadius: 14, overflow: 'hidden', pointerEvents: open ? 'none' : 'auto' }}>
          {/* Toda la puerta se puede tocar para abrirla; la manilla es la de la foto. */}
          <button type="button" onClick={onToggle} aria-label="Abrir la nevera" style={{ position: 'absolute', inset: 0, background: 'transparent', border: 0, cursor: 'pointer' }} />
          {doorFront}
        </div>
        <div
          style={{ position: 'absolute', inset: 0, backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden', transform: 'rotateY(180deg)', background: `${CASCO} url(${DOOR_IN}) center / cover`, border: '1px solid #D9D1C2', borderRadius: 14, pointerEvents: open ? 'auto' : 'none' }}>
          <DoorShelf onEnter={onEnter} onMove={onMove} top={150} items={at('puerta').slice(0, 3)} onItem={onItem} open={open} />
          <DoorShelf onEnter={onEnter} onMove={onMove} top={330} items={at('puerta').slice(3)} onItem={onItem} open={open} />
        </div>
      </motion.div>
    </div>
  );
}

function DoorShelf({ onEnter, onMove, top, items, onItem, open }: { onEnter?: (s: Spot, r: DOMRect) => void; onMove?: (i: PantryItem, s: Spot) => void; top: number; items: PantryItem[]; onItem: (i: PantryItem) => void; open: boolean }) {
  // Bandeja de la puerta: la comida de pie dentro y el frontal de plástico por delante, tapando la parte de abajo.
  return (
    <div data-spot="puerta" onClick={(e) => { if (open && onEnter) onEnter('puerta', e.currentTarget.getBoundingClientRect()); }}
      style={{ cursor: onEnter && open ? 'zoom-in' : undefined, position: 'absolute', left: 14, right: 14, top, height: 92, display: 'flex', alignItems: 'flex-end', justifyContent: 'center', padding: '0 8px 10px', transform: 'scaleX(-1)' }}>
      {open && items.map((item, i) => (
        <div key={item.id} style={{ transform: 'scaleX(-1)', marginLeft: i ? -10 : 0 }} onClick={(e) => e.stopPropagation()}>
          <PlacedFood item={item} h={62} onPress={() => onItem(item)} onMove={onMove && ((to) => onMove(item, to))} />
        </div>
      ))}
      <span aria-hidden style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 38, background: 'rgba(255,253,247,0.86)', border: 'var(--trazo)', pointerEvents: 'none' }} />
    </div>
  );
}
