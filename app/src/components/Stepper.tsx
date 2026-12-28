import { countLabel } from '@/lib/diary';

import { ink } from './ui';

/** Menos / cantidad / más, de media en media. */
export function Stepper({ value, onChange, label }: { value: number; onChange: (n: number) => void; label: string }) {
  const button = { width: 42, height: 42, borderRadius: 12, border: '1px solid rgba(60,68,30,0.25)', background: '#FFFDF7', color: ink, fontSize: 22, fontWeight: 800, cursor: 'pointer' } as const;
  return (
    <span role="group" aria-label={label} style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
      <button type="button" aria-label="Menos" disabled={value <= 0.5} onClick={() => onChange(Math.max(0.5, value - 0.5))} style={{ ...button, opacity: value <= 0.5 ? 0.4 : 1 }}>−</button>
      <output style={{ minWidth: 34, textAlign: 'center', fontWeight: 800, fontSize: 18, color: ink }}>{countLabel(value)}</output>
      <button type="button" aria-label="Más" disabled={value >= 20} onClick={() => onChange(Math.min(20, value + 0.5))} style={button}>+</button>
    </span>
  );
}
