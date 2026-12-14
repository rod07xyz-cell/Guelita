import { Sheet } from '@/components/Sheet';
import type { PantryItem, Stock } from '@/data/types';
import { expiryLabel } from '@/lib/dates';

export function ItemView({ item, onClose, onStock, onRemove }: { item: PantryItem | null; onClose: () => void; onStock: (s: Stock) => void; onRemove: () => void }) {
  const exp = item ? expiryLabel(item.expiresAt) : undefined;
  return (
    <Sheet open={Boolean(item)} onClose={onClose} title={item?.name ?? ''}>
      {item && (
        <>
          <p style={{ fontSize: 18, margin: '0 0 18px' }}>
            {exp ? <>Ojo, <strong>{exp}</strong>.</> : 'Aguanta bien, no hay prisa.'}{' '}
            {item.stock === 'poco' && <span className="nota" style={{ fontSize: 20 }}>Y queda poco.</span>}
          </p>
          <div style={{ display: 'grid', gap: 12 }}>
            {item.stock === 'poco' ? (
              <button type="button" className="boton boton--claro" onClick={() => onStock('hay')}>Hay de sobra</button>
            ) : (
              <button type="button" className="boton boton--maiz" onClick={() => onStock('poco')}>Queda poco</button>
            )}
            <button type="button" className="boton" onClick={onRemove}>Se acabó</button>
          </div>
        </>
      )}
    </Sheet>
  );
}
