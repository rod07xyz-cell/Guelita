import type { CSSProperties } from 'react';

/** Plato de loza visto desde arriba. El mismo en la mesa, en la receta y al terminar de cocinar. */
export const PLATE: CSSProperties = {
  borderRadius: '50%', background: 'radial-gradient(circle at 42% 36%, #FFFEFA 0 38%, #FBF5EA 58%, #F1E8D8 66%, #FFFCF5 72%, #F3EADB 100%)',
  boxShadow: '0 12px 20px rgba(35,39,26,0.26), 0 2px 3px rgba(35,39,26,0.22)',
};

/** Mantel de lino crema (trama fina), nada de cuadros. */
export const LINEN: CSSProperties = {
  backgroundColor: '#EFE4CF', backgroundImage: 'repeating-linear-gradient(0deg, rgba(60,68,30,0.05) 0 1px, transparent 1px 3px), repeating-linear-gradient(90deg, rgba(255,255,255,0.35) 0 1px, transparent 1px 4px), var(--pared-crema)', backgroundSize: 'auto, auto, var(--pared-crema-tam)',
};
