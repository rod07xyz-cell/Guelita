import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';

import { DECO, PHASES, STEPS, type Feedback, type Option, type Step } from '@/data/quiz';
import { ALL_RECIPES } from '@/data/recipes';
import { toggle } from '@/data/options';
import type { Body, Meal, Profile, QuizAnswers } from '@/data/types';
import { activityOf, estimateCalories, goalOf, MIN_AGE } from '@/lib/calories';
import { bodyFrom, likertBand, nextIndex, profileFrom, renderTemplate, visibleCount } from '@/lib/quiz';
import { starterRecipes } from '@/lib/recommend';

type Props = {
  previous: Profile | null;
  initial?: QuizAnswers | null;
  onDone: (profile: Profile, quiz: QuizAnswers, body: Body | null) => void;
  /** Solo cuando se repite desde Ajustes: permite salir sin cambiar nada. */
  onCancel?: () => void;
};

const AUTO_MS = 280;
const ink = 'var(--oliva-oscuro)';

/** Imagen opcional: si el archivo aún no existe, se ve el emoji en su sitio. */
function Pic({ src, emoji, size, tall }: { src?: string; emoji: string; size: number; tall?: boolean }) {
  const [broken, setBroken] = useState(false);
  /** `tall`: retrato 3:4 (la güelita); si no, cuadrado. */
  const box: CSSProperties = { width: size, height: tall ? Math.round((size * 4) / 3) : size, borderRadius: tall ? 18 : 14, objectFit: 'cover', objectPosition: 'top', flex: 'none' };
  if (!src || broken) return <span aria-hidden style={{ ...box, display: 'grid', placeItems: 'center', fontSize: size * 0.5, background: 'var(--crema-oscura)' }}>{emoji}</span>;
  return <img src={src} alt="" onError={() => setBroken(true)} style={box} />;
}

/** La güelita en movimiento y sin fondo (WebP animado). Con "reducir movimiento" se ve quieta; si no carga, queda la foto de siempre. */
function Abuela({ gesto, width, fallback }: { gesto: 'saluda' | 'celebra' | 'piensa'; width: number; fallback: ReactNode }) {
  const reduce = useReducedMotion();
  const [broken, setBroken] = useState(false);
  if (broken) return <>{fallback}</>;
  return <img src={`/cuestionario/guelita-${gesto}-${reduce ? 'quieta' : 'anim'}.webp`} alt="" onError={() => setBroken(true)} style={{ width, height: 'auto', display: 'block' }} />;
}

const choice = (active: boolean): CSSProperties => ({
  display: 'flex', alignItems: 'center', gap: 12, width: '100%', textAlign: 'left', padding: '14px 16px', fontSize: 17, fontWeight: 700, cursor: 'pointer',
  borderRadius: 14, color: ink, fontFamily: 'var(--f-texto)',
  border: active ? '2px solid var(--oliva)' : '1px solid rgba(60,68,30,0.22)', background: active ? 'var(--oliva-claro)' : '#FFFCF6',
});

function FeedbackCard({ fb }: { fb: Feedback }) {
  return (
    <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} role="status"
      style={{ background: 'var(--oliva-claro)', border: '1px solid rgba(60,68,30,0.2)', borderRadius: 14, padding: '12px 16px', marginBottom: 16, color: ink }}>
      <p style={{ margin: 0, fontWeight: 800 }}>{fb.title} {fb.emoji}</p>
      <p style={{ margin: '4px 0 0', fontSize: 15, fontWeight: 600 }}>{fb.text}</p>
    </motion.div>
  );
}

/** Foto que ocupa el hueco que deja una pregunta corta. Si no carga, no se ve nada. */
function Deco({ src }: { src: string }) {
  const [broken, setBroken] = useState(false);
  if (broken) return null;
  return (
    <div aria-hidden style={{ flex: 1, minHeight: 110, maxHeight: 460, marginTop: 22, borderRadius: 18, overflow: 'hidden', position: 'relative', boxShadow: '0 2px 8px rgba(60,68,30,0.18)' }}>
      <img src={src} alt="" onError={() => setBroken(true)} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />
    </div>
  );
}

