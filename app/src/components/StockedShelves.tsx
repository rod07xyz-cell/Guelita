import { AnimatePresence, motion } from 'motion/react';

import type { ShelfGeometry } from '@/data/geometry';
import { pickScene, type Scene } from '@/data/shelfScenes';
import type { PantryItem } from '@/data/types';
import { daysUntil } from '@/lib/dates';
import type { Spot } from '@/lib/placement';
import { shelfSlots } from '@/lib/shelfLayout';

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
  /** Fotos de la misma nevera con baldas llenas: si hay una que encaje, se usa en vez de los recortes. */
  scenes?: Scene[];
};

/**
 * La comida colocada dentro de la foto de la nevera o la despensa: cada cosa de pie en su balda,
 * las del fondo más arriba, más pequeñas y en sombra, y lo del cajón detrás de su plástico.
 */
export function StockedShelves({ geometry, photo, height, labels, itemsAt, open, delay, onItem, onMove, onEnter, scenes = [] }: Props) {
  const spots = Object.keys(geometry) as Spot[];
  return (
    <>
      {spots.map((spot, s) => {
        const g = geometry[spot]!;
        const items = itemsAt(spot);
        const slots = shelfSlots(items.length, items.length * 3 + s);
        const crowded = items.length > 3;
        const scene = pickScene(scenes, spot, items);
        const urgent = items.filter((i) => {
          const d = daysUntil(i.expiresAt);
          return d !== undefined && d <= 1;
        }).length;
        return (
          <div key={spot}>
            {/* Banda de la balda: se toca para meterse dentro y recibe lo que arrastras (data-spot). */}
            <section
              data-spot={spot}
              role={open && onEnter ? 'button' : undefined}
              tabIndex={open && onEnter ? 0 : undefined}
              aria-label={`Ver de cerca: ${labels[spot]}`}
              onClick={(e) => {
                if (open && onEnter) onEnter(spot, e.currentTarget.getBoundingClientRect());
              }}
              onKeyDown={(e) => {
                if (open && onEnter && (e.key === 'Enter' || e.key === ' ')) {
                  e.preventDefault();
                  onEnter(spot, e.currentTarget.getBoundingClientRect());
                }
              }}
              style={{ position: 'absolute', left: 0, right: 0, top: `${g.band[0]}%`, height: `${g.band[1] - g.band[0]}%`, cursor: open && onEnter ? 'zoom-in' : undefined }}>
              {open && items.length === 0 && (
                <span style={{ position: 'absolute', left: 16, bottom: '18%', fontSize: 12, fontWeight: 600, color: 'rgba(60,68,30,0.45)', pointerEvents: 'none' }}>vacía</span>
              )}
            </section>
            {/* Foto de la balda llena: el mismo encuadre que la nevera vacía, recortado a esta balda. */}
            <AnimatePresence>
              {open && scene && (
                <motion.div
                  key={scene.src}
                  aria-hidden
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1, transition: { delay: delay + s * 0.06, duration: 0.35 } }}
                  exit={{ opacity: 0, transition: { duration: 0.25 } }}
                  style={{ position: 'absolute', inset: 0, zIndex: 5, pointerEvents: 'none', backgroundImage: `url(${scene.src})`, backgroundSize: '100% 100%', clipPath: `inset(${g.band[0]}% 0 ${100 - g.band[1]}% 0)` }}
                />
              )}
            </AnimatePresence>
            {open && scene && urgent > 0 && (
              <span style={{ position: 'absolute', right: 8, top: `${g.band[0] + 1.5}%`, zIndex: 40, pointerEvents: 'none', padding: '2px 8px', borderRadius: 999, background: 'var(--terracota)', color: '#FFFCF6', fontSize: 11, fontWeight: 800 }}>
                {urgent} caduca{urgent > 1 ? 'n' : ''}
              </span>
            )}
            <AnimatePresence>
              {open && !scene &&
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
