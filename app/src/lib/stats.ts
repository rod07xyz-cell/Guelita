import type { CookLog } from '@/data/types';

import { addDays, startOfWeek } from './dates';

export type Stats = { thisWeek: number; savedTotal: number; weekStreak: number; total: number };

/** Platos esta semana, comida salvada y semanas seguidas cocinando (2+ platos por semana). */
export function computeStats(log: CookLog[], now = new Date()): Stats {
  const weekStart = startOfWeek(now);
  const thisWeek = log.filter((l) => new Date(l.date) >= weekStart).length;
  const savedTotal = log.reduce((sum, l) => sum + l.saved, 0);

  // La semana actual suma si ya llega a 2 platos; si no, se cuenta desde la anterior sin romper la racha.
  let weekStreak = thisWeek >= 2 ? 1 : 0;
  let cursor = addDays(weekStart, -7);
  for (let i = 0; i < 52; i++) {
    const end = addDays(cursor, 7);
    const count = log.filter((l) => {
      const d = new Date(l.date);
      return d >= cursor && d < end;
    }).length;
    if (count < 2) break;
    weekStreak += 1;
    cursor = addDays(cursor, -7);
  }
  return { thisWeek, savedTotal, weekStreak, total: log.length };
}
