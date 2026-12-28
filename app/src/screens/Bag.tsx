import { motion } from 'motion/react';
import { useMemo, useState } from 'react';

import { FoodSticker } from '@/components/FoodSticker';
import { Sheet } from '@/components/Sheet';
import type { PantryItem } from '@/data/types';
import { useDictation } from '@/hooks/useDictation';
import { parseShopping } from '@/lib/parseShopping';
import type { NewItem } from '@/store/state';

/** Vaciar la bolsa: dices o escribes lo que compraste y cada cosa sale volando a su sitio. */
export function Bag({ open, onClose, onEmpty }: { open: boolean; onClose: () => void; onEmpty: (items: NewItem[]) => void }) {
  const [text, setText] = useState('');
  const dict = useDictation((t) => setText((prev) => (prev ? `${prev}, ${t}` : t)));
  const lines = useMemo(() => parseShopping(text), [text]);

  const preview: PantryItem[] = lines.map((l, i) => ({
    id: `bolsa-${i}-${l.raw}`,
    ingredientId: l.ingredient?.id ?? null,
    name: l.ingredient?.name ?? l.raw,
    emoji: l.ingredient?.emoji ?? '🛒',
    zone: l.ingredient?.zone ?? 'despensa',
    stock: 'hay',
    addedAt: '',
    reviewedAt: '',
  }));

  const empty = () => {
    onEmpty(lines.map((l) => ({ ingredient: l.ingredient, name: l.ingredient?.name ?? l.raw })));
    setText('');
  };

  return (
    <Sheet open={open} onClose={onClose} title="¿Qué trajiste, fi?">
      <p style={{ margin: '0 0 12px', fontSize: 17, lineHeight: 1.4 }}>
        Dímelo como te salga: <span className="nota" style={{ fontSize: 21 }}>“leche, seis huevos, un pollo y tomates”</span>
      </p>

      <div style={{ display: 'flex', gap: 10, alignItems: 'stretch' }}>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={3}
          aria-label="Lo que compraste"
          placeholder="Escribe aquí o dale al micro"
          className="campo" style={{ flex: 1, resize: 'none' }}
        />
        {dict.supported && (
          <button type="button" onClick={dict.listening ? dict.stop : dict.start} aria-label={dict.listening ? 'Parar de escuchar' : 'Dictar la compra'}
            className={dict.listening ? 'boton' : 'boton boton--maiz'} style={{ flex: '0 0 82px', height: 'auto', fontSize: 15, padding: 0 }}>
            {dict.listening ? 'parar' : 'hablar'}
          </button>
        )}
      </div>
      {dict.error && <p className="nota" style={{ fontSize: 20, margin: '8px 0 0' }}>{dict.error}</p>}

      {/* La bolsa de papel con lo que va entendiendo */}
      <div style={{ position: 'relative', marginTop: 26, minHeight: 170, background: '#D9B98A', border: 'var(--trazo)', padding: '30px 14px 16px', display: 'flex', flexWrap: 'wrap', gap: '14px 8px', alignContent: 'flex-start' }}>
        <div aria-hidden style={{ position: 'absolute', left: -3, right: -3, top: -3, height: 16, background: '#C9A472', borderBottom: 'var(--trazo)', borderLeft: 'var(--trazo)', borderRight: 'var(--trazo)' }} />
        {preview.length === 0 ? (
          <span className="nota" style={{ fontSize: 20, opacity: 0.7 }}>la bolsa está vacía</span>
        ) : (
          preview.map((p) => (
            <motion.div key={p.id} initial={{ y: -30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ type: 'spring', stiffness: 500, damping: 18 }}>
              <FoodSticker item={p} shared={false} />
            </motion.div>
          ))
        )}
      </div>
      {lines.some((l) => !l.ingredient) && (
        <p className="nota" style={{ fontSize: 19, margin: '10px 0 0' }}>Lo que no conozco lo dejo en la despensa; luego lo mueves.</p>
      )}

      <button type="button" className="boton" disabled={lines.length === 0} onClick={empty} style={{ width: '100%', marginTop: 22, opacity: lines.length ? 1 : 0.5 }}>
        Vaciar la bolsa
      </button>
    </Sheet>
  );
}
