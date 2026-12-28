import { motion, AnimatePresence } from 'motion/react';
import type { ReactNode } from 'react';

/** Panel que sube desde abajo: cabecera de cal oliva y cuerpo de cal crema, como las paredes de la cocina. */
export function Sheet({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: ReactNode }) {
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
            className="pared-crema"
            role="dialog"
            aria-label={title}
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', stiffness: 260, damping: 26 }}
            style={{ position: 'relative', width: '100%', maxWidth: 430, maxHeight: '92dvh', overflowY: 'auto', padding: '0 20px 30px' }}>
            <div className="pared-oliva" style={{ position: 'sticky', top: 0, zIndex: 50, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, margin: '0 -20px 18px', padding: '15px 20px', color: '#FFF8EC' }}>
              <h2 className="titulo" style={{ fontSize: 27 }}>{title}</h2>
              <button type="button" onClick={onClose} style={{ background: 'none', border: 0, color: 'var(--crema)', fontSize: 17, fontWeight: 700, cursor: 'pointer', padding: 4 }}>cerrar</button>
            </div>
            {children}
          </motion.section>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
