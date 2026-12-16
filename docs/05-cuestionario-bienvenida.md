# Cuestionario de bienvenida de Güelita: preguntas y textos (v1, para OK de Carlos)

Tono neutro y cercano, sin personaje que hable: la güelita solo aparece como ilustración en las pantallas de refuerzo. Una pregunta por pantalla. Es **obligatorio** (no se puede saltar), salvo el bloque de calorías, que se puede saltar. Dieta y alergias NO van en el cuestionario: están en Ajustes de la app (decisión de Carlos, son datos sensibles).

Leyenda: **ÚNICA** auto-avance · **ÚNICA+FB** con tarjeta de feedback y botón Continuar · **MULTI** botón Continuar · **LIKERT** escala 1-5 · **REFUERZO** pantalla con ilustración · **TARJETA** Me apetece / No.

Barra de progreso con 4 hitos: **TU CASA · TU DÍA A DÍA · TUS GUSTOS · TU PLAN**.

---

## Fase 1: TU CASA

**1. REFUERZO** (ilustración A2, saluda)
- Título: "Vamos a conocerte"
- Texto: "Te hacemos unas preguntas para recomendarte recetas que de verdad te encajen. Son unos 3 minutos y puedes cambiarlo todo después."
- Botón: Empezar

**2. ÚNICA con fotos** · guarda `casa`
- Título: "¿Dónde cocinas normalmente?"
- Subtítulo: "Así sabemos qué cocina tienes a mano."
- Opciones (fotos B1-B3): Residencia · Piso compartido · Casa familiar · Otro

**3. ÚNICA** · guarda `personas`
- Título: "¿Para cuántas personas cocinas?"
- Subtítulo: "Ajustamos las raciones."
- Opciones: Solo/a · Para 2 · Para 3-4 · Para 5 o más

**4. MULTI** · guarda `utensilios`
- Título: "¿Qué tienes en tu cocina?"
- Subtítulo: "Solo te propondremos recetas que puedas hacer con lo que tienes."
- Opciones: Fuegos o placa · Horno · Microondas · Sartén · Olla · Freidora de aire · Batidora · Nada de esto (solo microondas)

**5. REFUERZO dinámico** (ilustración A5, mira la nevera)
- Título: "Buen punto de partida"
- Texto con plantilla: "Con {utensilios, lista} en {casa} hay muchas recetas posibles. Vamos a ver tu día a día."

---

## Fase 2: TU DÍA A DÍA

**6. ÚNICA+FB** · guarda `frena`
- Título: "¿Qué es lo que más te cuesta de cocinar?"
- Opciones y feedback:
  - No sé qué cocinar → "Es lo más común. Por eso Güelita parte de lo que ya tienes en la nevera."
  - No tengo tiempo → "Entendido. Te propondremos recetas rápidas."
  - Se me estropea la comida → "Te avisaremos de lo que hay que gastar primero."
  - Me da pereza recoger → "Priorizaremos recetas con pocos cacharros."
  - No sé cocinar bien → "Empezamos por recetas sencillas con pasos claros."
  - Gasto demasiado → "Buscaremos recetas baratas y que aprovechen lo que ya tienes."

**7. ÚNICA** · guarda `tiempo`
- Título: "¿Cuánto tiempo quieres dedicar a cocinar un día normal?"
- Opciones: Hasta 15 min · Hasta 30 min · Hasta 45 min · Me da igual si merece la pena

**8. ÚNICA** · guarda `frecuencia`
- Título: "¿Cuántos días a la semana cocinas?"
- Opciones: Casi nunca · 1-2 días · 3-5 días · Todos los días

**9. LIKERT** · guarda `tiraComida`
- Afirmación: "A menudo tiro comida que se me ha estropeado."
- Escala: No me pasa (1) ↔ Me pasa mucho (5)
- Feedback: 1-2 "Bien, vas organizado/a. Te ayudaremos a aprovecharlo todo." · 3 "A casi todo el mundo le pasa de vez en cuando." · 4-5 "No eres el único caso. Te ordenaremos la nevera por lo que caduca antes."

