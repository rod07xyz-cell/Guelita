# Güelita · app

App de Güelita hecha con [Expo](https://expo.dev) (React Native + TypeScript). Un solo código para web, Android e iOS. La primera versión se publica como **web instalable** (PWA).

## Probarla en tu ordenador (Windows)

1. Instala [Node.js LTS](https://nodejs.org) si no lo tienes.
2. En una terminal, dentro de esta carpeta `app`:

   ```bash
   npm install
   npm run web
   ```

3. Se abre en el navegador. Para verla como en el móvil: F12 → icono de móvil.

## Probarla en tu móvil

Con el ordenador y el móvil en la misma wifi:

```bash
npm start
```

Escanea el código QR con la app **Expo Go** (Android) o con la cámara (iPhone).

## Qué hay hecho (MVP)

| Pantalla | Qué hace |
| --- | --- |
| Bienvenida | Nombre, dieta, alergias, utensilios y básicos que tienes. |
| Hoy | La abuela propone 1 plato + 2 alternativas con lo que tienes; prioriza lo que caduca. Filtros: ≤ 15 min, sin ir al súper, sartén, micro. Contadores: platos esta semana, cosas salvadas de la basura y racha de semanas. |
| Mi nevera | Nevera, congelador y despensa; "hay / queda poco"; avisos de caducidad. |
| Compra | Escribes o dictas ("leche, media docena de huevos y pollo") y la app lo entiende; rejilla de básicos en un toque. |
| Receta | Ingredientes (✓ los que tienes), pasos, consejo de la abuela y "¡Lo he cocinado!", que descuenta de la nevera. |
| Repaso | Una vez por semana: "¿sigue habiendo…?" con sí / queda poco / ya no. |
| Tú | Cambiar dieta, alergias y utensilios; borrar datos. |

Los datos se guardan **solo en el dispositivo** (de momento no hay cuentas).

## Recetas

Las recetas están en [`src/data/recipes.ts`](src/data/recipes.ts). Las actuales son **de ejemplo** (`example: true`) y se sustituirán por las recetas de Carlos. Cada receta usa ingredientes del catálogo [`src/data/ingredients.ts`](src/data/ingredients.ts); si una receta necesita uno nuevo, se añade allí.

## Para desarrollar

```bash
npm run typecheck   # tipos
npm run lint        # estilo
npm test            # lógica: entender la compra, proponer recetas, descontar al cocinar
npm run build:web   # genera la web en dist/
```

Estructura:

- `src/app/`: pantallas (Expo Router).
- `src/data/`: catálogo de ingredientes, recetas y tipos.
- `src/lib/`: lógica pura (entender la compra, recomendar, fechas, estadísticas, frases de la abuela).
- `src/store/`: estado de la app y guardado en el dispositivo.
- `public/`: manifest y service worker para instalarla como app.

## Siguiente

- Cambiar las recetas de ejemplo por las de Carlos.
- Publicar la web en una URL (Netlify, Vercel o Cloudflare Pages, gratis).
- Cuentas y sincronización (Supabase) y la IA (Claude Haiku) para entender mejor la compra y adaptar recetas.
