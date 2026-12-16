-- Güelita: lo que cada usuario tiene en la nevera y la despensa (y su perfil y lo cocinado).
-- Se guarda todo junto en un JSON por usuario: es lo más sencillo para el MVP y la app ya lo maneja así.
create table if not exists public.estados (
  usuario uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  datos jsonb not null,
  actualizado timestamptz not null default now()
);

-- Cada usuario (también los anónimos) solo ve y toca su propia fila.
alter table public.estados enable row level security;

create policy "estados: leer lo mío" on public.estados
  for select to authenticated using ((select auth.uid()) = usuario);
create policy "estados: crear lo mío" on public.estados
  for insert to authenticated with check ((select auth.uid()) = usuario);
create policy "estados: cambiar lo mío" on public.estados
  for update to authenticated using ((select auth.uid()) = usuario) with check ((select auth.uid()) = usuario);
create policy "estados: borrar lo mío" on public.estados
  for delete to authenticated using ((select auth.uid()) = usuario);

-- Para mirar en el panel qué se guarda en las neveras (validación): un ingrediente por fila.
create or replace view public.inventario
with (security_invoker = true) as
select e.usuario,
       item ->> 'name'        as nombre,
       item ->> 'ingredientId' as ingrediente,
       item ->> 'zone'        as zona,
       item ->> 'stock'       as cantidad,
       (item ->> 'addedAt')::timestamptz   as anadido,
       (item ->> 'expiresAt')::timestamptz as caduca
from public.estados e
cross join lateral jsonb_array_elements(coalesce(e.datos -> 'pantry', '[]'::jsonb)) as item;
