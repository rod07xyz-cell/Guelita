import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from 'motion/react';
import { useMemo, useRef, useState } from 'react';

import { Fridge } from '@/components/Fridge';
import { Pantry } from '@/components/Pantry';
import { ShelfJourney } from '@/components/ShelfJourney';
import { getRecipe, RECIPES } from '@/data/recipes';
import { FRIDGE_SHELVES, PANTRY_SHELVES } from '@/data/shelves';
import type { PantryItem, Recipe } from '@/data/types';
import { greeting } from '@/lib/abuela';
import { daysSince } from '@/lib/dates';
import { spotOf, type Spot } from '@/lib/placement';
import { suggest, type Suggestion } from '@/lib/recommend';
import { computeStats } from '@/lib/stats';
import { Bag } from '@/screens/Bag';
import { ItemView } from '@/screens/ItemView';
import { Onboarding } from '@/screens/Onboarding';
import { RecipeView } from '@/screens/RecipeView';
import { Review } from '@/screens/Review';
import { Table } from '@/screens/Table';
import { nowIso, useStore } from '@/store/StoreProvider';
import type { NewItem } from '@/store/state';

type Sheet = 'bolsa' | 'mesa' | 'repaso' | null;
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

  const stats = useMemo(() => computeStats(state.cookLog), [state.cookLog]);
  const suggestions = useMemo(() => (sheet === 'mesa' ? suggest(RECIPES, state.pantry, state.profile) : []), [sheet, state.pantry, state.profile]);
  const toReview = useMemo(() => state.pantry.filter((p) => daysSince(p.reviewedAt) >= 7), [state.pantry]);
  const item = state.pantry.find((p) => p.id === itemId) ?? null;

  if (!state.profile) return <Onboarding onDone={(profile) => dispatch({ type: 'setProfile', profile })} />;

  const empty = (items: NewItem[]) => {
    const now = nowIso();
    const fakeSpots = items.map((i) => spotOf({ ingredientId: i.ingredient?.id ?? null, zone: i.ingredient?.zone ?? 'despensa' }));
    // Se abre lo que haga falta para que se vea a cada cosa llegar a su sitio.
    if (fakeSpots.some((s) => !s.startsWith('despensa'))) setFridgeOpen(true);
    if (fakeSpots.some((s) => s.startsWith('despensa'))) setPantryOpen(true);
    setSheet(null);
    dispatch({ type: 'addItems', items, now });
  };

  const openItem = (p: PantryItem) => setItemId(p.id);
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
        <header style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: 18 }}>
          <h1 className="titulo" style={{ fontSize: 44, color: 'var(--tomate)', WebkitTextStroke: '1.5px var(--tinta)', rotate: '-2deg' }}>Güelita</h1>
          <span className="nota" style={{ fontSize: 22 }}>{greeting(state.profile.name || undefined)}</span>
        </header>

        <motion.div ref={fridgeBox} animate={zoomed('nevera')} transition={zoomTransition} style={{ transformOrigin: journey?.place === 'nevera' ? origin : '50% 50%' }}>
        <Fridge
          onEnter={enter('nevera')}
          open={fridgeOpen}
          onToggle={() => setFridgeOpen((o) => !o)}
          pantry={state.pantry}
          onItem={openItem}
          mode={state.fridgeMode}
          onMove={moveTo}
          doorFront={
            <>
              <div className="cartel" style={{ position: 'absolute', left: 26, right: 46, top: 138, rotate: '-2deg', padding: '12px 14px' }}>
                <span aria-hidden style={{ position: 'absolute', top: -10, left: 20, width: 20, height: 20, borderRadius: 99, background: 'var(--maiz)', border: 'var(--trazo)' }} />
                <p className="nota" style={{ fontSize: 21, margin: 0, lineHeight: 1.1 }}>
                  {state.pantry.length === 0
                    ? 'Nevera vacía. Vacía la bolsa de la compra y apaño algo.'
                    : urgent > 0
                      ? `Tienes ${urgent} cosa${urgent > 1 ? 's' : ''} que caduca${urgent > 1 ? 'n' : ''} ya. ¡Ábreme!`
                      : `Hay ${state.pantry.length} cosas. Tira de la manilla.`}
                </p>
              </div>
              <Magnet top={300} left={26} n={stats.thisWeek} label="platos esta semana" bg="var(--maiz)" tilt={-5} />
              <Magnet top={300} left={150} n={stats.savedTotal} label="cosas salvadas" bg="var(--menta)" tilt={4} />
              <Magnet top={420} left={80} n={stats.weekStreak} label="semanas seguidas" bg="var(--nevera)" tilt={-2} />
            </>
          }
        />
        </motion.div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 18, gap: 10 }}>
          <div role="radiogroup" aria-label="Cómo ordenas la nevera" style={{ display: 'flex', border: 'var(--trazo)', background: 'var(--nevera)' }}>
            {(['ordenada', 'libre'] as const).map((m) => (
              <button key={m} type="button" role="radio" aria-checked={state.fridgeMode === m}
                onClick={() => dispatch({ type: 'setFridgeMode', mode: m })}
                style={{ border: 0, padding: '8px 12px', fontWeight: 800, fontSize: 14, cursor: 'pointer', background: state.fridgeMode === m ? 'var(--tinta)' : 'transparent', color: state.fridgeMode === m ? 'var(--nevera)' : 'var(--tinta)' }}>
                {m === 'ordenada' ? 'Ordenada' : 'A mi manera'}
              </button>
            ))}
          </div>
          {fridgeOpen && (
            <button type="button" onClick={() => setFridgeOpen(false)} className="nota" style={{ background: 'none', border: 0, fontSize: 22, cursor: 'pointer' }}>cerrar la nevera</button>
          )}
        </div>
        {fridgeOpen && (
          <p className="nota" style={{ fontSize: 19, margin: '8px 0 0' }}>
            {libre ? 'Arrastra cada cosa a donde la tengas tú, que yo me acuerdo.' : 'Toca una balda y te meto dentro, a verla de cerca.'}
          </p>
        )}

        <div style={{ height: 50 }} />
        <motion.div ref={pantryBox} animate={zoomed('despensa')} transition={zoomTransition} style={{ transformOrigin: journey?.place === 'despensa' ? origin : '50% 50%' }}>
          <Pantry open={pantryOpen} onToggle={() => setPantryOpen((o) => !o)} pantry={state.pantry} onItem={openItem} mode={state.fridgeMode} onMove={moveTo} onEnter={enter('despensa')} />
        </motion.div>

        {toReview.length > 0 && (
          <motion.button type="button" onClick={() => setSheet('repaso')} whileTap={{ scale: 0.97 }} className="cartel"
            style={{ display: 'block', width: '100%', marginTop: 36, rotate: '1deg', textAlign: 'left', cursor: 'pointer' }}>
            <span className="nota" style={{ fontSize: 22 }}>Hace una semana que no miro la nevera. ¿Me dejas? ({toReview.length})</span>
          </motion.button>
        )}
      </main>

      <nav style={{ position: 'fixed', left: 0, right: 0, bottom: 0, zIndex: 10, display: 'flex', justifyContent: 'center', padding: '14px 16px 20px', background: 'var(--tinta)' }}>
        <div style={{ display: 'flex', gap: 12, width: '100%', maxWidth: 400 }}>
          <button type="button" className="boton boton--maiz" style={{ flex: 1, fontSize: 18, padding: 0, boxShadow: '4px 4px 0 var(--nevera)' }} onClick={() => setSheet('bolsa')}>Vaciar la bolsa</button>
          <button type="button" className="boton" style={{ flex: 1, fontSize: 18, padding: 0, boxShadow: '4px 4px 0 var(--nevera)' }} onClick={() => setSheet('mesa')}>¿Qué ceno hoy?</button>
        </div>
      </nav>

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
          />
        )}
      </AnimatePresence>

      <Bag open={sheet === 'bolsa'} onClose={() => setSheet(null)} onEmpty={empty} />
      <Table open={sheet === 'mesa'} onClose={() => setSheet(null)} suggestions={suggestions} seed={seed}
        onPick={(s: Suggestion) => { setSheet(null); setRecipe(getRecipe(s.recipe.id) ?? s.recipe); }} />
      <RecipeView recipe={recipe} pantry={state.pantry} seed={seed} onClose={() => setRecipe(null)}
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

function Magnet({ top, left, n, label, bg, tilt }: { top: number; left: number; n: number; label: string; bg: string; tilt: number }) {
  return (
    <div className="pegatina-redonda" style={{ position: 'absolute', top, left, width: 104, height: 104, background: bg, flexDirection: 'column', rotate: `${tilt}deg`, boxShadow: '4px 4px 0 var(--tinta)' }}>
      <span style={{ fontSize: 36 }}>{n}</span>
      <span style={{ fontFamily: 'var(--f-texto)', fontWeight: 800, fontSize: 11, padding: '0 10px' }}>{label}</span>
    </div>
  );
}