**10. ÚNICA+FB** · guarda `nivel`
- Título: "¿Cómo te defiendes en la cocina?"
- Opciones y feedback:
  - Estoy empezando → "Perfecto. Empezamos con recetas fáciles y vamos subiendo."
  - Me defiendo → "Bien. Mezclaremos recetas fáciles con alguna de más nivel."
  - Cocino bien → "Genial. Te daremos recetas con más técnica cuando quieras."

**11. REFUERZO dinámico** (ilustración A6, reloj)
- Título: "Ya tenemos tu ritmo"
- Texto con plantilla: "Buscaremos recetas {de hasta N minutos} para {frena, resumen}. Ahora, tus gustos."

---

## Fase 3: TUS GUSTOS

**12. ÚNICA** · guarda `presupuesto`
- Título: "¿Cuánto gastas a la semana en comida?"
- Subtítulo: "Sin juicios, es solo para ajustar el coste de las recetas."
- Opciones: Menos de 20 € · 20-35 € · 35-50 € · Más de 50 €

**13. MULTI** · guarda `comidas`
- Título: "¿Qué comidas quieres resolver con Güelita?"
- Opciones: Desayunos · Comidas · Cenas · Snacks

**14-19. TARJETA ×6** · guarda `gustos[]` (6 platos)
- Título fijo: "¿Te apetece este plato?"
- Botones: ✗ No · ✓ Me apetece
- Platos: 6 de las 8 fotos plato-01 a 08, elegidas para cubrir pollo, pasta, verdura, legumbre, huevo y arroz. Cada foto con una línea de descripción ("Pollo con arroz a la plancha").
- Se guarda por receta, para recomendar parecidas.

**20. MULTI** · guarda `objetivos`
- Título: "¿Qué quieres conseguir?"
- Subtítulo: "Elige todo lo que te interese."
- Opciones: Comer más sano · Gastar menos · Cocinar más rápido · Aprender a cocinar · No tirar comida · Controlar mis calorías

**21. ÚNICA** · guarda `metaSemanal`
- Título: "¿Cuántos días a la semana quieres cocinar en casa?"
- Opciones: 2 días · 4 días · 6 días
- Texto bajo la pregunta: "Es solo un objetivo orientativo, puedes cambiarlo."

### Bloque deporte y calorías (dentro de TUS GUSTOS; añadido a petición de Carlos)

Sirve para la calculadora de calorías y el seguimiento diario/semanal de ingesta que vamos a implementar. Todo lo corporal es **opcional**: pregunta 24 decide si se hace.

**22. ÚNICA** · guarda `deporte.frecuencia`
- Título: "¿Haces deporte con regularidad?"
- Opciones: Casi nada · 1-2 días por semana · 3-4 días por semana · 5 días o más
- Feedback: Casi nada → "Sin problema. Contaremos con un día a día tranquilo." · 1-2 → "Un buen punto de partida." · 3-4 → "Tendremos en cuenta lo que gastas entrenando." · 5+ → "Tendrás que comer lo suficiente para rendir. Lo ajustaremos."

**23. MULTI** (solo si en la 22 no eligió "Casi nada") · guarda `deporte.tipos`
- Título: "¿Qué sueles practicar?"
- Opciones: Gimnasio o fuerza · Correr o cardio · Deportes de equipo · Caminar o bici · Otro

**24. ÚNICA** · guarda `calorias.quiere`
- Título: "¿Quieres que calculemos tus calorías diarias?"
- Subtítulo: "Es una estimación orientativa para planificar mejor tus comidas. Puedes saltarte esto y activarlo después en Ajustes."
- Opciones: Sí, calcúlalas · Ahora no
- Si "Ahora no": se salta de la 25 a la 29.

**25. ÚNICA** · guarda `calorias.meta`
- Título: "¿Qué objetivo tienes con tu peso?"
- Opciones: Mantener · Bajar algo de grasa · Ganar músculo o peso · Solo comer mejor

