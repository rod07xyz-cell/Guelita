# Güelita · Diseño de la app (v1)

14 dic 2026 · Versión viva: https://claude.ai/artifact/JDCkHPxavXA36wGq4v7i8P (esta es una copia; si se edita allí, hay que volver a exportarla).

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

Expo (React Native + TypeScript) publicado primero como web instalable; después Google Play y App Store. Más adelante: Supabase (cuentas y sincronización) y Claude Haiku (entender la compra y adaptar recetas). Código en [`app/`](../app).
