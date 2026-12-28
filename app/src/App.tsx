import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from 'motion/react';
import { useMemo, useRef, useState } from 'react';

import { DayCard } from '@/components/DayCard';
import { Fridge } from '@/components/Fridge';
import { Panel } from '@/components/Panel';
import { Pantry } from '@/components/Pantry';
import { ShelfJourney } from '@/components/ShelfJourney';
import { ALL_RECIPES, getRecipe } from '@/data/recipes';
import { shelfPhoto } from '@/data/geometry';
import { pickScene, SCENES } from '@/data/shelfScenes';
import { photoOf } from '@/data/foodImages';
import { FRIDGE_SHELVES, PANTRY_SHELVES } from '@/data/shelves';
import type { PantryItem, Recipe } from '@/data/types';
import { Unpack, type Place, type Unpacked } from '@/components/Unpack';
import { greeting } from '@/lib/abuela';
import { buildAiRequest } from '@/lib/aiRecipe';
import { cloudEnabled, inventRecipe } from '@/lib/cloud';
import { daysSince } from '@/lib/dates';
import { dailyTarget } from '@/lib/diary';
import { spotOf, type Spot } from '@/lib/placement';
import { hasAllergen, suggest, type Suggestion } from '@/lib/recommend';
import { computeStats } from '@/lib/stats';
import { Bag } from '@/screens/Bag';
import { Day, type DayView } from '@/screens/Day';
import { ItemView } from '@/screens/ItemView';
import { Quiz } from '@/screens/Quiz';
import { Settings } from '@/screens/Settings';
import { RecipeView } from '@/screens/RecipeView';
import { Review } from '@/screens/Review';
import { Table } from '@/screens/Table';
import { nowIso, useStore } from '@/store/StoreProvider';
import type { NewItem } from '@/store/state';

type Sheet = 'bolsa' | 'mesa' | 'repaso' | 'ajustes' | 'dia' | null;
/** Dentro de qué balda estás mirando de cerca, y desde dónde arrancó el viaje. */
type Journey = { place: 'nevera' | 'despensa'; index: number; rects: Partial<Record<Spot, DOMRect>>; box: DOMRect };

