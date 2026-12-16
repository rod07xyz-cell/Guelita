import { createClient, type SupabaseClient } from '@supabase/supabase-js';

import type { Recipe } from '@/data/types';

import { toRecipe, type AiRequest } from './aiRecipe';

/**
 * La nube (Supabase) es opcional: si no hay VITE_SUPABASE_URL y VITE_SUPABASE_KEY la app
 * sigue funcionando solo con lo guardado en el navegador, como hasta ahora.
 */
const URL = import.meta.env.VITE_SUPABASE_URL;
const KEY = import.meta.env.VITE_SUPABASE_KEY;
export const cloudEnabled = Boolean(URL && KEY);

let ready: Promise<SupabaseClient | null> | null = null;

/** Cliente con sesión: la primera vez entra como usuario anónimo (sin email ni contraseña). */
function cloud(): Promise<SupabaseClient | null> {
  if (!cloudEnabled) return Promise.resolve(null);
  ready ??= (async () => {
    const sb = createClient(URL!, KEY!);
    const { data } = await sb.auth.getSession();
    if (!data.session) {
      const { error } = await sb.auth.signInAnonymously();
      if (error) throw error;
    }
    return sb;
  })().catch((error: unknown) => {
    console.warn('Sin conexión con la nube', error);
    ready = null; // se reintenta en la siguiente llamada
    return null;
  });
  return ready;
}

export type Remote = { data: Record<string, unknown>; updatedAt: string };

/** Lo último guardado en la nube por este usuario, o null si no hay nada (o no hay nube). */
export async function loadRemote(): Promise<Remote | null> {
  const sb = await cloud();
  if (!sb) return null;
  const { data, error } = await sb.from('estados').select('datos, actualizado').maybeSingle();
  if (error) {
    console.warn('No se pudo leer de la nube', error);
    return null;
  }
  return data ? { data: data.datos as Record<string, unknown>, updatedAt: data.actualizado as string } : null;
}

/** Guarda en la nube el inventario y el resto del estado. Devuelve false si no se pudo. */
export async function saveRemote(datos: Record<string, unknown>, updatedAt: string): Promise<boolean> {
  const sb = await cloud();
  if (!sb) return false;
  const { data: u } = await sb.auth.getUser();
  if (!u.user) return false;
  const { error } = await sb.from('estados').upsert({ usuario: u.user.id, datos, actualizado: updatedAt });
  if (error) console.warn('No se pudo guardar en la nube', error);
  return !error;
}

/** Pide a la güela (Groq, vía la función `receta-ia`) una receta con lo que hay. */
export async function inventRecipe(req: AiRequest): Promise<Recipe> {
  const sb = await cloud();
  if (!sb) throw new Error('Sin conexión');
  const { data, error } = await sb.functions.invoke('receta-ia', { body: req });
  if (error) throw error;
  const recipe = toRecipe(data);
  if (!recipe) throw new Error('Respuesta sin receta');
  return recipe;
}
