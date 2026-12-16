import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useEffect, useState } from 'react';

/** Las diapositivas del panel de entrada: foto (public/panel) y la frase que pone la app, nunca dentro de la imagen. */
const SLIDES = [
  { src: '/panel/nevera.webp', alt: 'Una nevera ordenada con fruta, verdura y tarros', title: 'Tu nevera, siempre a mano', text: 'Apunta lo que compras y sabrás qué tienes antes de llegar a casa.' },
  { src: '/panel/que-cocino.webp', alt: 'Verduras frescas sobre una mesa de madera', title: '¿Qué cocino hoy?', text: 'Te lo digo yo con lo que tienes, empezando por lo que caduca.' },
  { src: '/panel/mezclas.webp', alt: 'Cuencos con pollo y arroz, lentejas y pasta', title: 'Mezclas de estudiante', text: 'Platos completos, sanos y rápidos, sin complicarte.' },
  { src: '/panel/pollo-arroz.webp', alt: 'Pollo a la plancha sobre arroz con limón', title: 'A la plancha, sin líos', text: 'Pocas cosas, poco tiempo y comer bien de verdad.' },
  { src: '/panel/lentejas.webp', alt: 'Plato de lentejas estofadas con pan', title: 'Como las de la güela', text: 'Legumbres estofadas que saben a casa, estés donde estés.' },
];
const EVERY_MS = 5500;

/** Panel de entrada: fotos grandes con un mensaje de marca, avance solo y puntos para elegir. */
export function Panel() {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const reduce = useReducedMotion();

  useEffect(() => {
    if (paused || reduce) return;
    const t = setTimeout(() => setI((n) => (n + 1) % SLIDES.length), EVERY_MS);
    return () => clearTimeout(t);
  }, [i, paused, reduce]);

  const s = SLIDES[i];
  const go = (d: number) => setI((n) => (n + d + SLIDES.length) % SLIDES.length);

  return (
    <section
      aria-roledescription="carrusel"
      aria-label="Güelita en un vistazo"
      onPointerEnter={() => setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      style={{ position: 'relative', aspectRatio: '4 / 3', borderRadius: 12, overflow: 'hidden', background: 'var(--oliva-oscuro)', boxShadow: '0 0 0 1px rgba(35,39,26,0.35), 0 4px 10px rgba(35,39,26,0.25)' }}>
      <AnimatePresence initial={false}>
        <motion.div
          key={s.src}
          drag={reduce ? false : 'x'}
          dragConstraints={{ left: 0, right: 0 }}
          dragElastic={0.25}
          onDragEnd={(_, info) => { if (Math.abs(info.offset.x) > 50) go(info.offset.x < 0 ? 1 : -1); }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduce ? 0 : 0.6 }}
          style={{ position: 'absolute', inset: 0, touchAction: 'pan-y' }}>
          <img src={s.src} alt={s.alt} draggable={false} width={800} height={600} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
          {/* Velo oscuro abajo para que el texto se lea siempre. */}
          <div aria-hidden style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(35,39,26,0.88) 0%, rgba(35,39,26,0.55) 38%, rgba(35,39,26,0) 70%)' }} />
          <div style={{ position: 'absolute', left: 16, right: 16, bottom: 34, color: '#FFF8EC' }}>
            <h2 className="titulo" style={{ fontSize: 22, textShadow: '0 1px 3px rgba(0,0,0,0.4)' }}>{s.title}</h2>
            <p style={{ margin: '4px 0 0', fontSize: 14.5, fontWeight: 600, lineHeight: 1.3, opacity: 0.95 }}>{s.text}</p>
          </div>
        </motion.div>
      </AnimatePresence>
      <div role="tablist" aria-label="Elegir diapositiva" style={{ position: 'absolute', left: 0, right: 0, bottom: 8, display: 'flex', justifyContent: 'center', gap: 2 }}>
        {SLIDES.map((x, n) => (
          <button key={x.src} type="button" role="tab" aria-selected={n === i} aria-label={x.title} onClick={() => setI(n)}
            style={{ border: 0, background: 'none', padding: 8, cursor: 'pointer' }}>
            <span style={{ display: 'block', width: n === i ? 20 : 8, height: 8, borderRadius: 4, background: n === i ? '#FFF8EC' : 'rgba(255,248,236,0.5)', transition: 'width 200ms ease' }} />
          </button>
        ))}
      </div>
    </section>
  );
}
