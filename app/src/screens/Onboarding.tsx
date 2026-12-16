import { useState } from 'react';

import { Panel } from '@/components/Panel';
import { DIETS, toggle } from '@/data/options';
import type { Diet, Profile, Utensil } from '@/data/types';

const UTENSILS: { id: Utensil; label: string }[] = [
  { id: 'sarten', label: 'sartén' },
  { id: 'olla', label: 'olla' },
  { id: 'micro', label: 'micro' },
  { id: 'horno', label: 'horno' },
];

/** La primera vez: la güela te pregunta tres cosas, con el logo arriba y un formulario limpio. */
export function Onboarding({ onDone }: { onDone: (p: Profile) => void }) {
  const [name, setName] = useState('');
  const [diet, setDiet] = useState<Diet>('todo');
  const [utensils, setUtensils] = useState<Utensil[]>(['sarten', 'olla', 'micro']);

  const chip = (active: boolean) => ({
    border: active ? '1px solid var(--oliva)' : '1px solid rgba(60,68,30,0.25)', borderRadius: 999, padding: '8px 16px', fontSize: 16, fontWeight: 700,
    background: active ? 'var(--oliva)' : 'transparent', color: active ? 'var(--crema)' : 'var(--oliva-oscuro)', cursor: 'pointer',
  });

  return (
    <main className="app" style={{ padding: 0, minHeight: '100dvh' }}>
      <header className="pared-oliva" style={{ padding: '40px 20px 32px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <img src="/marca/icono.png" alt="" width={39} height={45} />
          <img src="/marca/nombre.png" alt="Güelita" height={45} width={186} />
        </div>
        <p style={{ margin: 0, color: 'var(--crema)', fontWeight: 600, fontSize: 15, opacity: 0.85 }}>La comida de la abuela, donde estés</p>
      </header>
      <div style={{ padding: '20px 20px 0' }}><Panel /></div>
      <div style={{ padding: '24px 20px 40px' }}>
        <p style={{ fontSize: 22, fontWeight: 700, color: 'var(--oliva-oscuro)', margin: '0 0 24px', lineHeight: 1.25 }}>
          Ay, fíu, que no comes bien. Cuéntame tres cosas y te digo qué cenar con lo que tengas.
        </p>

        <label style={{ display: 'block', fontWeight: 800, marginBottom: 8, color: 'var(--oliva-oscuro)' }} htmlFor="nombre">¿Cómo te llamo?</label>
        <input id="nombre" value={name} onChange={(e) => setName(e.target.value)} placeholder="Tu nombre"
          style={{ width: '100%', border: '1px solid rgba(60,68,30,0.25)', borderRadius: 12, padding: '12px 14px', fontSize: 18, fontFamily: 'var(--f-texto)', marginBottom: 22, background: '#FFFDF7', color: 'var(--oliva-oscuro)' }} />

        <p style={{ fontWeight: 800, margin: '0 0 8px', color: 'var(--oliva-oscuro)' }}>¿Qué comes?</p>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 22 }}>
          {DIETS.map((d) => (
            <button key={d.id} type="button" aria-pressed={diet === d.id} onClick={() => setDiet(d.id)} style={chip(diet === d.id)}>{d.label}</button>
          ))}
        </div>

        <p style={{ fontWeight: 800, margin: '0 0 8px', color: 'var(--oliva-oscuro)' }}>¿Con qué cocinas?</p>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 24 }}>
          {UTENSILS.map((u) => (
            <button key={u.id} type="button" aria-pressed={utensils.includes(u.id)} onClick={() => setUtensils(toggle(utensils, u.id))} style={chip(utensils.includes(u.id))}>{u.label}</button>
          ))}
        </div>

        <button type="button" className="boton" style={{ width: '100%' }}
          onClick={() => onDone({ name: name.trim(), diet, allergens: [], utensils: utensils.length ? utensils : ['sarten'] })}>
          Abrir la nevera
        </button>
      </div>
    </main>
  );
}
