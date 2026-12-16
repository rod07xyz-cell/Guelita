# Güelita · nube (Supabase + Groq)

La app funciona sin esto (todo en el navegador). Con esto:

- **La nevera se guarda en la nube.** Cada persona entra sola como usuario anónimo (sin email) y su nevera, perfil y platos se guardan en la tabla `estados`. En el panel de Supabase, la vista `inventario` enseña lo que hay en las neveras, un alimento por fila (sirve para validar qué compran los estudiantes).
- **"Invéntate algo con lo que tengo"** en "¿Qué ceno hoy?": la función `receta-ia` pide a Groq (nivel gratis) una receta de estudiante con lo que hay. La clave de Groq solo vive en Supabase, nunca en la app. A la IA solo le llegan los nombres de los alimentos, la dieta, las alergias y los utensilios; nunca el nombre de la persona.

Ojo: con usuario anónimo, si alguien borra los datos del navegador pierde el acceso a su copia. Para recuperarla en otro móvil hará falta añadir entrar con email (siguiente paso cuando toque).

## Estado (16 dic)

Proyecto de Supabase `guelita` (ref `lmrkgfsjsxroywdhtskb`, región París) ya creado con la tabla `estados`, la vista `inventario` y la función `receta-ia` desplegada con la clave de Groq. Probada: devuelve recetas. Falta activar **Allow anonymous sign-ins** en el panel (Authentication → Sign In / Providers) y poner en `app/.env.local` la URL `https://lmrkgfsjsxroywdhtskb.supabase.co` y la clave publishable (Project Settings → API Keys).

## Ponerlo en marcha desde cero (una vez, ~15 min, gratis)

1. Crear cuenta en [supabase.com](https://supabase.com) y un proyecto nuevo (región Europa, plan Free).
2. **Tabla**: en el proyecto, *SQL Editor* → pegar el contenido de `migrations/20261216000000_estados.sql` → *Run*.
3. **Usuarios anónimos**: *Authentication* → *Sign In / Providers* → activar *Allow anonymous sign-ins*.
4. **Clave de Groq**: crear cuenta en [console.groq.com](https://console.groq.com) → *API Keys* → *Create*. En Supabase: *Edge Functions* → *Secrets* → añadir `GROQ_API_KEY` con esa clave. (Opcional: `GROQ_MODEL` para cambiar de modelo; por defecto `openai/gpt-oss-120b`.)
5. **Función**: *Edge Functions* → *Deploy a new function* → *Via Editor* → nombre `receta-ia` → pegar `functions/receta-ia/index.ts` → *Deploy*. (O con la CLI: `npx supabase functions deploy receta-ia`.)
6. **Conectar la app**: copiar `app/.env.example` como `app/.env.local` y poner la *Project URL* y la *Publishable key* (*Project Settings* → *API*). Es una clave pública: la seguridad la ponen las reglas de la tabla (cada uno solo ve lo suyo).

Al arrancar la app (`npm run dev`) aparece el botón "Invéntate algo con lo que tengo" en "¿Qué ceno hoy?" en cuanto haya algo en la nevera.

## Límites

- Groq gratis tiene límites por minuto y por día para toda la cuenta; si se pasan, la app dice "Ahora no me sale" y sigue con las recetas propias.
- Supabase Free pausa el proyecto tras una semana sin uso; se reactiva desde el panel.
