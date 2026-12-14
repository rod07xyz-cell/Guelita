# Güelita · la app

Web instalable (PWA) hecha con React 19, Vite y Motion. Dirección visual **B · Nevera de piso**: azulejo menta, nevera blanca con trazo de tinta, tomate, maíz y boli azul; letras Bagel Fat One, Figtree y Caveat Brush.

![Recorrido](../docs/capturas-react/recorrido.gif)

## Nevera y despensa casi fotográficas

| Nevera | Despensa |
| --- | --- |
| ![Nevera](../docs/capturas-react/12-nevera-realista.jpg) | ![Despensa](../docs/capturas-react/13-despensa-realista.jpg) |

- La nevera y la despensa por dentro son fotos casi reales (`public/nevera/interior.webp`, `public/despensa/interior.webp`). Las baldas de la app caen justo sobre las de la foto.
- Cada alimento usa la foto genérica de su tipo (12 tipos: lácteos, huevos, carne, pescado, verdura, fruta, bebidas, latas, pasta y arroz, congelados, especias y salsas, pan y dulce) en `public/comida/<tipo>.webp`, con su nombre en una etiqueta de cinta. Lo que la app no conoce va al tipo más parecido (`src/lib/category.ts`).
- Botones, letras, avisos de caducidad y notas de la güela siguen siendo de la dirección B.
- Debajo de la nevera eliges **Ordenada** (cada cosa en su balda) o **A mi manera** (arrastras cada cosa a la balda que quieras y la app lo recuerda).
- Las fotos se generaron con IA (GPT Image en Higgsfield), sin marcas ni texto.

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

- `src/components/`: nevera, despensa, pegatina de alimento, hoja que sube.
- `src/screens/`: bolsa, mesa, receta, alimento, repaso y bienvenida.
- `src/lib/`: lector de la compra, recomendador, sitio de cada alimento (`placement.ts`), frases de la güela.
- `src/data/`: catálogo de ingredientes y recetas.
