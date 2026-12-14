const DAY = 24 * 60 * 60 * 1000;

export function addDays(date: Date, days: number): Date {
  return new Date(date.getTime() + days * DAY);
}

/** Días enteros que faltan hasta la fecha (negativo si ya pasó). */
export function daysUntil(iso: string | undefined, now = new Date()): number | undefined {
  if (!iso) return undefined;
  const target = new Date(iso);
  const a = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  const b = Date.UTC(target.getFullYear(), target.getMonth(), target.getDate());
  return Math.round((b - a) / DAY);
}

export function daysSince(iso: string, now = new Date()): number {
  return -(daysUntil(iso, now) ?? 0);
}

export function expiryLabel(iso: string | undefined, now = new Date()): string | undefined {
  const d = daysUntil(iso, now);
  if (d === undefined) return undefined;
  if (d < 0) return 'caducado';
  if (d === 0) return 'caduca hoy';
  if (d === 1) return 'caduca mañana';
  if (d <= 7) return `caduca en ${d} días`;
  return undefined;
}

/** Lunes de la semana de la fecha, a medianoche. */
export function startOfWeek(now = new Date()): Date {
  const d = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const weekday = (d.getDay() + 6) % 7;
  return addDays(d, -weekday);
}
