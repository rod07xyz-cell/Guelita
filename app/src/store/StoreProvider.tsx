import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useContext, useEffect, useMemo, useReducer, type PropsWithChildren } from 'react';

import { initialState, reducer, type Action, type State } from './state';

const STORAGE_KEY = 'guelita:v1';

type Store = { state: State; dispatch: (action: Action) => void };

const StoreContext = createContext<Store | null>(null);

export function StoreProvider({ children }: PropsWithChildren) {
  const [state, dispatch] = useReducer(reducer, initialState);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => dispatch({ type: 'hydrate', state: raw ? JSON.parse(raw) : {} }))
      .catch((error) => {
        console.warn('No se pudo leer lo guardado', error);
        dispatch({ type: 'hydrate', state: {} });
      });
  }, []);

  useEffect(() => {
    if (!state.hydrated) return;
    const { hydrated: _ignored, ...toSave } = state;
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(toSave)).catch((error) =>
      console.warn('No se pudo guardar', error),
    );
  }, [state]);

  const value = useMemo(() => ({ state, dispatch }), [state]);
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): Store {
  const store = useContext(StoreContext);
  if (!store) throw new Error('useStore fuera de StoreProvider');
  return store;
}

export const nowIso = () => new Date().toISOString();
