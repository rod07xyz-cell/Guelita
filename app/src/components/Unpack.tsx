import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useRef, useState, type RefObject } from 'react';

import type { Spot } from '@/lib/placement';

export type Place = 'nevera' | 'despensa';
export type Unpacked = { key: string; name: string; /** Foto recortada; sin ella vuela una etiqueta con el nombre. */ src: string | null; spot: Spot };

type Flight = Unpacked & { x: [number, number]; y: [number, number, number]; delay: number };

const FLIGHT = 0.7;
const placeOf = (spot: Spot): Place => (spot.startsWith('despensa') ? 'despensa' : 'nevera');
const wait = (ms: number) => new Promise((r) => { setTimeout(r, ms); });

/** Espera a que la página deje de moverse (como mucho 0,8 s) para saber dónde queda cada balda. */
async function settled(el: HTMLElement) {
  let last = NaN;
  for (let i = 0; i < 10; i++) {
    const { top } = el.getBoundingClientRect();
    if (Math.abs(top - last) < 0.5) return;
    last = top;
    await wait(80);
  }
}

/**
 * La bolsa de la compra se vuelca y cada cosa vuela a su balda: primero la nevera, luego la despensa.
 * La compra ya está guardada cuando empieza; esto solo lo enseña. Un toque en cualquier sitio lo salta.
 */
export function Unpack({ foods, boxes, onOpen, onLanded, onDone }: { foods: Unpacked[]; boxes: Record<Place, RefObject<HTMLDivElement | null>>; onOpen: (p: Place) => void; onLanded: (p: Place) => void; onDone: () => void }) {
  const bag = useRef<HTMLDivElement>(null);
  const [flights, setFlights] = useState<Flight[]>([]);
  const [tipped, setTipped] = useState(false);
  const [leaving, setLeaving] = useState(false);
  // Lo que pide la pantalla de fuera cambia en cada render; el recorrido solo se hace una vez.
  const calls = useRef({ foods, boxes, onOpen, onLanded, onDone });

  useEffect(() => {
    let off = false;
    const { foods: all, boxes: at, ...tell } = calls.current;
    const run = async () => {
      await wait(380);
      for (const place of ['nevera', 'despensa'] as const) {
        const mine = all.filter((f) => placeOf(f.spot) === place);
        const box = at[place].current;
        if (off) return;
        if (mine.length === 0 || !box) continue;
        box.scrollIntoView({ block: 'start', behavior: 'smooth' });
        await settled(box);
        if (off) return;
        tell.onOpen(place);
        setTipped(true);
        await wait(320);
        if (off || !bag.current) return;
        const from = bag.current.getBoundingClientRect();
        const frame = box.getBoundingClientRect();
        // Con mucha compra salen más seguidas, para que no se haga largo.
        const gap = Math.min(0.13, 0.9 / mine.length);
        setFlights(mine.map((f, i) => {
          const shelf = box.querySelector(`[data-spot="${f.spot}"]`)?.getBoundingClientRect();
          // La puerta abierta queda a la izquierda del todo, casi de canto.
          const x = shelf ? shelf.left + shelf.width * (0.28 + ((i * 0.37) % 0.44)) : frame.left + 14;
          const y = shelf ? shelf.top + shelf.height * 0.55 : frame.top + frame.height * 0.45;
          const y0 = from.top + 18;
          return { ...f, delay: i * gap, x: [from.left + from.width * 0.42, x], y: [y0, Math.min(y, y0) - 70, y] };
        }));
        await wait((FLIGHT + (mine.length - 1) * gap) * 1000 - 120);
        if (off) return;
        tell.onLanded(place);
        await wait(520);
        if (off) return;
        setFlights([]);
        setTipped(false);
      }
      setLeaving(true);
      await wait(320);
      if (!off) tell.onDone();
    };
    void run();
    return () => { off = true; };
  }, []);

  return (
    <div aria-hidden onPointerDown={onDone} style={{ position: 'fixed', inset: 0, zIndex: 15, overflow: 'hidden' }}>
      {flights.map((f) => (
        <motion.div key={f.key} initial={{ x: f.x[0], y: f.y[0], scale: 0.3, opacity: 0, rotate: -30 }}
          animate={{ x: f.x[1], y: f.y, scale: [0.3, 1.25, 0.8], opacity: [0, 1, 1, 0], rotate: [-30, 14, 0] }}
          transition={{
            delay: f.delay, duration: FLIGHT, ease: 'linear',
            y: { delay: f.delay, duration: FLIGHT, times: [0, 0.42, 1], ease: ['easeOut', 'easeIn'] },
            opacity: { delay: f.delay, duration: FLIGHT + 0.25, times: [0, 0.08, 0.74, 1] },
          }}
          style={{ position: 'absolute', left: 0, top: 0 }}>
          <div style={{ transform: 'translate(-50%, -50%)' }}>
            {f.src
              ? <img src={f.src} alt="" width={84} height={68} style={{ display: 'block', objectFit: 'contain', filter: 'drop-shadow(0 8px 6px rgba(22,24,12,0.35))' }} />
              : <span className="ficha ficha--on" style={{ display: 'grid', placeItems: 'center', whiteSpace: 'nowrap' }}>{f.name}</span>}
          </div>
        </motion.div>
      ))}
      <AnimatePresence>
        {!leaving && (
          <motion.div initial={{ y: 190 }} animate={{ y: 0 }} exit={{ y: 190, transition: { duration: 0.3, ease: 'easeIn' } }} transition={{ type: 'spring', stiffness: 240, damping: 20, delay: 0.12 }}
            style={{ position: 'absolute', left: '50%', bottom: 14, marginLeft: -62 }}>
            <motion.div ref={bag} animate={tipped ? { rotate: [0, -30, -20, -26, -20], y: [0, -14, -6, -10, -6] } : { rotate: 0, y: 0 }} transition={{ duration: tipped ? 0.8 : 0.3 }} style={{ transformOrigin: '30% 100%' }}>
              <PaperBag />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/** Bolsa de papel de estraza, con su fuelle y el borde en picos. */
function PaperBag() {
  const teeth = Array.from({ length: 12 }, (_, i) => `L${10 + (i + 0.5) * 8.67} ${i % 2 ? 9 : 7} L${10 + (i + 1) * 8.67} 14`).join(' ');
  return (
    <svg width="124" height="140" viewBox="0 0 124 140" style={{ display: 'block', filter: 'drop-shadow(0 8px 8px rgba(30,32,14,0.4))' }}>
      <defs>
        <linearGradient id="estraza" x1="0" x2="1"><stop offset="0" stopColor="#C39A63" /><stop offset=".2" stopColor="#DDBB88" /><stop offset=".72" stopColor="#D3AE78" /><stop offset="1" stopColor="#AD8550" /></linearGradient>
      </defs>
      <path d="M12 16 H112 L108 30 H16 Z" fill="#6E5130" />
      <path d={`M10 14 ${teeth} L116 136 H8 Z`} fill="url(#estraza)" />
      <path d="M30 18 L26 136 M96 18 L100 136" stroke="#8E6A3C" strokeOpacity=".45" fill="none" />
      <path d="M8 112 L30 104 H96 L116 112" stroke="#8E6A3C" strokeOpacity=".4" fill="none" />
      <path d="M44 40 L40 78 M78 52 L84 92" stroke="#FFF1D2" strokeOpacity=".3" strokeWidth="2" fill="none" />
      <image href="/marca/icono.png" x="45" y="50" width="34" height="39" opacity=".8" style={{ filter: 'brightness(0) sepia(1) opacity(.55)' }} />
    </svg>
  );
}