export default function App() {
  const { state, dispatch } = useStore();
  const [fridgeOpen, setFridgeOpen] = useState(false);
  const [pantryOpen, setPantryOpen] = useState(false);
  const [sheet, setSheet] = useState<Sheet>(null);
  const [recipe, setRecipe] = useState<Recipe | null>(null);
  const [itemId, setItemId] = useState<string | null>(null);
  const [seed] = useState(() => Math.floor(Math.random() * 1000));
  const [journey, setJourney] = useState<Journey | null>(null);
  const fridgeBox = useRef<HTMLDivElement>(null);
  const pantryBox = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const [meal, setMeal] = useState<'desayuno' | undefined>(undefined);
  const [inventing, setInventing] = useState(false);
  const [inventError, setInventError] = useState<string | null>(null);
  const [dayStart, setDayStart] = useState<DayView>('dia');
  /** La bolsa vaciándose: lo que vuela, lo que había antes y a dónde ha llegado ya. */
  const [unpack, setUnpack] = useState<{ foods: Unpacked[]; before: PantryItem[]; landed: Place[] } | null>(null);
  const [plateFrom, setPlateFrom] = useState<DOMRect | null>(null);
  const [redoQuiz, setRedoQuiz] = useState(false);

  const stats = useMemo(() => computeStats(state.cookLog), [state.cookLog]);
  const suggestions = useMemo(() => (sheet === 'mesa' ? suggest(ALL_RECIPES, state.pantry, state.profile, { meal }) : []), [sheet, state.pantry, state.profile, meal]);
  const toReview = useMemo(() => state.pantry.filter((p) => daysSince(p.reviewedAt) >= 7), [state.pantry]);
  const item = state.pantry.find((p) => p.id === itemId) ?? null;

  // La primera vez el cuestionario es obligatorio; desde Ajustes se puede repetir y salir sin cambiar nada.
  if (!state.profile || redoQuiz) {
    return (
      <Quiz previous={state.profile} initial={redoQuiz ? state.quiz : null}
        onCancel={redoQuiz ? () => setRedoQuiz(false) : undefined}
        onDone={(profile, quiz, body) => { dispatch({ type: 'finishQuiz', profile, quiz, body }); setRedoQuiz(false); }} />
    );
  }

  const empty = (items: NewItem[]) => {
    setSheet(null);
    const now = nowIso();
    const fakeSpots = items.map((i) => spotOf({ ingredientId: i.ingredient?.id ?? null, zone: i.ingredient?.zone ?? 'despensa' }));
    if (reduce) {
      if (fakeSpots.some((s) => !s.startsWith('despensa'))) setFridgeOpen(true);
      if (fakeSpots.some((s) => s.startsWith('despensa'))) setPantryOpen(true);
    } else {
      // La compra se guarda ya; las baldas siguen como estaban hasta que llega cada cosa.
      setUnpack({
        before: state.pantry, landed: [],
        foods: items.map((i, n) => ({ key: `${n}-${i.name}`, name: i.name, spot: fakeSpots[n], src: photoOf({ ingredientId: i.ingredient?.id ?? null, zone: i.ingredient?.zone ?? 'despensa' }) })),
      });
    }
    dispatch({ type: 'addItems', items, now });
  };

  const target = dailyTarget(state.body, state.quiz)?.target ?? null;
  const openDay = (view: DayView) => { setDayStart(view); setSheet('dia'); };

  const openPlace = (p: Place) => (p === 'nevera' ? setFridgeOpen : setPantryOpen)(true);
  const shownIn = (p: Place) => (unpack && !unpack.landed.includes(p) ? unpack.before : state.pantry);

  const openItem = (p: PantryItem) => setItemId(p.id);
  const invent = async () => {
    if (!state.profile || inventing) return;
    setInventing(true);
    setInventError(null);
    try {
      const r = await inventRecipe(buildAiRequest(state.pantry, state.profile));
      // A la IA se le dicen las alergias, pero no se da por hecho que las cumpla.
      if (hasAllergen(r, state.profile)) throw new Error('La receta lleva un alérgeno');
      setSheet(null);
      setRecipe(r);
    } catch (error) {
      console.warn('Receta IA', error);
      setInventError('Ahora no me sale, fi. Prueba en un rato o elige uno de estos platos.');
    } finally {
      setInventing(false);
    }
  };
  const libre = state.fridgeMode === 'libre';
  const moveTo = libre ? (p: PantryItem, spot: Spot) => dispatch({ type: 'moveItem', id: p.id, spot }) : undefined;
  const enter = (place: Journey['place']) => (spot: Spot, from: DOMRect) => {
    const shelves = place === 'nevera' ? FRIDGE_SHELVES : PANTRY_SHELVES;
    const el = (place === 'nevera' ? fridgeBox : pantryBox).current;
    if (!el) return;
    // Se apunta dónde está cada balda antes de acercarse, para volver luego a la balda en la que estés.
    const rects: Journey['rects'] = { [spot]: from };
    el.querySelectorAll<HTMLElement>('[data-spot]').forEach((n) => {
      const sp = n.dataset.spot as Spot;
      if (sp !== spot && !rects[sp]) rects[sp] = n.getBoundingClientRect();
    });
    setJourney({ place, index: Math.max(0, shelves.findIndex((s) => s.spot === spot)), rects, box: el.getBoundingClientRect() });
  };
  const journeyShelves = journey?.place === 'despensa' ? PANTRY_SHELVES : FRIDGE_SHELVES;
  const journeyFrom = journey ? journey.rects[journeyShelves[journey.index].spot] ?? null : null;
  // La cocina se acerca hacia la balda en la que estás mientras la escena se abre encima.
  const origin = journey && journeyFrom ? `${journeyFrom.left + journeyFrom.width / 2 - journey.box.left}px ${journeyFrom.top + journeyFrom.height / 2 - journey.box.top}px` : '50% 50%';
  const zoomed = (place: Journey['place']) => (journey?.place === place && !reduce ? { scale: 2.2, opacity: 0.4 } : { scale: 1, opacity: 1 });
  const zoomTransition = { type: 'spring' as const, stiffness: 140, damping: 22 };

  const urgent = state.pantry.filter((p) => p.expiresAt && daysSince(p.expiresAt) >= -1).length;

  return (
    <LayoutGroup>
      <main className="app" style={{ padding: '22px 18px 130px' }}>
        <header className="pared-oliva" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', margin: '-22px -18px 18px', padding: '14px 18px' }}>
          <h1 className="titulo" style={{ display: 'flex', alignItems: 'center', gap: 14, fontSize: 25, color: 'var(--crema)' }}>
            <img src="/marca/icono.png" alt="Güelita" width={33} height={38} />
            {greeting(state.profile.name || undefined)}
          </h1>
            <button type="button" aria-label="Ajustes" onClick={() => setSheet('ajustes')} style={{ background: 'none', border: 0, color: 'var(--crema)', fontSize: 22, cursor: 'pointer', padding: 4 }}>⚙</button>
        </header>

        <div style={{ marginBottom: 20 }}><Panel /></div>
        <DayCard log={state.foodLog} target={target} onOpen={() => openDay('dia')} onAdd={() => openDay('apuntar')} />
        <motion.div ref={fridgeBox} animate={zoomed('nevera')} transition={zoomTransition} style={{ scrollMarginTop: 14, transformOrigin: journey?.place === 'nevera' ? origin : '50% 50%' }}>
        <Fridge
          onEnter={enter('nevera')}
          open={fridgeOpen}
          onToggle={() => setFridgeOpen((o) => !o)}
          pantry={shownIn('nevera')}
          onItem={openItem}
          mode={state.fridgeMode}
          onMove={moveTo}
          doorFront={null}
        />
        </motion.div>
        {/* Lo que dice la güela, en una línea y sin carteles. */}
        <p style={{ margin: '16px 2px 10px', fontSize: 15, fontWeight: 600, color: 'var(--oliva)' }}>
          {state.pantry.length === 0
            ? 'Nevera vacía. Vacía la bolsa de la compra y apaño algo.'
            : urgent > 0
              ? `${urgent} cosa${urgent > 1 ? 's caducan' : ' caduca'} ya. ${fridgeOpen ? 'Toca una balda para verla de cerca.' : 'Abre la nevera.'}`
              : fridgeOpen
                ? libre ? 'Arrastra cada cosa a donde la tengas tú.' : 'Toca una balda para verla de cerca.'
                : `Hay ${state.pantry.length} cosas. Abre la nevera.`}
        </p>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
          <div role="radiogroup" aria-label="Cómo ordenas la nevera" style={{ display: 'flex', gap: 6 }}>
            {(['ordenada', 'libre'] as const).map((m) => (
              <button key={m} type="button" role="radio" aria-checked={state.fridgeMode === m}
                onClick={() => dispatch({ type: 'setFridgeMode', mode: m })} className="ficha">
                {m === 'ordenada' ? 'Ordenada' : 'A mi manera'}
              </button>
            ))}
          </div>
          <button type="button" onClick={() => setFridgeOpen((o) => !o)} style={{ background: 'none', border: 0, fontSize: 15, fontWeight: 700, color: 'var(--oliva)', cursor: 'pointer', padding: 8 }}>
            {fridgeOpen ? 'Cerrar nevera' : 'Abrir nevera'}
          </button>
        </div>

        {/* Contadores: sobrios, en fila, como un ticket. */}
        <dl style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', margin: '18px 0 0', padding: '12px 0', borderTop: '1px solid rgba(60,68,30,0.15)', borderBottom: '1px solid rgba(60,68,30,0.15)' }}>
          {[[stats.thisWeek, 'platos esta semana'], [stats.savedTotal, 'cosas salvadas'], [stats.weekStreak, 'semanas seguidas']].map(([n, label]) => (
            <div key={label} style={{ textAlign: 'center' }}>
              <dd style={{ margin: 0, fontSize: 24, fontWeight: 800, color: 'var(--oliva-oscuro)' }}>{n}</dd>
              <dt style={{ fontSize: 12, fontWeight: 600, color: 'var(--oliva)' }}>{label}</dt>
            </div>
          ))}
        </dl>

        <h2 className="titulo" style={{ fontSize: 18, margin: '30px 2px 14px', color: 'var(--oliva-oscuro)' }}>Despensa</h2>
        <motion.div ref={pantryBox} animate={zoomed('despensa')} transition={zoomTransition} style={{ scrollMarginTop: 60, transformOrigin: journey?.place === 'despensa' ? origin : '50% 50%' }}>
          <Pantry open={pantryOpen} onToggle={() => setPantryOpen((o) => !o)} pantry={shownIn('despensa')} onItem={openItem} mode={state.fridgeMode} onMove={moveTo} onEnter={enter('despensa')} />
        </motion.div>

        {toReview.length > 0 && (
          <motion.button type="button" onClick={() => setSheet('repaso')} whileTap={{ scale: 0.98 }} className="cartel"
            style={{ display: 'block', width: '100%', marginTop: 28, textAlign: 'left', cursor: 'pointer' }}>
            <span className="nota" style={{ fontSize: 15 }}>Hace una semana que no miro la nevera. ¿Me dejas? ({toReview.length})</span>
          </motion.button>
        )}
      </main>

      <nav className="pared-crema" style={{ position: 'fixed', left: 0, right: 0, bottom: 0, zIndex: 10, display: 'flex', justifyContent: 'center', padding: '12px 16px 18px', borderTop: '1px solid rgba(60,68,30,0.15)' }}>
        <div style={{ display: 'flex', gap: 10, width: '100%', maxWidth: 400 }}>
          <button type="button" className="boton boton--maiz" style={{ flex: 1 }} onClick={() => setSheet('bolsa')}>Vaciar la bolsa</button>
          <button type="button" className="boton" style={{ flex: 1 }} onClick={() => setSheet('mesa')}>¿Qué ceno hoy?</button>
        </div>
      </nav>

      {unpack && (
        <Unpack foods={unpack.foods} boxes={{ nevera: fridgeBox, despensa: pantryBox }} onOpen={openPlace}
          onLanded={(p) => setUnpack((u) => (u ? { ...u, landed: [...u.landed, p] } : u))}
          onDone={() => {
            // También si se salta a medias: queda abierto todo lo que ha recibido algo.
            for (const f of unpack.foods) openPlace(f.spot.startsWith('despensa') ? 'despensa' : 'nevera');
            setUnpack(null);
          }} />
      )}

      <AnimatePresence>
        {journey && (
          <ShelfJourney
            key={journey.place}
            place={journey.place}
            shelves={journeyShelves}
            index={journey.index}
            onIndex={(index) => setJourney((j) => (j ? { ...j, index } : j))}
            from={journeyFrom}
            itemsAt={(spot) => state.pantry.filter((p) => spotOf(p, state.fridgeMode) === spot)}
            onItem={openItem}
            onClose={() => setJourney(null)}
            photo={(spot) => {
              const g = shelfPhoto(spot);
              if (!g) return null;
              const items = state.pantry.filter((p) => spotOf(p, state.fridgeMode) === spot);
              return { src: pickScene(SCENES, spot, items)?.src ?? g.base, band: g.band, aspect: g.aspect };
            }}
          />
        )}
      </AnimatePresence>

      <Settings open={sheet === 'ajustes'} onClose={() => setSheet(null)} profile={state.profile} quiz={state.quiz} body={state.body}
        onProfile={(profile) => dispatch({ type: 'setProfile', profile })} onClearBody={() => dispatch({ type: 'clearBody' })}
        onCalc={() => openDay('calculadora')} hasFoodLog={state.foodLog.length > 0} onClearFoodLog={() => dispatch({ type: 'clearFoodLog' })}
        onRedoQuiz={() => { setSheet(null); setRedoQuiz(true); }} />
      <Day open={sheet === 'dia'} start={dayStart} onClose={() => setSheet(null)} body={state.body} quiz={state.quiz} log={state.foodLog} pantry={state.pantry} profile={state.profile}
        onRecipe={(r) => { setSheet(null); setRecipe(r); }}
        onAdd={(entries) => dispatch({ type: 'logFood', entries, now: nowIso() })} onRemove={(id) => dispatch({ type: 'removeFood', id })}
        onBody={(body, activity, goal) => dispatch({ type: 'setBody', body, activity, goal })} />
      <Bag open={sheet === 'bolsa'} onClose={() => setSheet(null)} onEmpty={empty} />
      <Table meal={meal} onMeal={setMeal} open={sheet === 'mesa'} onClose={() => { setSheet(null); setInventError(null); }} suggestions={suggestions} seed={seed}
        invent={cloudEnabled && state.pantry.length > 0 ? { run: () => void invent(), busy: inventing, error: inventError } : undefined}
        onPick={(s: Suggestion, from) => { setPlateFrom(from); setSheet(null); setRecipe(getRecipe(s.recipe.id) ?? s.recipe); }} />
      <RecipeView recipe={recipe} pantry={state.pantry} seed={seed} counting={target !== null} onLog={(entry) => dispatch({ type: 'logFood', entries: [entry], now: nowIso() })} onClose={() => { setRecipe(null); setPlateFrom(null); }} from={plateFrom} week={stats.thisWeek}
        onCooked={(r, result) => dispatch({ type: 'cook', recipeId: r.id, result, now: nowIso() })} />
      <ItemView item={item} onClose={() => setItemId(null)}
        onStock={(stock) => { if (item) dispatch({ type: 'setStock', id: item.id, stock, now: nowIso() }); setItemId(null); }}
        onRemove={() => { if (item) dispatch({ type: 'removeItem', id: item.id }); setItemId(null); }} />
      <Review open={sheet === 'repaso'} items={toReview}
        onAnswer={(id, answer) => dispatch({ type: 'review', id, answer, now: nowIso() })}
        onClose={() => { dispatch({ type: 'finishReview', now: nowIso() }); setSheet(null); }} />
    </LayoutGroup>
  );
}
