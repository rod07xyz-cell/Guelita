import type { CSSProperties, ReactNode } from 'react';

import { PLATE } from './vajilla';

export function Plato({ size, children, style }: { size: number; children?: ReactNode; style?: CSSProperties }) {
  return (
    <div style={{ ...PLATE, position: 'relative', width: size, height: size, display: 'grid', placeItems: 'center', textAlign: 'center', flex: 'none', ...style }}>
      <span aria-hidden style={{ position: 'absolute', inset: '8%', borderRadius: '50%', border: '1px solid rgba(60,68,30,0.22)' }} />
      <div style={{ position: 'relative' }}>{children}</div>
    </div>
  );
}
