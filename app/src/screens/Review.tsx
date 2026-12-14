import { AnimatePresence, motion } from 'motion/react';
import { useState } from 'react';

import { Sheet } from '@/components/Sheet';
import type { PantryItem } from '@/data/types';
import type { ReviewAnswer } from '@/store/state';

/** Repaso semanal: la güela abre la nevera y pregunta cosa por cosa. */
export function Review({ open, items, onAnswer, onClose }: { open: boolean; items: PantryItem[]; onAnswer: (id: string, a: ReviewAnswer) => void; onClose: () => void }) {
  const [queue, setQueue] = useState<PantryItem[]>([]);
  const [started, setStarted] = useState(false);
  if (open && !started) {
    setStarted(true);
    setQueue(items);
  }
  if (!open && started) setStarted(false);

  const current = queue[0];
  const answer = (a: ReviewAnswer) => {
    onAnswer(current.id, a);
    setQueue(queue.slice(1));
  };

  return (
    <Sheet open={open} onClose={onClose} title="La güela mira la nevera">
      {current ? (
        <>
          <p style={{ margin: '0 0 6px', fontSize: 16 }}>Quedan {queue.length}. Contesta rápido, que no es un examen.</p>
          <AnimatePresence mode="wait">
            <motion.div key={current.id} initial={{ x: 80, rotate: 6, opacity: 0 }} animate={{ x: 0, rotate: -2, opacity: 1 }} exit={{ x: -80, rotate: -8, opacity: 0 }}
              className="cartel" style={{ margin: '14px 0 20px', textAlign: 'center' }}>
              <p className="nota" style={{ fontSize: 22, margin: 0 }}>¿Aún tienes…</p>
              <p className="titulo" style={{ fontSize: 36, margin: '6px 0' }}>{current.name}?</p>
            </motion.div>
          </AnimatePresence>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10 }}>
            <button type="button" className="boton boton--claro" style={{ padding: 0, fontSize: 18 }} onClick={() => answer('hay')}>Sí</button>
            <button type="button" className="boton boton--maiz" style={{ padding: 0, fontSize: 18 }} onClick={() => answer('poco')}>Poco</button>
            <button type="button" className="boton" style={{ padding: 0, fontSize: 18 }} onClick={() => answer('no')}>Nada</button>
          </div>
        </>
      ) : (
        <div style={{ textAlign: 'center' }}>
          <p className="nota" style={{ fontSize: 24 }}>Hala, nevera al día. Así sí sé lo que hay.</p>
          <button type="button" className="boton" onClick={onClose}>Hecho</button>
        </div>
      )}
    </Sheet>
  );
}
