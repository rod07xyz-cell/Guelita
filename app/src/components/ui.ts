import type { CSSProperties } from 'react';

/** Estilos sueltos que comparten los formularios de "Mi día". */
export const ink = 'var(--oliva-oscuro)';
export const line = '1px solid rgba(60,68,30,0.18)';
export const inputStyle: CSSProperties = { width: '100%', border: '1px solid rgba(60,68,30,0.25)', borderRadius: 12, padding: '10px 14px', fontSize: 17, background: '#FFFDF7', color: ink, fontFamily: 'var(--f-texto)' };
export const chipStyle = (active: boolean): CSSProperties => ({
  border: active ? '1px solid var(--oliva)' : '1px solid rgba(60,68,30,0.25)', borderRadius: 999, padding: '9px 14px', fontSize: 15, fontWeight: 700,
  background: active ? 'var(--oliva)' : 'transparent', color: active ? 'var(--crema)' : ink, cursor: 'pointer',
});
export const linkStyle: CSSProperties = { background: 'none', border: 0, padding: '10px 4px', fontSize: 15, fontWeight: 700, color: 'var(--oliva)', textDecoration: 'underline', textUnderlineOffset: 3, cursor: 'pointer' };
/** Kcal con punto de miles, también en 2.100 (el navegador en español solo lo pone desde 10.000). */
export const kcalText = (n: number) => n.toLocaleString('es-ES', { useGrouping: 'always' } as unknown as Intl.NumberFormatOptions);
