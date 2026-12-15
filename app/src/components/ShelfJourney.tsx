import { AnimatePresence, motion, useReducedMotion, type PanInfo } from 'motion/react';
import { useEffect, useState } from 'react';

import type { PantryItem } from '@/data/types';
import type { Spot } from '@/lib/placement';
import { daysUntil } from '@/lib/dates';
import { shelfScale, shelfSlots } from '@/lib/shelfLayout';

import { PlacedFood } from './PlacedFood';

export type Shelf = {
  spot: Spot;
  /** Nombre en voz de la güela, va de rótulo arriba. */
  label: string;
  /** Foto de esa balda vista de cerca. */
  bg: string;
  /** Lo que dice la güela si está vacía. */
  empty: string;
  /** Dónde se apoyan las cosas en la foto de cerca (en % de alto): el fondo de la balda y el borde de delante. */
  floor?: { fondo: number; delante: number };
  /** Desde qué alto (en %) el plástico del cajón o de la bandeja de la puerta queda por delante de la comida. */
  glass?: number;
};

const FLOOR = { fondo: 67, delante: 91 };
const BAR = 64;

type Props = {
  /** Nevera o despensa: solo cambia el rótulo y el mapa pequeño. */
  place: 'nevera' | 'despensa';
  shelves: Shelf[];
  index: number;
  onIndex: (i: number) => void;
  /** Rectángulo de la balda en pantalla cuando se pulsó: desde ahí arranca el viaje. */
  from: DOMRect | null;
  itemsAt: (spot: Spot) => PantryItem[];
  onItem: (item: PantryItem) => void;
  onClose: () => void;
  /** Foto real de la balda (la de la nevera entera, con esa balda llena según lo que haya) y su franja en %. */
  photo?: (spot: Spot) => { src: string; band: [number, number]; aspect: number } | null;
};

/**
 * Entrar en una balda: la cámara se mete desde la balda que tocaste hasta tenerla delante de las
 * narices, con la comida en perspectiva (lo del fondo más pequeño y en sombra). Deslizando arriba o
 * abajo se viaja a la balda de al lado, como si bajaras la mirada.
 */
