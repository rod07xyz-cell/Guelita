/**
 * Reparto de los alimentos dentro de una balda vista de cerca: como en una nevera de verdad,
 * unos delante y otros al fondo, algo montados unos sobre otros para que se vea llena.
 */
export type Slot = {
  /** Centro horizontal, de 0 (izquierda) a 1 (derecha). */
  x: number;
  row: 'fondo' | 'delante';
  /** Orden de pintado: lo de delante tapa a lo del fondo. */
  z: number;
};

/** Hasta 3 cosas caben delante; a partir de ahí la mitad (redondeando hacia abajo) va al fondo. */
export function shelfSlots(n: number, seed = 0, oneRow = false): Slot[] {
  if (n <= 0) return [];
  // En una bandeja estrecha (la puerta) no hay fondo: todo en fila.
  const back = n <= 3 || oneRow ? 0 : Math.floor(n / 2);
  const front = n - back;
  const slots: Slot[] = [];
  const row = (count: number, kind: Slot['row'], margin: number, offset: number) => {
    for (let i = 0; i < count; i++) {
      // Un poco de desorden estable, que nadie coloca la compra con regla.
      const jitter = ((((seed + i * 7 + (kind === 'fondo' ? 3 : 0)) % 5) - 2) / 100) * (count > 1 ? 1 : 0);
      const x = count === 1 ? 0.5 + offset : margin + ((1 - 2 * margin) * (i + 0.5)) / count + offset + jitter;
      slots.push({ x: Math.min(0.92, Math.max(0.08, x)), row: kind, z: (kind === 'delante' ? 100 : 0) + i });
    }
  };
  // El fondo va primero (orden de pintado) y desplazado medio hueco para que asome entre lo de delante.
  row(back, 'fondo', 0.1, front > 1 ? 0.5 / Math.max(front, back) / 2 : 0);
  row(front, 'delante', 0.06, 0);
  return slots;
}

/** Cuanto más llena, más pequeña se ve cada cosa para que quepa todo en la balda. */
export function shelfScale(n: number): number {
  if (n <= 3) return 2.4;
  if (n <= 6) return 2;
  if (n <= 10) return 1.6;
  return 1.3;
}

/**
 * Cuanto más llena la balda, más se montan unas cosas sobre otras, para que todo quepa a lo ancho
 * (unos 250 px útiles, cada alimento mide unos 70).
 */
export function overlap(n: number, room = 250, each = 70): number {
  if (n <= 1) return 0;
  return Math.min(4, Math.floor((room - n * each) / (n - 1)));
}
