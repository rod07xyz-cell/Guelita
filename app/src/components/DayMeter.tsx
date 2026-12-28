/** Barra fina: lo que llevas hoy frente a la referencia. Al pasarla no cambia a rojo ni riñe, solo queda llena. */
export function DayMeter({ kcal, target }: { kcal: number; target: number }) {
  return (
    <div role="meter" aria-label="Calorías de hoy" aria-valuemin={0} aria-valuemax={target} aria-valuenow={Math.min(kcal, target)} aria-valuetext={`${kcal} de ${target} kcal`}
      style={{ height: 10, borderRadius: 5, background: 'var(--crema-oscura)', boxShadow: 'inset 0 1px 2px rgba(35,39,26,0.25)', overflow: 'hidden' }}>
      <div style={{ width: `${Math.min(100, (kcal / target) * 100)}%`, height: '100%', borderRadius: 5, background: 'var(--oliva)', transition: 'width 400ms ease' }} />
    </div>
  );
}
