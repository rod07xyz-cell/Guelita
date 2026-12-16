-- Güelita: recetas de la app (de ejemplo y desayunos). Solo lectura para la app: las cambia el equipo desde el panel.
create table if not exists public.recetas (
  id text primary key,
  titulo text not null,
  emoji text not null,
  momento text check (momento in ('desayuno', 'comida', 'cena', 'snack')),
  dificultad text check (dificultad in ('facil', 'media')),
  coste text check (coste in ('barato', 'normal')),
  preparacion text check (preparacion in ('noche-antes', 'tupper')),
  minutos int not null check (minutos > 0),
  raciones int not null check (raciones > 0),
  utensilios text[] not null default '{}',
  -- true = basta con tener UNO de los utensilios (por ejemplo horno o micro)
  utensilios_cualquiera boolean not null default false,
  -- [{ "id": "huevos", "amount": "2", "optional": false }, ...]; el id es el del catálogo de la app
  ingredientes jsonb not null,
  pasos text[] not null,
  consejo text not null,
  imagen text,
  ejemplo boolean not null default false,
  orden int not null default 0,
  creada timestamptz not null default now()
);

alter table public.recetas enable row level security;

-- Cualquiera con sesión (también los usuarios anónimos) puede leerlas; nadie puede escribir desde la app.
create policy "recetas: leer" on public.recetas
  for select to authenticated using (true);