**26. NÚMEROS** · guarda `calorias.edad`
- Título: "¿Qué edad tienes?"
- Subtítulo: "La necesitamos para la fórmula."
- Campo numérico. Si es menor de 18: no se calcula y se explica que la estimación no es adecuada y que lo consulte con un profesional.

**27. ÚNICA** · guarda `calorias.sexo`
- Título: "¿Qué opción se acerca más a tu metabolismo?"
- Subtítulo: "La fórmula usa dos referencias distintas. Si prefieres no decirlo, usamos un valor intermedio."
- Opciones: Hombre · Mujer · Prefiero no decirlo

**28. NÚMEROS** · guarda `calorias.altura` y `calorias.peso`
- Título: "Tu altura y tu peso"
- Subtítulo: "Solo se usan para el cálculo y se guardan en tu cuenta. Puedes borrarlos cuando quieras."
- Dos campos (cm y kg)

**29. RESULTADO PARCIAL** (ilustración A7)
- Título: "Tus calorías orientativas"
- Contenido: calorías diarias estimadas (Mifflin-St Jeor × nivel de actividad sacado de la 22) y reparto orientativo entre desayuno, comida, cena y snack. Aviso: "Es una estimación general, no un consejo médico ni una dieta."
- Reglas de seguridad: no se propone ningún déficit superior al 20 % ni un total por debajo de un mínimo razonable (unas 1 500 kcal en hombre y 1 200 en mujer); si el cálculo sale por debajo, se muestra el mínimo con un aviso.

---

## Fase 4: TU PLAN

**30. CARGA** (2-3 segundos, sin cifras falsas, sin ventanas extra)
- Título: "Preparando tu plan"
- Checklist animada: Tu cocina → Tus gustos → Tus recetas

**31. RESULTADO** (ilustración A8, celebra, y A7 si cabe)
- Título: "Tu plan está listo"
- Contenido: resumen del perfil en 4 líneas (cocina, tiempo, dieta, objetivo) y **3 recetas reales** para empezar, calculadas con el perfil y lo que haya en la nevera (si está vacía, con lo básico).
- Botón: "Ver mis recetas"

---

## Cómo se usa cada respuesta

| Respuesta | Qué cambia en la app |
|---|---|
| casa, personas | Raciones y cantidades |
| utensilios | Filtro de recetas (`utensilsAny`) |
| tiempo, nivel | Filtro por `prep` y `difficulty` |
| frena, objetivos | Orden de recomendaciones y qué consejos se destacan |
| tiraComida | Aviso de lo que caduca antes en la nevera |
| dieta, alergias (desde Ajustes) | Filtro duro: nunca salen recetas incompatibles |
| presupuesto | Filtro por `cost` |
| comidas | Qué pestañas (cena/desayuno/snack) se muestran primero |
| gustos[] | Se prioriza lo parecido a lo que apetece |
| metaSemanal | Recordatorio y racha semanal (futuro) |
| deporte, calorias.* | Calculadora de calorías diarias y seguimiento diario/semanal de ingesta; la recomendación puede priorizar recetas altas en proteína si entrena fuerza |

Todo se guarda en un objeto `perfil` dentro de la tabla `estados` de Supabase y también en local. Se puede editar después desde Ajustes.

## Cosas que dejo fuera a propósito
- Paywall, reseñas, "X personas han aprendido hoy" y cifras inventadas.
- Preguntas de personalidad (introvertido, "grande o detallista"): no cambian nada en la recomendación.
- Registro por email en este primer paso. Lo dejamos para más adelante, para recuperar la nevera en otro dispositivo.

## Decisiones de Carlos (16 dic)
- Obligatorio, tono neutro, 4 hitos.
- Dieta y alergias fuera del cuestionario: van en Ajustes (datos sensibles).
- Bloque de deporte y calorías dentro, saltable con "Ahora no".
- Peso, altura y edad solo en su cuenta de Supabase, con borrado desde Ajustes.