function Heading({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <>
      <h2 className="titulo" style={{ fontSize: 26, margin: '0 0 8px', color: ink }}>{title}</h2>
      {subtitle && <p className="nota" style={{ margin: '0 0 18px', fontSize: 15 }}>{subtitle}</p>}
      {!subtitle && <div style={{ height: 14 }} />}
    </>
  );
}

function Numbers({ step, answers, onChange }: { step: Extract<Step, { kind: 'numbers' }>; answers: QuizAnswers; onChange: (key: string, v: number | undefined) => void }) {
  return (
    <div style={{ display: 'flex', gap: 12 }}>
      {step.fields.map((f) => (
        <label key={f.key} style={{ flex: 1, fontWeight: 800, color: ink }}>
          {f.label}
          <span style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 6 }}>
            <input type="number" inputMode="numeric" min={f.min} max={f.max} value={typeof answers[f.key] === 'number' ? String(answers[f.key]) : ''}
              onChange={(e) => onChange(f.key, e.target.value === '' ? undefined : Number(e.target.value))}
              style={{ width: '100%', border: '1px solid rgba(60,68,30,0.25)', borderRadius: 12, padding: '12px 14px', fontSize: 20, background: '#FFFDF7', color: ink, fontFamily: 'var(--f-texto)' }} />
            <span style={{ fontWeight: 700 }}>{f.unit}</span>
          </span>
        </label>
      ))}
    </div>
  );
}

function Loading({ onDone }: { onDone: () => void }) {
  const labels = ['Tu cocina', 'Tus gustos', 'Tus recetas'];
  const [done, setDone] = useState(0);
  useEffect(() => {
    const t = setTimeout(() => (done >= labels.length ? onDone() : setDone(done + 1)), done >= labels.length ? 500 : 800);
    return () => clearTimeout(t);
  }, [done]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div style={{ textAlign: 'center', paddingTop: 30 }}>
      <Abuela gesto="piensa" width={170} fallback={<Pic src="/cuestionario/guelita-cocina.webp" emoji="🍲" size={150} tall />} />
      <h2 className="titulo" style={{ fontSize: 26, margin: '20px 0 18px', color: ink }}>Preparando tu plan</h2>
      <ul style={{ listStyle: 'none', padding: 0, margin: '0 auto', maxWidth: 260, textAlign: 'left', fontWeight: 700, color: ink }}>
        {labels.map((l, i) => (
          <li key={l} style={{ padding: '6px 0', opacity: i <= done ? 1 : 0.35 }}>{i < done ? '✓' : '•'} {l}</li>
        ))}
      </ul>
    </div>
  );
}

function CalcResult({ answers }: { answers: QuizAnswers }) {
  const body = bodyFrom(answers);
  const meals = (Array.isArray(answers.comidas) ? answers.comidas : []) as Meal[];
  const calc = body ? estimateCalories(body, activityOf(String(answers.depFrec)), goalOf(answers), meals.length ? meals : undefined) : null;
  const names: Record<Meal, string> = { desayuno: 'Desayuno', comida: 'Comida', cena: 'Cena', snack: 'Snack' };
  return (
    <div>
      <Pic src="/cuestionario/guelita-plato.webp" emoji="🔢" size={130} tall />
      <Heading title="Tus calorías orientativas" />
      {calc ? (
        <>
          <p style={{ fontSize: 34, fontWeight: 800, margin: '0 0 4px', color: ink }}>{calc.target} kcal<span style={{ fontSize: 16, fontWeight: 700 }}> al día</span></p>
          <p className="nota" style={{ margin: '0 0 14px' }}>Tu gasto estimado ronda las {calc.maintenance} kcal.{calc.raisedToMinimum ? ' Hemos subido el objetivo hasta un mínimo razonable.' : ''}{calc.noDeficit ? ' Con tu altura y tu peso no te proponemos comer menos de lo que gastas. Si quieres cambiar de peso, consúltalo con un profesional.' : ''}</p>
          <ul style={{ listStyle: 'none', padding: 0, margin: '0 0 14px', fontWeight: 700, color: ink }}>
            {(Object.entries(calc.perMeal) as [Meal, number][]).map(([m, k]) => <li key={m} style={{ padding: '4px 0' }}>{names[m]}: {k} kcal</li>)}
          </ul>
        </>
      ) : (
        <p style={{ fontWeight: 600, color: ink }}>{Number(answers.calEdad) < MIN_AGE ? 'Esta estimación no es adecuada para menores de 18 años, así que no la calculamos. Si te interesa, consúltalo con un profesional.' : 'Con esos datos no podemos calcularla. Puedes repetirlo desde Ajustes.'}</p>
      )}
      <p className="nota" style={{ fontSize: 13 }}>Es una estimación general, no un consejo médico ni una dieta.</p>
    </div>
  );
}

