# Güelita · la app

Web instalable (PWA) hecha con React 19, Vite y Motion. Dirección visual **B · Nevera de piso**: azulejo menta, nevera blanca con trazo de tinta, tomate, maíz y boli azul; letras Bagel Fat One, Figtree y Caveat Brush.

![Recorrido](../docs/capturas-react/recorrido.gif)

## Nevera llena y viaje a cada balda

![Viaje a las baldas](../docs/capturas-react/viaje-baldas.gif)

| Nevera llena | Dentro de una balda | Despensa |
| --- | --- | --- |
| ![Nevera](../docs/capturas-react/20-nevera-llena.png) | ![Balda](../docs/capturas-react/21-balda-de-cerca.png) | ![Despensa](../docs/capturas-react/22-despensa-llena.png) |

- **La comida está colocada dentro**, no pegada encima: cada alimento es una foto recortada de pie sobre su balda, con sombra de contacto. Si hay varias cosas, unas van al fondo (más pequeñas y en sombra) y otras delante, algo montadas. Las verduras quedan detrás del plástico del cajón y los congelados detrás del cristal escarchado.
- **Según lo que haya y cuánto**: si hay de sobra se ve otra unidad detrás (dos cartones, dos bandejas); si queda poco, una sola y más pequeña; si se acaba, desaparece.
- **Viaje a la balda**: toca una balda (o la lupa amarilla de su borde) y la cámara se mete dentro hasta tenerla delante, con la comida grande y su nombre en cinta. Desliza arriba o abajo (o usa las flechas del teclado) para bajar o subir de balda; el mapa pequeño de la nevera dice dónde estás y deja saltar a otra. "volver" (o Esc) te saca hacia la balda en la que estés.
- Fotos: una por alimento en `public/comida/i/<id>.webp` (vistas de frente y un poco desde arriba, como al abrir la nevera); lo que aún no tiene foto usa la de su tipo (`public/comida/<tipo>.webp`). Fotos de cerca de cada balda en `public/nevera/cerca-*.webp` y `public/despensa/cerca-*.webp`. Generadas con IA (GPT Image en Higgsfield), sin marcas ni texto. Para añadir más: `python3 scripts/cortar-sprites.py hoja.jpg alfa.png id1,…,id9`.
- Dónde está cada balda en la foto (para que la comida se apoye y no flote): `src/data/geometry.ts`.
- Con "reducir movimiento" el viaje es un simple fundido.

## Qué hace ya

- **La cocina**: una nevera cuya puerta se abre en 3D (con muelle) y una despensa con dos puertas. Cada alimento está en su sitio: congelador, baldas, cajón de verduras, puerta, y las tres baldas de la despensa.
- **Vaciar la bolsa**: dices o escribes lo que compraste, va cayendo en una bolsa de papel y al vaciarla cada cosa vuela a su balda.
- **¿Qué ceno hoy?**: la güela pone un plato grande en la mesa y dos más pequeños al lado, priorizando lo que caduca.
- **Receta** con lo que tienes y lo que falta, y "¡Lo he cocinado!", que descuenta de la nevera.
- **Imanes de la puerta**: platos esta semana, cosas salvadas y semanas seguidas.
- **Repaso semanal**: la güela pregunta cosa por cosa si aún la tienes.
- Toca un alimento para marcar "queda poco" o "se acabó".

Todo se guarda en el propio navegador (aún no hay cuentas ni IA). Las 14 recetas son de ejemplo hasta que Carlos dicte las suyas. Si el sistema tiene activado "reducir movimiento", las animaciones se quitan.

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
