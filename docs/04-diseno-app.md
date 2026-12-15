# Güelita · Diseño de la app (v2)

14 dic 2026, actualizado el 15 dic con la nueva identidad · Versión viva: https://claude.ai/artifact/JDCkHPxavXA36wGq4v7i8P (esta es una copia; si se edita allí, hay que volver a exportarla).

## Resumen

Güelita pasa a ser solo una app: una "abuela" que te dice qué cocinar hoy con lo que tienes, para estudiantes en residencias con cocina propia. El gadget no se lanza. El reto número uno es que el inventario se mantenga al día con casi cero esfuerzo (H3), sin fotos de la nevera.

## Principios

1. Una respuesta, no un catálogo: 1 plato y 2 alternativas.
2. Registrar una compra cuesta menos de 30 segundos.
3. El inventario se corrige solo al pulsar "lo he cocinado".
4. Mejor aproximado que vacío: "hay / queda poco", sin gramos.
5. Recetas de estudiante: 1 sartén o micro, ≤ 25 min, súper español, ración para 1.
6. Voz de abuela, con humor asturiano, sin que estorbe.
7. (Carlos) Además de útil, tiene que ser atractiva y entretenida para gente joven.

## Identidad visual (15 dic, sustituye a las direcciones A y B)

Carlos quiere un aspecto serio, ordenado y realista, con los colores de la marca y lo más parecido posible a una nevera de verdad. Nada de cuadros, imanes, pestañas ni look infantil.

| Color | Código | Uso |
| --- | --- | --- |
| Oliva | #5B682E | Color de marca, botones principales, cabeceras |
| Oliva oscuro | #3C441E | Texto sobre claro, estados pulsados |
| Crema | #F5ECDD | Fondos |
| Terracota | #C0653E | Acento: avisos, "queda poco", llamadas puntuales |

- **Tipografía:** Nunito (sustituye a Bagel Fat One y Figtree de la dirección B).
- **Logo:** el real (blanco sobre oliva), en `public/marca`.
- **Nevera, puerta y despensa:** fotos casi reales. La comida se ve colocada dentro y junta, no como fotos sueltas. Método: foto base vacía de cada zona y ediciones de esa misma foto con las baldas llenas (lleno, poco, combinaciones). La app elige por balda la foto que más se parece a lo que hay y recorta su banda; al tocar una balda se hace zoom a esa misma foto con la lista ordenada al lado.
- **Movimiento:** viaje animado a cada balda y puerta que se abre, con Motion; sobrio, sin rebotes cómicos.
- **Entretenido sin ser infantil:** la voz de la güelita (humor asturiano, frases cortas) y la animación hacen de gancho, no el dibujo.
- **Bienvenida de marca:** pantalla inicial con logo y la frase "La comida de la abuela, donde estés".

## Registro del inventario (sin gadget ni fotos)

| Vía | Cuándo |
| --- | --- |
| Dictar o escribir la compra en lenguaje natural | MVP |
| Básicos en un toque | MVP |
| Descuento automático al cocinar | MVP |
| Repaso semanal de 1 minuto | MVP |
| Lista de la compra conectada | v1.1 |
| Escáner de código de barras | Después |
| Ticket del súper | Opción futura (decisión de Carlos) |
| Básculas en la nevera que preguntan qué entra o sale | Idea futura de Carlos (hardware, no ahora) |

## MVP (6 funciones)

1. Mi nevera (nevera, congelador, despensa; hay / queda poco; caducidad estimada).
2. Añadir compra (dictado + rejilla de básicos).
3. ¿Qué ceno hoy? (1 + 2 propuestas, prioriza lo que caduca; filtros de tiempo, utensilio y "sin ir al súper").
4. Receta guiada con "¡Lo he cocinado!" que descuenta del inventario.
5. Repaso semanal.
6. Onboarding y perfil (nombre, dieta, alergias, utensilios).

Descartado por ahora: fotos de la nevera, gadget, guía por voz al cocinar, funciones sociales, pagos.

## Decisiones de Carlos (14 dic 2026)

- Alcance: vale el MVP de 6 funciones, sencillo, y que sea atractivo y entretenido.
- Ticket del súper: opción futura. Prefiere el dictado por voz.
- Programación: la hace Claude; Carlos prueba.
- Distribución: primero web instalable (PWA).
- Recetas: base propia, dictada por Carlos ("que nos pertenezca"); la IA adapta el resto.

## Tecnología

React + Vite + Motion (TypeScript), publicado primero como web instalable (PWA); después se empaqueta con Capacitor para Android e iOS. Se abandonó Expo porque las animaciones de la nevera iban cojas en Expo para web. Más adelante: Supabase (cuentas y sincronización) y Claude Haiku (entender la compra y adaptar recetas). Código en [`app/`](../app).

## Estado (15 dic)

- Hecho y fusionado: PR 3 (app rehecha en React), PR 4 (fix de la nevera cerrada) y PR 5 (viaje a cada balda, escenas de nevera, puerta y despensa, interfaz verde oliva/crema/terracota y bienvenida de marca).
- Escenas de foto disponibles: nevera llena y con poco, puerta llena, despensa llena. Faltan combinaciones (despensa y puerta con poco).
- Pendiente: recetas dictadas por Carlos, URL pública, Supabase y Claude Haiku.
- Reel de demo de la app hecho (23 s) para redes.
