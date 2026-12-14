import { motion } from 'motion/react';

import type { PantryItem } from '@/data/types';
import { daysUntil } from '@/lib/dates';

/**
 * Cada alimento es una pegatina recortada que vive en su balda.
 * De momento es el nombre rotulado; cuando estén las imágenes (fotos recortadas o ilustración)
 * se pinta aquí la imagen de /comida/<id>.webp sin tocar el resto de la app.
 */
const TONES = ['#FFFDF7', '#F5C230', '#9ED8C3', '#FFD3C7'];

export function FoodSticker({ item, onPress }: { item: PantryItem; onPress?: () => void }) {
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
      onClick={onPress}
      aria-label={`${item.name}${item.stock === 'poco' ? ', queda poco' : ''}${urgent ? ', caduca ya' : ''}`}
      whileTap={{ scale: 0.92 }}
      style={{
        position: 'relative',
        rotate: tilt,
        padding: '6px 9px',
        border: 'var(--trazo)',
        borderRadius: 10,
        background: bg,
        fontFamily: 'var(--f-texto)',
        fontWeight: 800,
        fontSize: 13,
        lineHeight: 1.1,
        cursor: 'pointer',
        opacity: item.stock === 'poco' ? 0.78 : 1,
        filter: urgent ? 'saturate(0.6)' : undefined,
        maxWidth: 104,
      }}>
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
