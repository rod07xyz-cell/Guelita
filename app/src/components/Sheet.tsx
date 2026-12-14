import { motion, AnimatePresence } from 'motion/react';
import type { ReactNode } from 'react';

/** Hoja de libreta que sube desde abajo. Bordes rectos y sombra dura, nada de tarjeta flotante. */
export function Sheet({ open, onClose, title, children, tone = 'var(--nevera)' }: { open: boolean; onClose: () => void; title: string; children: ReactNode; tone?: string }) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div key="velo" style={{ position: 'fixed', inset: 0, zIndex: 20, display: 'flex', alignItems: 'flex-end', justifyContent: 'center' }}>
          <motion.button
            type="button"
            aria-label="Cerrar"
            onClick={onClose}
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.55 }}
            exit={{ opacity: 0 }}
            style={{ position: 'absolute', inset: 0, background: 'var(--tinta)', border: 0, cursor: 'pointer' }}
          />
          <motion.section
            role="dialog"
            aria-label={title}
            initial={{ y: '100%', rotate: 2 }}
            animate={{ y: 0, rotate: 0 }}
            exit={{ y: '100%', rotate: -2 }}
            transition={{ type: 'spring', stiffness: 260, damping: 26 }}
            style={{ position: 'relative', width: '100%', maxWidth: 430, maxHeight: '92dvh', overflowY: 'auto', background: tone, borderTop: 'var(--trazo)', borderLeft: 'var(--trazo)', borderRight: 'var(--trazo)', padding: '22px 20px 28px' }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12, marginBottom: 14 }}>
              <h2 className="titulo" style={{ fontSize: 30 }}>{title}</h2>
              <button type="button" onClick={onClose} className="nota" style={{ background: 'none', border: 0, fontSize: 22, cursor: 'pointer', padding: 4 }}>cerrar</button>
            </div>
            {children}
          </motion.section>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
