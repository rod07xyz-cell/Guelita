import { motion } from 'motion/react';

import { useRef } from 'react';

import { FOOD_IMAGES } from '@/data/foodImages';
import type { PantryItem } from '@/data/types';
import { categoryOf } from '@/lib/category';
import { daysUntil } from '@/lib/dates';
import type { Spot } from '@/lib/placement';

/**
 * Cada alimento es una pegatina recortada que vive en su balda.
 * De momento es el nombre rotulado; cuando estén las imágenes (fotos recortadas o ilustración)
 * se pinta aquí la imagen de /comida/<id>.webp sin tocar el resto de la app.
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

type Props = { item: PantryItem; onPress?: () => void; onMove?: (spot: Spot) => void };

export function FoodSticker({ item, onPress, onMove }: Props) {
  const dragged = useRef(false);
  const cat = categoryOf(item);
  const photo = FOOD_IMAGES.has(cat);
  const d = daysUntil(item.expiresAt);
  const urgent = d !== undefined && d <= 1;
  const soon = d !== undefined && d <= 3;
  // Inclinación y color estables por producto, para que la nevera no "baile" en cada render.
  const seed = [...item.id].reduce((a, c) => a + c.charCodeAt(0), 0);
  const tilt = ((seed % 9) - 4) * 1.2;
  const bg = TONES[seed % TONES.length];

  return (
    <motion.button
      layoutId={`comida-${item.ingredientId ?? item.name}`}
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
        rotate: tilt,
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
        filter: urgent ? 'saturate(0.6)' : undefined,
        maxWidth: 104,
      }}>
      {photo && (
        <img src={`/comida/${cat}.webp`} alt="" draggable={false} style={{ display: 'block', width: 64, height: 64, objectFit: 'contain', margin: '0 auto 2px' }} />
      )}
      {item.name}
      {soon && (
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
      {item.stock === 'poco' && (
        <span style={{ position: 'absolute', left: -6, bottom: -10, rotate: '-6deg', fontFamily: 'var(--f-nota)', fontSize: 14, color: 'var(--boli)', fontWeight: 400, whiteSpace: 'nowrap' }}>
          queda poco
        </span>
      )}
    </motion.button>
  );
}
