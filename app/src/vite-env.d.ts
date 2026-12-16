/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** URL del proyecto de Supabase (Ajustes → API). Sin ella la app funciona solo en el navegador. */
  readonly VITE_SUPABASE_URL?: string;
  /** Clave pública (publishable/anon) del proyecto. Es pública por diseño: la seguridad la ponen las políticas RLS. */
  readonly VITE_SUPABASE_KEY?: string;
}
