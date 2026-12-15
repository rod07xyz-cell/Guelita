import { motion } from 'motion/react';
import { useRef, type CSSProperties } from 'react';

import { photoOf } from '@/data/foodImages';
import type { PantryItem } from '@/data/types';
import { daysUntil } from '@/lib/dates';
import type { Spot } from '@/lib/placement';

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
  /** Alto de la foto en px: depende de la balda y de si está delante o al fondo. */
  h: number;
  /** Al fondo de la balda: le llega menos luz. */
  back?: boolean;
  /** Si hay de sobra se ve otra unidad detrás (dos cartones, dos bandejas…). */
  double?: boolean;
  /** Nombre en cinta de carrocero: solo de cerca, en la nevera entera estorba. */
  label?: boolean;
  /** Ancho máximo en px, para que en una balda llena quepa todo. */
  maxW?: number;
  /** Vuela desde la bolsa hasta aquí al vaciarla (mismo layoutId que la pegatina de la bolsa). */
  shared?: boolean;
  onPress?: () => void;
  onMove?: (spot: Spot) => void;
};

/**
 * Un alimento puesto en su sitio, no pegado encima: foto recortada de pie sobre la balda, con su
 * sombra de contacto, más oscuro si está al fondo y con otra unidad detrás si hay de sobra.
 * Si queda poco se ve una sola unidad y más pequeña. Sin foto, una pegatina rotulada.
 */
export function PlacedFood({ item, h, back = false, double = false, label = false, shared = false, maxW, onPress, onMove }: Props) {
  const dragged = useRef(false);
  const src = photoOf(item);
  const d = daysUntil(item.expiresAt);
  const urgent = d !== undefined && d <= 1;
  const soon = d !== undefined && d <= 3;
  const poco = item.stock === 'poco';
  const height = poco ? h * 0.78 : h;
  const seed = [...item.id].reduce((a, c) => a + c.charCodeAt(0), 0);
  const tilt = ((seed % 5) - 2) * 0.8;

  const img = (extra?: CSSProperties) => (
    <img src={src!} alt="" draggable={false} style={{ display: 'block', height, width: 'auto', maxWidth: Math.min(height * 1.9, maxW ?? Infinity), objectFit: 'contain', objectPosition: 'bottom', ...extra }} />
  );

  return (
    <motion.button
      layoutId={shared ? `comida-${item.ingredientId ?? item.name}` : undefined}
      type="button"
      aria-label={`${item.name}${poco ? ', queda poco' : ''}${urgent ? ', caduca ya' : ''}`}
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
      whileDrag={{ scale: 1.2, zIndex: 300 }}
      whileTap={{ scale: 0.94 }}
      onDragStart={() => {
        dragged.current = true;
      }}
      onDragEnd={(e) => {
        const p = 'clientX' in e ? (e as PointerEvent) : null;
        const spot = p ? spotAt(p.clientX, p.clientY) : null;
        if (spot && onMove) onMove(spot);
      }}
      style={{
        position: 'relative', display: 'block', padding: 0, border: 0, background: 'transparent', cursor: onMove ? 'grab' : 'pointer',
        touchAction: onMove ? 'none' : undefined, rotate: tilt,
        filter: [back && 'brightness(0.8) saturate(0.9)', urgent && 'saturate(0.65)'].filter(Boolean).join(' ') || undefined,
      }}>
      {src ? (
        <>
          {/* Sombra de contacto con la balda: es lo que hace que parezca apoyado y no flotando. */}
          <span aria-hidden style={{ position: 'absolute', left: '8%', right: '8%', bottom: -3, height: Math.max(5, height * 0.12), borderRadius: '50%', background: 'rgba(40,30,20,0.38)', filter: 'blur(3px)' }} />
          {double && !poco && (
            <span aria-hidden style={{ position: 'absolute', left: '22%', bottom: height * 0.06, filter: 'brightness(0.78)' }}>{img()}</span>
          )}
          <span style={{ position: 'relative', display: 'block' }}>{img()}</span>
        </>
      ) : (
        <span style={{ display: 'block', padding: '4px 7px', border: 'var(--trazo)', background: 'var(--nevera)', fontWeight: 800, fontSize: Math.max(10, height * 0.22), whiteSpace: 'nowrap' }}>{item.name}</span>
      )}
      {label && src && (
        <span
          style={{
            position: 'absolute', left: '50%', bottom: -14, translate: '-50% 0', rotate: `${-tilt * 2}deg`, padding: '1px 6px',
            background: '#F3E9C6', borderLeft: '2px dashed rgba(22,20,18,0.25)', borderRight: '2px dashed rgba(22,20,18,0.25)',
            fontFamily: 'var(--f-texto)', fontSize: 13, fontWeight: 800, whiteSpace: 'nowrap', color: 'var(--tinta)',
          }}>
          {item.name}
        </span>
      )}
      {soon && !back && (
        <span
          style={{
            position: 'absolute', right: -6, top: -6, rotate: '12deg',
            background: urgent ? 'var(--tomate)' : 'var(--boli)', color: 'var(--nevera)',
            border: '2px solid var(--tinta)', borderRadius: 999, padding: label ? '2px 7px' : '0 5px',
            fontFamily: 'var(--f-texto)', fontSize: label ? 12 : 9, fontWeight: 800, whiteSpace: 'nowrap',
          }}>
          {d !== undefined && d <= 0 ? '¡hoy!' : d === 1 ? '¡mañana!' : `${d} días`}
        </span>
      )}
    </motion.button>
  );
}
