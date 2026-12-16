# Güelita · la app

Web instalable (PWA) hecha con React 19, Vite y Motion. Dirección visual **B · Nevera de piso**: azulejo menta, nevera blanca con trazo de tinta, tomate, maíz y boli azul; letras Bagel Fat One, Figtree y Caveat Brush.

![Recorrido](../docs/capturas-react/recorrido.gif)

## Nevera llena y viaje a cada balda

![Viaje a las baldas](../docs/capturas-react/viaje-baldas.gif)

| Nevera llena | Balda de cerca | Puerta | Despensa |
| --- | --- | --- | --- |
| ![Nevera](../docs/capturas-react/20-nevera-llena.jpg) | ![Balda](../docs/capturas-react/21-balda-de-cerca.jpg) | ![Puerta](../docs/capturas-react/24-puerta-de-cerca.jpg) | ![Despensa](../docs/capturas-react/22-despensa-llena.jpg) |

- **La comida es parte de la foto, no recortes sueltos.** Hay una foto vacía de la nevera, de la puerta por dentro y de la despensa (`public/nevera/dentro.webp`, `puerta-dentro.webp`, `public/despensa/dentro.webp`). Las fotos "llenas" son esa misma foto editada con comida colocada (`escena-*.webp`), así que encajan al píxel.
- **Según lo que haya**: cada balda enseña el trozo de la foto que mejor cuenta lo que tienes en ella: la que comparte más tipos de comida y, si tienes poca cosa, la versión con poca comida (`src/data/shelfScenes.ts`, lista `SCENES`). Si una balda está vacía se ve vacía. Hay tres niveles (poco, medio, lleno) y 16 fotos extra por combinación (nevera, puerta y despensa). Para añadir combinaciones: generar otra edición de la foto vacía y añadir una línea a `SCENES`.
- **Viaje a la balda**: toca una balda y la cámara se mete dentro: arriba la misma foto ampliada y debajo la lista ordenada de lo que hay, con lo que caduca. Desliza arriba o abajo (o flechas del teclado) para cambiar de balda; el mapa pequeño dice dónde estás. "Volver" (o Esc) te saca.
- Estilo con la marca: oliva, crema y terracota, letra Nunito y el logo real; sin cuadros ni imanes.
- Dónde está cada balda dentro de las fotos: `src/data/geometry.ts`. Fotos generadas con IA (GPT Image en Higgsfield), sin marcas ni texto.
- Con "reducir movimiento" el viaje es un simple fundido.

## Fondo con textura de pared

![Fondo de pared](../docs/capturas-react/30-fondo-pared.png)

Nada es liso: el fondo es una pared de cal crema, las cabeceras una pared de cal oliva y la despensa madera pintada de oliva. Son fotos de Higgsfield comprimidas y repetidas en espejo para que no se vean costuras (`public/textura/*.webp`). Para cambiarlas, sustituye el archivo o cambia la ruta en `src/theme.css` (variables `--pared-crema`, `--pared-oliva` y `--madera-oliva`, cada una con su tamaño `-tam`). Ningún otro archivo cambia.

## Desayunos

![Desayunos](../docs/capturas-react/37-desayunos.png)

12 desayunos de estudiante (`src/data/breakfasts.ts`): tostadas, tortitas de avena, bowls, overnight oats, granola, banana bread, porridge con chía y tortilla de espinacas. Cada receta tiene dificultad, coste y si se puede dejar hecha (la noche antes o en tupper). En "¿Qué ceno hoy?" hay un selector **Cena / Desayuno**; los desayunos no salen en la cena. Con `utensilsAny` basta con tener uno de los utensilios (horno **o** micro). La foto de cada plato va en `public/recetas/<id>.webp` y se pone en el campo `image`; hasta entonces sale un hueco con el emoji. Los prompts de las fotos están en `docs/higgsfield-prompts-desayunos.md`. Las recetas también están en la tabla `recetas` de Supabase (solo lectura; `npx vite-node scripts/recetas-sql.ts` genera el SQL).

## Qué hace ya

- **La cocina**: una nevera cuya puerta se abre en 3D (con muelle) y una despensa con dos puertas. Cada alimento está en su sitio: congelador, baldas, cajón de verduras, puerta, y las tres baldas de la despensa.
- **Vaciar la bolsa**: dices o escribes lo que compraste, va cayendo en una bolsa de papel y al vaciarla cada cosa vuela a su balda.
- **¿Qué ceno hoy?**: la güela pone un plato grande en la mesa y dos más pequeños al lado, priorizando lo que caduca.
- **Receta** con lo que tienes y lo que falta, y "¡Lo he cocinado!", que descuenta de la nevera.
- **Tu semana**: platos esta semana, cosas salvadas y semanas seguidas, debajo de la nevera.
- **Repaso semanal**: la güela pregunta cosa por cosa si aún la tienes.
- Toca un alimento para marcar "queda poco" o "se acabó".

Todo se guarda en el propio navegador y, si está configurada la nube (Supabase, ver `../supabase/README.md`), también en la nube; con la nube sale además "Invéntate algo con lo que tengo", una receta de estudiante inventada por IA (Groq gratis) con lo que hay. Las 14 recetas son de ejemplo hasta que Carlos dicte las suyas. Si el sistema tiene activado "reducir movimiento", las animaciones se quitan.

## Probarla en tu ordenador

Necesitas [Node.js](https://nodejs.org) 22 o más nuevo.

```bash
cd app
npm install
npm run dev
```

Abre la dirección que sale (normalmente http://localhost:5173). Para verla como en el móvil: en Chrome, F12 y el icono del móvil. El dictado por voz funciona en Chrome y Edge.

## Comprobaciones

```bash
npm test          # lógica: lector de la compra, recetas, sitios de cada alimento
npm run typecheck
npm run lint
npm run build     # genera la web instalable en dist/
```

## Dónde está cada cosa

- `src/components/`: nevera, despensa, comida colocada (`PlacedFood`), baldas llenas (`StockedShelves`), viaje a la balda (`ShelfJourney`), pegatina de la bolsa, hoja que sube.
- `src/screens/`: bolsa, mesa, receta, alimento, repaso y bienvenida.
- `src/lib/`: lector de la compra, recomendador, sitio de cada alimento (`placement.ts`), frases de la güela.
- `src/data/`: catálogo de ingredientes y recetas.
