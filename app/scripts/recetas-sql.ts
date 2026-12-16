/**
 * Genera el SQL que carga en Supabase las recetas de la app (src/data).
 * Uso: npx vite-node scripts/recetas-sql.ts > ../supabase/seed-recetas.sql  (con SOLO_DESAYUNOS=1, solo los desayunos)
 */
import { ALL_RECIPES } from '../src/data/recipes';

const q = (s: string) => `'${s.replaceAll("'", "''")}'`;
const arr = (a: string[]) => (a.length ? `array[${a.map(q).join(', ')}]::text[]` : "'{}'::text[]");
const col = (v: string | undefined) => (v ? q(v) : 'null');

const SOLO = process.env.SOLO_DESAYUNOS ? ALL_RECIPES.filter((r) => r.meal === "desayuno") : ALL_RECIPES;
const rows = SOLO.map((r, n) =>
  `  (${q(r.id)}, ${q(r.title)}, ${q(r.emoji)}, ${col(r.meal)}, ${col(r.difficulty)}, ${col(r.cost)}, ${col(r.prep)}, ${r.minutes}, ${r.servings}, ${arr(r.utensils)}, ${r.utensilsAny ? 'true' : 'false'}, ${q(JSON.stringify(r.ingredients))}::jsonb, ${arr(r.steps)}, ${q(r.tip)}, ${col(r.image)}, ${r.example ? 'true' : 'false'}, ${n})`,
);

console.log(`-- Generado por app/scripts/recetas-sql.ts: no editar a mano.
insert into public.recetas
  (id, titulo, emoji, momento, dificultad, coste, preparacion, minutos, raciones, utensilios, utensilios_cualquiera, ingredientes, pasos, consejo, imagen, ejemplo, orden)
values
${rows.join(',\n')}
on conflict (id) do update set
  titulo = excluded.titulo, emoji = excluded.emoji, momento = excluded.momento, dificultad = excluded.dificultad,
  coste = excluded.coste, preparacion = excluded.preparacion, minutos = excluded.minutos, raciones = excluded.raciones,
  utensilios = excluded.utensilios, utensilios_cualquiera = excluded.utensilios_cualquiera,
  ingredientes = excluded.ingredientes, pasos = excluded.pasos, consejo = excluded.consejo, imagen = excluded.imagen,
  ejemplo = excluded.ejemplo, orden = excluded.orden;`);
