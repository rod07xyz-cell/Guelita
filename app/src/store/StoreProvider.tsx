import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useRef, type PropsWithChildren } from 'react';

import { cloudEnabled, loadRemote, saveRemote } from '@/lib/cloud';

import { initialState, reducer, type Action, type State } from './state';

const STORAGE_KEY = 'guelita:v1';
/** Cuándo cambió por última vez lo guardado en este navegador (para saber si la nube es más nueva). */
const SAVED_AT_KEY = 'guelita:v1:guardado';
/** Espera tras el último cambio antes de subirlo a la nube, para no mandar una petición por toque. */
const CLOUD_DELAY_MS = 2000;

type Store = { state: State; dispatch: (action: Action) => void };

const StoreContext = createContext<Store | null>(null);

function load(): State {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return reducer(initialState, { type: 'hydrate', state: raw ? JSON.parse(raw) : {} });
  } catch (error) {
    console.warn('No se pudo leer lo guardado', error);
    return reducer(initialState, { type: 'hydrate', state: {} });
  }
}

const toSave = ({ hydrated: _ignored, ...rest }: State) => rest;

export function StoreProvider({ children }: PropsWithChildren) {
  const [state, dispatch] = useReducer(reducer, undefined, load);
  /** No se sube nada hasta haber mirado si la nube tiene algo más nuevo. */
  const cloudChecked = useRef(!cloudEnabled);

  // Al arrancar: si en la nube hay algo más nuevo que lo de este navegador, se usa eso.
  useEffect(() => {
    if (!cloudEnabled) return;
    let alive = true;
    void loadRemote().then((remote) => {
      if (!alive) return;
      const localAt = localStorage.getItem(SAVED_AT_KEY) ?? '';
      if (remote && remote.updatedAt > localAt) {
        localStorage.setItem(SAVED_AT_KEY, remote.updatedAt);
        dispatch({ type: 'hydrate', state: remote.data as Partial<State> });
      }
      cloudChecked.current = true;
    });
    return () => { alive = false; };
  }, []);

  useEffect(() => {
    const data = toSave(state);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (error) {
      console.warn('No se pudo guardar', error);
    }
    if (!cloudEnabled) return;
    const timer = setTimeout(() => {
      if (!cloudChecked.current) return;
      // Datos que ya había antes de activar la nube: se les pone hora la primera vez para poder subirlos.
      let at = localStorage.getItem(SAVED_AT_KEY);
      if (!at) {
        at = new Date().toISOString();
        try { localStorage.setItem(SAVED_AT_KEY, at); } catch { /* da igual */ }
      }
      void saveRemote(data as Record<string, unknown>, at);
    }, CLOUD_DELAY_MS);
    return () => clearTimeout(timer);
  }, [state]);

  // Cada cosa que hace el usuario apunta la hora: así se sabe qué es más nuevo, el navegador o la nube.
  const userDispatch = useCallback((action: Action) => {
    if (action.type !== 'hydrate') {
      try { localStorage.setItem(SAVED_AT_KEY, new Date().toISOString()); } catch { /* sin espacio: da igual */ }
    }
    dispatch(action);
  }, []);

  const value = useMemo(() => ({ state, dispatch: userDispatch }), [state, userDispatch]);
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useStore(): Store {
  const store = useContext(StoreContext);
  if (!store) throw new Error('useStore fuera de StoreProvider');
  return store;
}

export const nowIso = () => new Date().toISOString();
