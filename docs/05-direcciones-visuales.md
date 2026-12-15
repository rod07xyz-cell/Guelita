# Güelita · Dos direcciones visuales para la app (histórico)

> **Sustituido el 15 dic:** ninguna de las dos direcciones es la identidad final. Manda la identidad del [documento de diseño](04-diseno-app.md): oliva #5B682E, crema #F5ECDD, terracota #C0653E y Nunito, con aspecto serio y realista. Este documento queda como registro de lo explorado.

14 dic 2026 · Lienzo interactivo (abre las neveras): https://claude.ai/artifact/WPyNvyxYYqfZyRzL7WQ2Pw

Paso 1 de las [instrucciones de diseño](../docs/04-diseno-app.md): moodboard, dos direcciones y prototipo de la puerta de la nevera. Carlos elige antes de rehacer la app.

## Moodboard

- **Lo que se toca:** esmalte de nevera antigua, madera de castaño, azulejo, papel de estraza, etiquetas a boli, imanes que sujetan la receta, tarro de pimentón, botella verde de sidra.
- **Lo que se siente:** llegar a casa y que haya cena; la luz de la nevera al abrirla; colocar la compra y que cada cosa tenga su sitio; una abuela que riñe con cariño.

## A · Cocina de pueblo

Nevera de esmalte de los 60, madera y azulejo. Cálida, con memoria. Puerta lenta y pesada; la luz se enciende y la comida aparece balda a balda.

| Verde sidra | Esmalte | Pimentón | Castaño | Azulejo | Carbón |
| --- | --- | --- | --- | --- | --- |
| #1E4A35 | #F3E3B3 | #B23A1E | #7A4B2A | #2F5D8C | #1F1A17 |

Letras (pareja 1): Caprasimo (titulares), Atkinson Hyperlegible (lectura), Kalam (etiquetas a mano).

![Nevera A](diseno/nevera-a-cocina-de-pueblo.gif)

## B · Nevera de piso

La nevera blanca del piso de estudiantes, con imanes, pegatinas y notas de la abuela a rotulador. Gráfica, tinta gruesa, colores de mercado. Puerta con rebote; la comida salta a su sitio.

| Azulejo menta | Nevera | Tomate | Maíz | Boli azul | Tinta |
| --- | --- | --- | --- | --- | --- |
| #9ED8C3 | #FFFDF7 | #E8432A | #F5C230 | #1F3BB3 | #161412 |

Letras (pareja 2): Bagel Fat One (titulares), Figtree (lectura), Caveat Brush (notas a rotulador).

![Nevera B](diseno/nevera-b-nevera-de-piso.gif)

## Técnica propuesta para la app definitiva

Las animaciones que pide el diseño (puerta en 3D con dos caras, productos que vuelan a su balda, arrastrar a mano) son nativas en la web y van cojas en Expo para web. Propuesta: pasar la app a **React + Vite + Motion** como web instalable (PWA), y más adelante empaquetarla para Android/iOS con Capacitor. Pendiente de la decisión de Carlos.
