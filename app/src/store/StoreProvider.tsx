import { createContext, useContext, useEffect, useMemo, useReducer, type PropsWithChildren } from 'react';

import { initialState, reducer, type Action, type State } from './state';

const STORAGE_KEY = 'guelita:v1';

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

export function StoreProvider({ children }: PropsWithChildren) {
  const [state, dispatch] = useReducer(reducer, undefined, load);

  useEffect(() => {
    const { hydrated: _ignored, ...toSave } = state;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(toSave));
    } catch (error) {
      console.warn('No se pudo guardar', error);
    }
  }, [state]);

  const value = useMemo(() => ({ state, dispatch }), [state]);
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useStore(): Store {
  const store = useContext(StoreContext);
  if (!store) throw new Error('useStore fuera de StoreProvider');
  return store;
}

export const nowIso = () => new Date().toISOString();
