import { motion } from 'motion/react';

import { useRef } from 'react';

import { photoOf } from '@/data/foodImages';
import type { PantryItem } from '@/data/types';
import { daysUntil } from '@/lib/dates';
import type { Spot } from '@/lib/placement';

/**
 * Cada alimento vive en su balda. Si su tipo tiene foto (/comida/<tipo>.webp, render casi
 * fotográfico y genérico) se ve la foto con una etiqueta de cinta con su nombre; si no,
 * una pegatina rotulada.
 */
const TONES = ['#FFFDF7', '#F5C230', '#9ED8C3', '#FFD3C7'];

/** Busca la balda que hay bajo el dedo al soltar (las baldas llevan data-spot). */
function spotAt(x: number, y: number): Spot | null {
  for (const el of document.elementsFromPoint(x, y)) {
    const spot = (el as HTMLElement).dataset?.spot;
    if (spot) return spot as Spot;
  }
  return null;
}

type Props = {
  item: PantryItem;
  onPress?: () => void;
  onMove?: (spot: Spot) => void;
  /** Tamaño de la foto: 1 en la nevera vista entera; más dentro de una balda. */
  size?: number;
  /** Al fondo de la balda: más pequeño, sin etiqueta y algo más en sombra. */
  back?: boolean;
  /** Dentro de una balda no hace falta el viaje compartido con la bolsa. */
  shared?: boolean;
};

export function FoodSticker({ item, onPress, onMove, size = 1, back = false, shared = true }: Props) {
  const dragged = useRef(false);
  const src = photoOf(item);
  const photo = Boolean(src);
  const d = daysUntil(item.expiresAt);
  const urgent = d !== undefined && d <= 1;
  const soon = d !== undefined && d <= 3;
  // Inclinación y color estables por producto, para que la nevera no "baile" en cada render.
  const seed = [...item.id].reduce((a, c) => a + c.charCodeAt(0), 0);
  const tilt = ((seed % 9) - 4) * 1.2;
  const bg = TONES[seed % TONES.length];

  return (
    <motion.button
      layoutId={shared ? `comida-${item.ingredientId ?? item.name}` : undefined}
      type="button"
      onClick={() => {
        if (dragged.current) {
          dragged.current = false;
          return;
        }
        onPress?.();
      }}
      drag={Boolean(onMove)}
      dragSnapToOrigin
      dragMomentum={false}
      whileDrag={{ scale: 1.15, zIndex: 30, rotate: 0 }}
      onDragStart={() => {
        dragged.current = true;
      }}
      onDragEnd={(e) => {
        const p = 'clientX' in e ? (e as PointerEvent) : null;
        const spot = p ? spotAt(p.clientX, p.clientY) : null;
        if (spot && onMove) onMove(spot);
      }}
      aria-label={`${item.name}${item.stock === 'poco' ? ', queda poco' : ''}${urgent ? ', caduca ya' : ''}`}
      whileTap={{ scale: 0.92 }}
      style={{
        position: 'relative',
        rotate: photo ? tilt / 2 : tilt,
        padding: photo ? '0 2px' : '6px 9px',
        border: photo ? 0 : 'var(--trazo)',
        borderRadius: 10,
        background: photo ? 'transparent' : bg,
        touchAction: onMove ? 'none' : undefined,
        fontFamily: 'var(--f-texto)',
        fontWeight: 800,
        fontSize: 13,
        lineHeight: 1.1,
        cursor: onMove ? 'grab' : 'pointer',
        opacity: item.stock === 'poco' ? 0.78 : 1,
        filter: [urgent && 'saturate(0.6)', back && 'brightness(0.82)'].filter(Boolean).join(' ') || undefined,
        maxWidth: 104 * size,
      }}>
      {photo ? (
        <>
          <img
            src={src!}
            alt=""
            draggable={false}
            style={{ display: 'block', width: 66 * size, height: 52 * size, objectFit: 'contain', objectPosition: 'bottom', margin: '0 auto', filter: 'drop-shadow(0 3px 2px rgba(22,20,18,0.35))' }}
          />
          {/* Etiqueta de cinta de carrocero con el nombre: lo realista es la comida, la letra es de la güela. */}
          {!back && <span
            style={{
              display: 'inline-block', marginTop: -4, padding: '1px 6px', rotate: `${-tilt}deg`,
              background: '#F3E9C6', borderLeft: '2px dashed rgba(22,20,18,0.25)', borderRight: '2px dashed rgba(22,20,18,0.25)',
              fontSize: 11.5 * Math.min(size, 1.3), fontWeight: 800, whiteSpace: 'nowrap', maxWidth: 96 * size, overflow: 'hidden', textOverflow: 'ellipsis',
            }}>
            {item.name}
          </span>}
        </>
      ) : (
        item.name
      )}
      {soon && !back && (
        <span
          style={{
            position: 'absolute', right: -8, top: -10, rotate: '12deg',
            background: urgent ? 'var(--tomate)' : 'var(--boli)', color: 'var(--nevera)',
            border: '2px solid var(--tinta)', borderRadius: 999, padding: '2px 6px',
            fontSize: 10, fontWeight: 800, whiteSpace: 'nowrap',
          }}>
          {d !== undefined && d <= 0 ? '¡hoy!' : d === 1 ? '¡mañana!' : `${d} días`}
        </span>
      )}
      {item.stock === 'poco' && !back && (
        <span style={{ position: 'absolute', left: -6, bottom: -10, rotate: '-6deg', fontFamily: 'var(--f-nota)', fontSize: 14, color: 'var(--boli)', fontWeight: 400, whiteSpace: 'nowrap' }}>
          queda poco
        </span>
      )}
    </motion.button>
  );
}