function Result({ profile }: { profile: Profile }) {
  const recipes = starterRecipes(ALL_RECIPES, profile);
  return (
    <div>
      <Abuela gesto="celebra" width={150} fallback={<Pic src="/cuestionario/guelita-celebra.webp" emoji="🎉" size={130} tall />} />
      <Heading title="Tu plan está listo" />
      <p style={{ margin: '0 0 14px', fontWeight: 600, color: ink }}>Para empezar, estas recetas encajan contigo:</p>
      <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: 10 }}>
        {recipes.map((r) => (
          <li key={r.id} style={{ ...choice(false), cursor: 'default' }}>
            <span style={{ fontSize: 28 }} aria-hidden>{r.emoji}</span>
            <span>{r.title}<br /><span className="nota" style={{ fontSize: 14 }}>{r.minutes} min</span></span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Quiz({ previous, initial, onDone, onCancel }: Props) {
  const reduce = useReducedMotion();
  const [answers, setAnswers] = useState<QuizAnswers>(initial ?? {});
  const [idx, setIdx] = useState(0);
  const [history, setHistory] = useState<number[]>([]);
  /** Opción elegida en una pregunta con feedback, a la espera de pulsar Continuar. */
  const [picked, setPicked] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const step = STEPS[idx];
  const phaseIndex = PHASES.findIndex((p) => p.id === step.phase);

  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => { window.scrollTo(0, 0); }, [idx]);

  const finish = (a: QuizAnswers) => onDone(profileFrom(a, previous), a, bodyFrom(a));
  const go = (a: QuizAnswers) => {
    const n = nextIndex(idx, a);
    if (n === -1) return finish(a);
    setHistory((h) => [...h, idx]);
    setIdx(n);
    setPicked(null);
  };
  const back = () => {
    clearTimeout(timer.current);
    const prev = history[history.length - 1];
    if (prev === undefined) return onCancel?.();
    setHistory((h) => h.slice(0, -1));
    setIdx(prev);
    setPicked(null);
  };
  const set = (key: string, value: QuizAnswers[string]) => ({ ...answers, [key]: value });
  const choose = (value: string) => {
    const a = set(step.id, value);
    setAnswers(a);
    if (step.kind === 'single' && step.feedback) return setPicked(value);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => go(a), reduce ? 0 : AUTO_MS);
  };

  const profileNow = profileFrom(answers, previous);
  const current = answers[step.id];
  const selected = Array.isArray(current) ? current : [];
  const numbersOk = step.kind === 'numbers' && step.fields.every((f) => typeof answers[f.key] === 'number' && (answers[f.key] as number) >= f.min && (answers[f.key] as number) <= f.max);

  // Qué botón "Continuar" toca (si hace falta uno).
  let button: { label: string; disabled?: boolean; action: () => void } | null = null;
  if (step.kind === 'inter') button = { label: step.button ?? 'Continuar', action: () => go(answers) };
  if (step.kind === 'multi') button = { label: 'Continuar', disabled: selected.length === 0, action: () => go(answers) };
  if (step.kind === 'single' && step.feedback) button = { label: 'Continuar', disabled: !picked, action: () => go(answers) };
  if (step.kind === 'likert') button = { label: 'Continuar', disabled: typeof current !== 'number', action: () => go(answers) };
  if (step.kind === 'numbers') button = { label: 'Continuar', disabled: !numbersOk, action: () => go(answers) };
  if (step.kind === 'calcResult') button = { label: 'Continuar', action: () => go(answers) };
  if (step.kind === 'result') button = { label: 'Abrir la nevera', action: () => finish(answers) };

  const body: ReactNode = (() => {
    switch (step.kind) {
      case 'inter':
        return (
          <div style={{ textAlign: 'center' }}>
            <div style={{ display: 'flex', justifyContent: 'center', margin: '4px 0 16px' }}>{step.anim ? <Abuela gesto={step.anim} width={220} fallback={<Pic src={step.image} emoji={step.emoji} size={190} tall />} /> : <Pic src={step.image} emoji={step.emoji} size={190} tall />}</div>
            <h2 className="titulo" style={{ fontSize: 28, margin: '0 0 10px', color: ink }}>{step.title}</h2>
            <p style={{ fontSize: 17, fontWeight: 600, margin: '0 0 18px', lineHeight: 1.4, color: ink }}>{renderTemplate(step.text, answers)}</p>
            {step.nameField && (
              <label style={{ display: 'block', textAlign: 'left', fontWeight: 800, color: ink }}>
                ¿Cómo te llamamos? <span className="nota" style={{ fontWeight: 600 }}>(opcional)</span>
                <input value={typeof answers.name === 'string' ? answers.name : ''} onChange={(e) => setAnswers(set('name', e.target.value))} placeholder="Tu nombre" maxLength={30}
                  style={{ width: '100%', marginTop: 6, border: '1px solid rgba(60,68,30,0.25)', borderRadius: 12, padding: '12px 14px', fontSize: 18, fontFamily: 'var(--f-texto)', background: '#FFFDF7', color: ink }} />
              </label>
            )}
          </div>
        );
      case 'single': {
        const fb = step.feedback && picked ? step.options.find((o) => o.value === picked)?.feedback : undefined;
        const hasPics = step.options.some((o) => o.image);
        return (
          <>
            <Heading title={step.title} subtitle={step.subtitle} />
            {fb && <FeedbackCard fb={fb} />}
            <div style={{ display: 'grid', gap: 10, gridTemplateColumns: hasPics ? '1fr 1fr' : '1fr' }}>
              {step.options.map((o: Option) => (
                <button key={o.value} type="button" aria-pressed={current === o.value} onClick={() => choose(o.value)} style={{ ...choice(current === o.value), flexDirection: hasPics ? 'column' : 'row', textAlign: hasPics ? 'center' : 'left' }}>
                  {hasPics ? <Pic src={o.image} emoji={o.emoji ?? '•'} size={110} /> : o.emoji && <span aria-hidden style={{ fontSize: 22 }}>{o.emoji}</span>}
                  <span>{o.label}</span>
                </button>
              ))}
            </div>
          </>
        );
      }
      case 'multi':
        return (
          <>
            <Heading title={step.title} subtitle={step.subtitle} />
            <div style={{ display: 'grid', gap: 10 }}>
              {step.options.map((o) => {
                const on = selected.includes(o.value);
                const pick = () => {
                  const next = step.exclusive?.includes(o.value) ? (on ? [] : [o.value]) : toggle(selected.filter((v) => !step.exclusive?.includes(v)), o.value);
                  setAnswers(set(step.id, next));
                };
                return (
                  <button key={o.value} type="button" aria-pressed={on} onClick={pick} style={choice(on)}>
                    {o.emoji && <span aria-hidden style={{ fontSize: 22 }}>{o.emoji}</span>}
                    <span style={{ flex: 1 }}>{o.label}</span>
                    <span aria-hidden>{on ? '✓' : ''}</span>
                  </button>
                );
              })}
            </div>
          </>
        );
      case 'likert': {
        const v = typeof current === 'number' ? current : null;
        return (
          <>
            <Heading title={step.statement} />
            {v !== null && <FeedbackCard fb={step.feedback[likertBand(v)]} />}
            <div style={{ display: 'flex', gap: 8 }}>
              {[1, 2, 3, 4, 5].map((n) => (
                <button key={n} type="button" aria-pressed={v === n} onClick={() => setAnswers(set(step.id, n))} style={{ ...choice(v === n), justifyContent: 'center', padding: '16px 0', fontSize: 20 }}>{n}</button>
              ))}
            </div>
            <p className="nota" style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, margin: '8px 2px 0' }}><span>{step.low}</span><span>{step.high}</span></p>
          </>
        );
      }
      case 'card':
        return (
          <div style={{ textAlign: 'center' }}>
            <h2 className="titulo" style={{ fontSize: 24, margin: '0 0 12px', color: ink }}>¿Te apetece este plato?</h2>
            <Pic src={step.image} emoji="🍽️" size={280} />
            <p style={{ fontWeight: 800, fontSize: 18, margin: '12px 0 16px', color: ink }}>{step.caption}</p>
            <div style={{ display: 'flex', gap: 12 }}>
              <button type="button" className="boton boton--claro" style={{ flex: 1 }} onClick={() => choose('no')}>✗ No</button>
              <button type="button" className="boton" style={{ flex: 1 }} onClick={() => choose('si')}>✓ Me apetece</button>
            </div>
          </div>
        );
      case 'numbers':
        return (
          <>
            <Heading title={step.title} subtitle={step.subtitle} />
            <Numbers step={step} answers={answers} onChange={(k, v) => setAnswers((prev) => { const n = { ...prev }; if (v === undefined) delete n[k]; else n[k] = v; return n; })} />
          </>
        );
      case 'loading':
        return <Loading onDone={() => go(answers)} />;
      case 'calcResult':
        return <CalcResult answers={answers} />;
      case 'result':
        return <Result profile={profileNow} />;
    }
  })();

  const total = visibleCount(answers);
  const position = STEPS.slice(0, idx).filter((s) => !s.skip?.(answers)).length;

  return (
    <main className="app" style={{ padding: 0, minHeight: '100dvh', display: 'flex', flexDirection: 'column' }}>
      <header className="pared-oliva" style={{ padding: '14px 16px 12px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <button type="button" onClick={back} disabled={!history.length && !onCancel} aria-label="Atrás"
            style={{ background: 'none', border: 0, color: 'var(--crema)', fontSize: 16, fontWeight: 700, cursor: 'pointer', padding: 6, opacity: history.length || onCancel ? 1 : 0 }}>← {history.length ? 'Atrás' : 'Salir'}</button>
          <img src="/marca/nombre.png" alt="Güelita" height={28} width={116} />
          <span style={{ width: 64 }} />
        </div>
        <ol aria-label="Progreso" style={{ display: 'flex', gap: 6, listStyle: 'none', padding: 0, margin: '12px 0 4px' }}>
          {PHASES.map((p, i) => (
            <li key={p.id} aria-current={i === phaseIndex ? 'step' : undefined} style={{ flex: 1, height: 5, borderRadius: 3, background: i <= phaseIndex ? 'var(--crema)' : 'rgba(245,236,221,0.3)' }} />
          ))}
        </ol>
        <p style={{ margin: 0, color: 'var(--crema)', fontSize: 12, fontWeight: 800, letterSpacing: 1, opacity: 0.9 }}>{PHASES[phaseIndex].label} · {Math.min(position + 1, total)}/{total}</p>
      </header>

      <AnimatePresence mode="wait">
        <motion.div key={step.id} initial={reduce ? false : { opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={reduce ? undefined : { opacity: 0, x: -24 }} transition={{ duration: 0.18 }}
          style={{ flex: 1, padding: '22px 20px 120px', display: 'flex', flexDirection: 'column' }}>
          <div>{body}</div>
          {DECO[step.id] && <Deco src={DECO[step.id]} />}
        </motion.div>
      </AnimatePresence>

      {button && (
        <div className="pared-crema" style={{ position: 'fixed', left: 0, right: 0, bottom: 0, padding: '12px 20px 18px', borderTop: '1px solid rgba(60,68,30,0.15)', display: 'flex', justifyContent: 'center' }}>
          <button type="button" className="boton" style={{ width: '100%', maxWidth: 400, opacity: button.disabled ? 0.45 : 1 }} disabled={button.disabled} onClick={button.action}>{button.label}</button>
        </div>
      )}
    </main>
  );
}
