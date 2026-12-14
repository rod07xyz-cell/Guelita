import { useState } from 'react';

import { DIETS, toggle } from '@/data/options';
import type { Diet, Profile, Utensil } from '@/data/types';

const UTENSILS: { id: Utensil; label: string }[] = [
  { id: 'sarten', label: 'sartén' },
  { id: 'olla', label: 'olla' },
  { id: 'micro', label: 'micro' },
  { id: 'horno', label: 'horno' },
];

/** La primera vez: una nota pegada con imán donde la güela te pregunta tres cosas. */
export function Onboarding({ onDone }: { onDone: (p: Profile) => void }) {
  const [name, setName] = useState('');
  const [diet, setDiet] = useState<Diet>('todo');
  const [utensils, setUtensils] = useState<Utensil[]>(['sarten', 'olla', 'micro']);

  const chip = (active: boolean) => ({
    border: 'var(--trazo)', borderRadius: 999, padding: '8px 14px', fontSize: 16, fontWeight: 600,
    background: active ? 'var(--maiz)' : 'var(--nevera)', cursor: 'pointer',
  });

  return (
    <main className="app" style={{ padding: '36px 20px 40px' }}>
      <h1 className="titulo" style={{ fontSize: 64, color: 'var(--tomate)', WebkitTextStroke: '2px var(--tinta)', textAlign: 'center', rotate: '-3deg' }}>Güelita</h1>
      <div className="cartel" style={{ marginTop: 28, rotate: '1deg', position: 'relative', padding: '30px 20px 24px' }}>
        <span aria-hidden className="pegatina-redonda" style={{ position: 'absolute', top: -16, left: '50%', marginLeft: -16, width: 32, height: 32, background: 'var(--tomate)' }} />
        <p className="nota" style={{ fontSize: 26, margin: '0 0 16px', lineHeight: 1.1 }}>
          Ay, fi, que no comes bien. Cuéntame tres cosas y yo te digo qué cenar con lo que tengas.
        </p>

        <label style={{ display: 'block', fontWeight: 800, marginBottom: 6 }} htmlFor="nombre">¿Cómo te llamo?</label>
        <input id="nombre" value={name} onChange={(e) => setName(e.target.value)} placeholder="Tu nombre"
          style={{ width: '100%', border: 'var(--trazo)', padding: '12px', fontSize: 18, fontFamily: 'var(--f-texto)', marginBottom: 18, background: 'var(--nevera)' }} />

        <p style={{ fontWeight: 800, margin: '0 0 8px' }}>¿Qué comes?</p>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 18 }}>
          {DIETS.map((d) => (
            <button key={d.id} type="button" aria-pressed={diet === d.id} onClick={() => setDiet(d.id)} style={chip(diet === d.id)}>{d.label}</button>
          ))}
        </div>

        <p style={{ fontWeight: 800, margin: '0 0 8px' }}>¿Con qué cocinas?</p>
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