export function ShelfJourney({ place, shelves, index, onIndex, from, itemsAt, onItem, onClose, photo }: Props) {
  const reduce = useReducedMotion();
  const [dir, setDir] = useState(1);
  const vw = Math.min(window.innerWidth, 430);
  const shelf = shelves[index];
  // Con foto real: la misma foto de la nevera ampliada hasta que la balda llena el ancho (y algo más).
  const shot = photo?.(shelf.spot) ?? null;
  const cut: [number, number] = shot ? [Math.max(0, shot.band[0] - 2), Math.min(100, shot.band[1] + 1)] : [0, 100];
  // Se amplía la balda un 45 %, salvo que sea tan alta (la puerta) que no dejara sitio a la lista de abajo.
  const maxSceneH = window.innerHeight - BAR - 280;
  const zoom = shot ? Math.min(1.45, (maxSceneH * shot.aspect * 100) / (vw * (cut[1] - cut[0]))) : 1.45;
  const photoW = vw * zoom;
  const photoH = shot ? photoW / shot.aspect : 0;
  const sceneH = shot ? (photoH * (cut[1] - cut[0])) / 100 : Math.min(window.innerHeight - BAR - 150, vw * 1.25);

  const go = (to: number) => {
    if (to < 0 || to >= shelves.length || to === index) return;
    setDir(to > index ? 1 : -1);
    onIndex(to);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowDown') go(index + 1);
      if (e.key === 'ArrowUp') go(index - 1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  // El viaje: la escena empieza encogida y recortada encima de la balda real, y se abre hasta ocupar la pantalla.
  const left = (window.innerWidth - vw) / 2;
  let start: Record<string, number | string> = { opacity: 0 };
  if (from && !reduce) {
    const s = from.width / vw;
    const visible = Math.min(sceneH, from.height / s);
    const cut = Math.max(0, (sceneH - visible) / 2);
    start = {
      x: from.left + from.width / 2 - (left + vw / 2),
      y: from.top + from.height / 2 - (BAR + sceneH / 2),
      scale: s,
      clipPath: `inset(${cut}px 0px ${cut}px 0px)`,
      opacity: 1,
    };
  }
  const end = { x: 0, y: 0, scale: 1, clipPath: 'inset(0px 0px 0px 0px)', opacity: 1 };
  const travel = { type: 'spring' as const, stiffness: 140, damping: 22, mass: 0.9 };

  const onDragEnd = (_: unknown, info: PanInfo) => {
    if (info.offset.y < -60 || info.velocity.y < -500) go(index + 1);
    else if (info.offset.y > 60 || info.velocity.y > 500) go(index - 1);
  };

  const items = itemsAt(shelf.spot);
  const slots = shelfSlots(items.length, items.length * 5, shelf.spot === 'puerta');
  const h = (sceneH * shelfScale(items.length)) / 8;
  const perRow = Math.max(1, slots.filter((x) => x.row === 'delante').length);
  const floor = shelf.floor ?? FLOOR;

  return (
    <motion.div role="dialog" aria-label={`${place === 'nevera' ? 'Nevera' : 'Despensa'}: ${shelf.label}`} style={{ position: 'fixed', inset: 0, zIndex: 15 }}>
      {/* Telón de tinta: se apaga la cocina mientras la cámara se acerca. */}
      <motion.div
        aria-hidden
        initial={{ opacity: 0 }}
        animate={{ opacity: 1, transition: { delay: reduce ? 0 : 0.12, duration: 0.3 } }}
        exit={{ opacity: 0, transition: { duration: 0.25 } }}
        style={{ position: 'absolute', inset: 0, background: 'var(--oliva)' }}
      />

      <motion.header
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0, transition: { delay: reduce ? 0 : 0.35 } }}
        exit={{ opacity: 0, transition: { duration: 0.1 } }}
        style={{ position: 'absolute', top: 0, left, width: vw, height: BAR, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 18px' }}>
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.h2
            key={shelf.spot}
            className="titulo"
            initial={{ opacity: 0, y: dir * 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -dir * 14 }}
            style={{ fontSize: 20, color: 'var(--crema)' }}>
            {shelf.label}
          </motion.h2>
        </AnimatePresence>
        <button type="button" onClick={onClose} style={{ background: 'none', border: 0, fontSize: 15, fontWeight: 700, color: 'var(--crema)', cursor: 'pointer', padding: 6 }}>
          Volver
        </button>
      </motion.header>

      {/* La escena: se abre desde la balda que tocaste. */}
      <motion.div
        initial={start}
        animate={end}
        exit={{ ...start, transition: { type: 'spring', stiffness: 220, damping: 30 } }}
        transition={reduce ? { duration: 0.2 } : travel}
        style={{ position: 'absolute', top: BAR, left, width: vw, height: sceneH, overflow: 'hidden', transformOrigin: '50% 50%', background: '#E9E4D8' }}>
        <AnimatePresence initial={false} custom={dir}>
          <motion.div
            key={shelf.spot}
            custom={dir}
            variants={{
              in: (d: number) => (reduce ? { opacity: 0 } : { y: `${d * 100}%` }),
              here: { y: '0%', opacity: 1 },
              out: (d: number) => (reduce ? { opacity: 0 } : { y: `${-d * 100}%` }),
            }}
            initial="in"
            animate="here"
            exit="out"
            transition={reduce ? { duration: 0.15 } : { type: 'spring', stiffness: 170, damping: 24 }}
            drag={shelves.length > 1 ? 'y' : false}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={0.35}
            onDragEnd={onDragEnd}
            style={{
              position: 'absolute', inset: 0, touchAction: 'none',
              ...(shot
                ? { backgroundImage: `url(${shot.src})`, backgroundRepeat: 'no-repeat', backgroundSize: `${photoW}px ${photoH}px`, backgroundPosition: `${-(photoW - vw) / 2}px ${(-photoH * cut[0]) / 100}px` }
                : { backgroundImage: `url(${shelf.bg})`, backgroundSize: 'cover', backgroundPosition: 'center' }),
            }}>
            {!shot && slots.map((slot, i) => {
              const item = items[i];
              const back = slot.row === 'fondo';
              return (
                <motion.div
                  key={item.id}
                  initial={reduce ? false : { y: -40, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ type: 'spring', stiffness: 380, damping: 18, delay: (from ? 0.28 : 0.08) + (back ? 0 : 0.12) + i * 0.025 }}
                  style={{ position: 'absolute', left: `${(back ? 0.12 + slot.x * 0.76 : 0.04 + slot.x * 0.92) * 100}%`, top: `${floor[slot.row]}%`, zIndex: slot.z, translateX: '-50%', translateY: '-100%' }}>
                  <PlacedFood item={item} h={back ? h * 0.78 : h} back={back} label={!back} double={items.length <= 3} maxW={(vw * 0.94) / perRow + 18} onPress={() => onItem(item)} />
                </motion.div>
              );
            })}
            {!shot && shelf.glass !== undefined && (
              <span aria-hidden style={{ position: 'absolute', inset: 0, zIndex: 250, pointerEvents: 'none', backgroundImage: `url(${shelf.bg})`, backgroundSize: 'cover', backgroundPosition: 'center', clipPath: `inset(${shelf.glass}% 0 0 0)`, opacity: 0.4 }} />
            )}
            {!shot && items.length === 0 && (
              <p className="nota cartel" style={{ position: 'absolute', left: 24, right: 24, top: '38%', margin: 0, fontSize: 24, textAlign: 'center', rotate: '-2deg' }}>{shelf.empty}</p>
            )}
          </motion.div>
        </AnimatePresence>
      </motion.div>

      {/* Debajo: el mapa de baldas y la lista ordenada de lo que hay en esta. */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1, transition: { delay: reduce ? 0 : 0.4 } }}
        exit={{ opacity: 0, transition: { duration: 0.1 } }}
        style={{ position: 'absolute', top: BAR + sceneH, bottom: 0, left, width: vw, display: 'flex', gap: 16, padding: '18px 18px 24px', background: 'var(--crema)' }}>
        <nav aria-label={place === 'nevera' ? 'Baldas de la nevera' : 'Estantes de la despensa'} style={{ display: 'flex', flexDirection: 'column', gap: 4, width: 46, flex: '0 0 46px', alignSelf: 'flex-start', padding: 5, borderRadius: 8, background: place === 'nevera' ? '#FFFCF6' : 'var(--oliva)', boxShadow: 'inset 0 0 0 1px rgba(60,68,30,0.2)' }}>
          {shelves.map((s, i) => (
            <button
              key={s.spot}
              type="button"
              aria-label={s.label}
              aria-current={i === index}
              onClick={() => go(i)}
              style={{ height: 12, border: 0, borderRadius: 3, padding: 0, cursor: 'pointer', background: i === index ? 'var(--terracota)' : 'rgba(60,68,30,0.18)' }}
            />
          ))}
        </nav>
        <div style={{ flex: 1, minWidth: 0, overflowY: 'auto' }}>
          {items.length === 0 ? (
            <p style={{ margin: 0, fontSize: 15, fontWeight: 600, color: 'var(--oliva)' }}>{shelf.empty}</p>
          ) : (
            <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
              {items.map((item) => {
                const d = daysUntil(item.expiresAt);
                const aviso = d !== undefined && d <= 3 ? (d <= 0 ? 'caduca hoy' : d === 1 ? 'caduca mañana' : `caduca en ${d} días`) : item.stock === 'poco' ? 'queda poco' : '';
                return (
                  <li key={item.id} style={{ borderBottom: '1px solid rgba(60,68,30,0.12)' }}>
                    <button type="button" onClick={() => onItem(item)} style={{ display: 'flex', width: '100%', alignItems: 'center', justifyContent: 'space-between', gap: 10, padding: '11px 2px', background: 'none', border: 0, cursor: 'pointer', textAlign: 'left' }}>
                      <span style={{ fontSize: 16, fontWeight: 700, color: 'var(--oliva-oscuro)' }}>{item.name}</span>
                      {aviso && <span style={{ fontSize: 12, fontWeight: 800, color: d !== undefined && d <= 1 ? 'var(--terracota)' : 'var(--oliva)' }}>{aviso}</span>}
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
          <p style={{ margin: '12px 0 0', fontSize: 12, fontWeight: 600, color: 'rgba(60,68,30,0.6)' }}>Desliza la foto arriba o abajo para ir a otra balda.</p>
        </div>
      </motion.div>
    </motion.div>
  );
}
