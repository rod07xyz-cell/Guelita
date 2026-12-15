import { AnimatePresence, motion } from 'motion/react';

import type { ShelfGeometry } from '@/data/geometry';
import type { PantryItem } from '@/data/types';
import type { Spot } from '@/lib/placement';
import { shelfSlots } from '@/lib/shelfLayout';

import { EnterTab } from './EnterTab';
import { PlacedFood } from './PlacedFood';

type Props = {
  geometry: Partial<Record<Spot, ShelfGeometry>>;
  /** Foto del interior: se reutiliza para las partes transparentes que quedan delante (cajón, congelador). */
  photo: string;
  /** Alto del interior en px, para pasar los % de la foto a tamaños. */
  height: number;
  labels: Partial<Record<Spot, string>>;
  itemsAt: (spot: Spot) => PantryItem[];
  open: boolean;
  /** Retraso con el que empieza a aparecer la comida al abrir. */
  delay: number;
  onItem: (item: PantryItem) => void;
  onMove?: (item: PantryItem, spot: Spot) => void;
  onEnter?: (spot: Spot, from: DOMRect) => void;
};

/**
 * La comida colocada dentro de la foto de la nevera o la despensa: cada cosa de pie en su balda,
 * las del fondo más arriba, más pequeñas y en sombra, y lo del cajón detrás de su plástico.
 */
export function StockedShelves({ geometry, photo, height, labels, itemsAt, open, delay, onItem, onMove, onEnter }: Props) {
  const spots = Object.keys(geometry) as Spot[];
  return (
    <>
      {spots.map((spot, s) => {
        const g = geometry[spot]!;
        const items = itemsAt(spot);
        const slots = shelfSlots(items.length, items.length * 3 + s);
        const crowded = items.length > 3;
        return (
          <div key={spot}>
            {/* Banda de la balda: se toca para meterse dentro y recibe lo que arrastras (data-spot). */}
            <section
              data-spot={spot}
              aria-label={labels[spot]}
              onClick={(e) => {
                if (open && onEnter) onEnter(spot, e.currentTarget.getBoundingClientRect());
              }}
              style={{ position: 'absolute', left: 0, right: 0, top: `${g.band[0]}%`, height: `${g.band[1] - g.band[0]}%`, cursor: open && onEnter ? 'zoom-in' : undefined }}>
              {open && onEnter && <EnterTab label={labels[spot] ?? spot} onPress={(r) => onEnter(spot, r)} />}
              {open && items.length === 0 && (
                <span className="nota" style={{ position: 'absolute', left: 16, bottom: '18%', fontSize: 15, opacity: 0.65, pointerEvents: 'none' }}>hueco libre</span>
              )}
            </section>
            <AnimatePresence>
              {open &&
                slots.map((slot, i) => {
                  const item = items[i];
                  const [a, b] = g.x[slot.row];
                  const back = slot.row === 'fondo';
                  return (
                    <motion.div
                      key={item.id}
                      initial={{ opacity: 0, y: -14 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.6, transition: { duration: 0.18 } }}
                      transition={{ type: 'spring', stiffness: 420, damping: 20, delay: delay + s * 0.05 + i * 0.03 }}
                      style={{
                        position: 'absolute', left: `${a + (b - a) * slot.x}%`, top: `${g.floor[slot.row]}%`,
                        translateX: '-50%', translateY: '-100%', zIndex: 10 + s * 2 + (back ? 0 : 1),
                      }}>
                      <PlacedFood
                        item={item}
                        h={(height * g.h * (back ? 0.8 : 1)) / 100}
                        back={back}
                        double={!crowded}
                        shared
                        onPress={() => onItem(item)}
                        onMove={onMove && ((to) => onMove(item, to))}
                      />
                    </motion.div>
                  );
                })}
            </AnimatePresence>
            {/* Plástico del cajón o cristal del congelador por delante de la comida. */}
            {g.front && (
              <div
                aria-hidden
                style={{
                  position: 'absolute', pointerEvents: 'none', zIndex: 10 + s * 2 + 1,
                  top: `${g.front.top}%`, bottom: `${100 - g.front.bottom}%`, left: `${g.front.left}%`, right: `${g.front.right}%`,
                  backgroundImage: `url(${photo})`, opacity: g.front.opacity,
                  // Mismo trozo de foto que hay debajo, para que encaje exacto.
                  backgroundSize: `${(100 / (100 - g.front.left - g.front.right)) * 100}% ${(100 / (g.front.bottom - g.front.top)) * 100}%`,
                  backgroundPosition: `${(g.front.left / (g.front.left + g.front.right)) * 100}% ${(g.front.top / (g.front.top + 100 - g.front.bottom)) * 100}%`,
                }}
              />
            )}
          </div>
        );
      })}
    </>
  );
}
