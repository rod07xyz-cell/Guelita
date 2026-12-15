# Fase 2: Competencia y mercado (app IA nevera)

Dec 1, 2026 · actualizado el 15 dic 2026 (pivote a solo app) · Preparado para Carlos

> **Actualización 15 dic:** Carlos ha decidido lanzar solo la app; el gadget (botón "chef asistente") no se lanza por ahora. Donde este documento habla del botón, léelo como una opción descartada. La propuesta de valor, el mapa y el precio se han reescrito abajo para una app sola.

**Leyenda:** \[D\] = dato con fuente · \[S\] = supuesto mío o estimación sin fuente sólida · \[V\] = afirmación de un vendedor/competidor, no verificada.

## 0. Lo importante en 6 puntos

1. **La idea no es nueva y lo básico es gratis.** SuperCook (gratis, 4,8★ con 22.000 valoraciones) y cualquier chat de IA gratuito ya responden a "¿qué cocino con esto?". Tu diferencia no puede ser "recetas según tu nevera", sino **saber qué tienes antes de llegar a casa** (inventario siempre al día, sin fotos) y **una experiencia cuidada y de marca** frente a apps genéricas y chats.
2. **Monetizar en B2C es difícil.** Mealime (planificador muy conocido) cerró el 21/10/2026 \[V\] y la Fridgely original ha desaparecido de las tiendas \[V\]. Es una señal de alerta, no una casualidad.
3. **Ya hay startups españolas en recetas con IA:** Sabea (por invitación), KulinarIA (publicada) y RecetIA (lista de espera). Ninguna se centra en estudiantes de residencia ni en una nevera visual que se consulta desde fuera de casa: ese es tu hueco, pero es estrecho y fácil de copiar.
4. **Riesgo principal: mantener el inventario al día.** Para saber qué hay antes de llegar, cada entrada y salida tiene que quedar registrada. Las apps de inventario manual (NoWaste, KitchenPal, Pantry Check) chocan con que la gente deja de apuntar. Sin gadget, el registro es todavía más crítico: dictado de la compra en lenguaje natural, básicos en un toque y descuento automático al pulsar "lo he cocinado". Es lo que hay que validar primero.
5. **Riesgo de público: residencias con pensión completa.** Mantienes estudiantes que viven fuera de casa, en piso y en residencias con cocina. En España solo el 4,1 % vive en residencia y el 21,7 % en piso compartido \[D\]; y quien tiene pensión completa no cocina. Conviene confirmar qué tienen tus contactos.
6. **Decisión de producto (15 dic): solo app.** El botón se descarta: competía con altavoces que ya existen (Alexa, Google) y el hardware se comía el presupuesto de 200 €. Contrapartida: sin objeto físico, el diferencial depende de la ejecución de la app y de la marca. Lo de que los estudiantes casi no usan el móvil al cocinar se mitiga con recetas cortas (≤ 25 min, una sartén) y vídeo solo si hace falta.
7. **Los números del mercado son pequeños en Asturias.** Con supuestos razonables, el primer año serían unos cientos de usuarios activos y menos de 1.000 € de ingresos solo con suscripciones. Sirve para validar, no para vivir de ello.

## 1. Competidores directos

| App | Qué hace | Precio | Puntos débiles (reseñas/fuentes) | ¿En España? |
| --- | --- | --- | --- | --- |
| SuperCook | Recetas a partir de los ingredientes que marcas (11 M recetas de 18.000 webs) | Gratis \[D\] | Recetas repetidas o poco realistas, enlaza a webs llenas de anuncios, pierde la sesión y la despensa; sin caducidades ni guía propia \[D: reseñas App Store/JustUseApp\] | Sí, en 20 idiomas incl. español \[D\] |
| Samsung Food (ex-Whisk) | Recetas, planificador, lista compartida, modo cocina guiado con IA | Gratis; Food+ 6,99 $/mes o 59,99 $/año \[D\] | Las instrucciones abren la web original; premium caro según la prensa \[D\] | Sí (app global) \[S: no verificado en español\] |
| ChefGPT / ChatGPT / Gemini | Chat que genera recetas con lo que le dices | ChefGPT \~2,99/mes \[V\]; chats generalistas gratis | No recuerda tu despensa, sin lista ni caducidades, cada vez empiezas de cero \[V\] | Sí |
| NoWaste | Inventario nevera/despensa con código de barras, caducidades | Gratis (1 ubicación); Pro 9,99/año o 44,99 de por vida \[V: su web; otras fuentes dicen 6,99\] | Avisos de caducidad solo Pro; meter datos sigue siendo manual | Sí (app europea, danesa) \[S\] |
| KitchenPal | Despensa por códigos de barras, lista, planificador | Premium 3,99/mes, 14,99/año \[V\] | Lo útil (escaneos ilimitados, planificador) es de pago \[V\] | Sí \[S\] |
| PantryAI | Foto de la nevera → inventario automático, recetas | Gratis con 10 escaneos/mes y anuncios; pago sin precio público \[V\] | Sin lista de la compra, sin avisos de caducidad (lo admiten ellos) \[V\] | Sí \[S\] |
| MyPantry | Recetas IA, escanea el ticket para crear inventario | Pro 5,99 $ \[D\] | Poco mantenida, pocas dietas \[D: reseñas 2024-25\] | Sí \[S\] |
| Mealime | Planificador de menús + lista | Cerrada el 21/10/2026 \[V\] | — | — |
| Fridgely (original) | Inventario con código de barras | Retirada de las tiendas \[V\] | — | — |
| **KulinarIA** (España) | Recetas IA por despensa, código de barras con Nutri-Score, menús, calorías | Gratis con créditos y anuncios; Pro 4,99 $/mes, 44,99 $/año \[D\] | Sin valoraciones aún, rastreo publicitario, muchos arreglos de estabilidad \[D\] | Sí, supermercados españoles \[D\] |
| **Sabea** (España) | Chef IA por texto/foto/voz, despensa con caducidades, lista que descuenta lo que tienes, guía paso a paso | Gratis, solo por invitación \[D\] | Aún sin uso verificable; escáner de tickets y planes "pronto" \[D\] | Sí, hecha en España \[D\] |
| **RecetIA** (Jerez) | Generador IA + planificador + lista | Sin precio, no publicada \[D\] | Solo lista de espera \[D\] | Sí \[D\] |
| Neveras inteligentes (Samsung Bespoke AI con AI Vision Inside) | Cámara interior que reconoce alimentos y sugiere recetas | Gama alta, miles de € \[S\] | Inalcanzable para un estudiante; no es su nevera (piso alquilado) | Sí \[D\] |

## 2. Competidores indirectos

| Alternativa | Por qué compite | Precio | Debilidad para tu público |
| --- | --- | --- | --- |
| TikTok / Instagram / YouTube | Es donde ya buscan recetas; vídeo corto | Gratis | No parte de lo que tienes; no planifica ni hace lista |
| Glovo / Just Eat | Resuelven "no sé qué cocinar" sin cocinar | Caro por comida \[S\] | Rompe el presupuesto de estudiante |
| HelloFresh (kits) | Te dan receta + ingredientes | Subió precios el 06/10/2025, envío 5,99 € \[D\]; \~4,5 €/ración \[V\] | Caro; un competidor afirma que cierra en España \[V, sin confirmar\] |
| Too Good To Go | Comida barata, ahorro, antidesperdicio | Packs a \~1/3 del precio original \[D\] | No ayuda a cocinar ni a organizarse |
| Comedor de la residencia (pensión completa) | Elimina el problema | Incluido en la cuota | Si tu público vive ahí, no te necesita |
| "Lo de siempre" (pasta, arroz, huevos) | El hábito es el mayor competidor | Mínimo | Es justo el dolor que quieres atacar |

## 3. ICP y buyer personas

**ICP:** estudiante universitario de 18 a 25 años, desplazado, que vive en **piso compartido o en residencia con cocina** en Asturias, cocina él mismo varios días por semana, gasta 200-300 €/mes en comida cocinando en casa \[D: dato atribuido a la UAM, vía Vozpópuli\] y no sabe qué cocinar o repite siempre lo mismo.

El público es amplio a propósito ("todos tienen que comer"), y así lo mantenemos. Para validar con 200 € y 2-3 h al día, empieza por las personas a las que llegas en persona (tus contactos y sus residencias) y mide con ellas. Excluye solo a quien tiene pensión completa, porque no cocina.

**Persona 1 · "Lucía", 20 años \[S\]** Enfermería en Oviedo, de León, comparte piso con 3. Compra una vez a la semana en Alimerka o Mercadona. Acaba comiendo pasta casi todos los días y tira verdura que se le pasa. Ve recetas en TikTok pero nunca tiene todos los ingredientes. Quiere: ideas rápidas con lo que hay y gastar menos. Pagaría poco o nada: la app tiene que ser gratis para ella.

**Persona 2 · "Dani", 22 años \[S\]** Ingeniería en Gijón, en piso o residencia con cocina. Mínimo esfuerzo: cocina en lote el domingo. Usa el móvil solo para el vídeo de la receta. Quiere: un plan semanal barato y la lista de la compra hecha. Valora el ahorro en euros, no las calorías.

*Las personas son hipótesis. Las validamos en las entrevistas (Fase 3).*

## 4. Tamaño de mercado (bottom-up)

**Datos de partida**

| Dato | Valor | Fuente |
| --- | --- | --- |
| Universitarios presenciales en España | 1.414.336 | \[D\] Vozpópuli, sep. 2026 (año del dato no indicado) |
| De ellos, desplazados de otra ciudad | 677.390 (47,9 %) | \[D\] Vozpópuli |
| Viven con sus padres | 51,2 % | \[D\] Fundación CYD / EUROSTUDENT 8 (2021-2024) |
| Comparten piso / solos / residencia / pareja | 21,7 % / 5,4 % / 4,1 % / 17,6 % | \[D\] idem |
| Estudiantes Universidad de Oviedo | 21.274 (curso 2026-27) | \[D\] Crónica Asturias (texto de Europa Press) |
| Gasto Gen Z en suscripciones | 25-35 €/mes en 3-4 suscripciones | \[D\] estudio Sharingful vía MuyCanal, jul. 2026 |
| Precio supuesto de la app | 2,99 €/mes ≈ 36 €/año | \[S\] en línea con ChefGPT, KitchenPal, KulinarIA |
| Conversión gratis → pago | 3-5 % | \[S\] referencia habitual en apps freemium |

**Cálculo**

| Nivel | Definición | Personas | Valor anual a 36 €/año |
| --- | --- | --- | --- |
| TAM | Universitarios en España que no viven con padres ni pareja (piso + solo + residencia = 31,2 %) | \~441.000 | \~15,9 M€ (si todos pagaran; teórico) |
| SAM | Los que cocinan ellos mismos: piso compartido + solos (27,1 %) | \~383.000 en España; **\~4.300-5.800 en Asturias** \[S: aplico 20-27 % a 21.274 porque en Asturias más estudiantes viven en casa\] | \~13,8 M€ España / \~0,15-0,2 M€ Asturias |
| SOM año 1 (Asturias) | 5 % del SAM usa la app; 4 % de ellos paga | \~250 activos, \~10 de pago | **\~360 €/año** |
| SOM año 3 (España) | 1 % del SAM activo; 5 % paga | \~3.800 activos, \~190 de pago | **\~6.900 €/año** |

**Lectura crítica:** la suscripción a estudiantes por sí sola no sostiene una empresa. Compites por un hueco en un presupuesto de 25-35 €/mes que ya ocupan Spotify o Netflix. Vías a explorar para que los números cuadren: B2B (residencias con cocina, universidades, programas de bienestar), afiliación con supermercados (comisión por la lista de la compra) o patrocinio de marcas. Con solo app, el B2B (residencias) y la afiliación pasan a ser las vías principales a validar, no un extra.

## 5. Mapa competitivo

Ejes: **horizontal = automatización del inventario** (de "escribes tú los ingredientes" a "se registra solo"); **vertical = guía para cocinar** (de "te doy una receta" a "te llevo de la mano").

|  | Inventario manual (lo escribes tú cada vez) | Semiautomático (código de barras, ticket) | Siempre al día y consultable desde fuera |
| --- | --- | --- | --- |
| **Mucha guía** (receta paso a paso con inventario) | TikTok/YouTube, HelloFresh, Samsung Food | Sabea, KulinarIA | **Hueco: Güelita, app sola con inventario siempre al día y receta guiada, a precio de estudiante** |
| **Guía media** (chat, receta con pasos) | ChatGPT/ChefGPT | MyPantry | Nevera Samsung con AI Vision (cámaras; miles de €) |
| **Poca guía** (solo idea de receta) | SuperCook | NoWaste, KitchenPal, Pantry Check | — |

**Propuesta de valor diferencial (borrador):**

> "La güelita sabe lo que hay en tu nevera aunque no estés: miras la app en el súper o de camino, ya sabes qué vas a cocinar, y al llegar te guía paso a paso con recetas de estudiante. La comida de la abuela, donde estés."

Lo que la diferencia no es la IA (todos la tienen), sino: (1) el inventario siempre registrado y consultable antes de llegar, sin fotos; (2) una nevera visual y una marca con personalidad (la güelita, con humor asturiano); (3) el foco en estudiantes de residencia y su presupuesto; y (4) la distribución cara a cara en Asturias. Crítica: (1) es copiable por Sabea o KulinarIA en una actualización; lo defendible a medio plazo son las recetas propias de Carlos, la marca y el acceso directo a residencias. Lo único que hoy se acerca a "ver qué hay desde fuera" son las neveras Samsung con cámaras, que cuestan miles de euros.

**Riesgos a validar:** que los estudiantes mantengan el registro de lo que entra y sale con dictado y toques; que prefieran Güelita a preguntarle a un chat gratis; y que alguien pague (suscripción baja, residencia o afiliación).

**Precio (decisión pendiente de validar):** la app base es gratis para el estudiante. Hipótesis de pago a probar en la Fase 3 y después: Premium 2,99 €/mes o 24,99 €/año (varias neveras, planificador semanal, recetas ilimitadas con IA), por debajo de KulinarIA Pro (44,99 $/año) y Samsung Food+ (59,99 $/año); y un plan para residencias (licencia por cocina) como vía B2B. Con 3-5 % de conversión, los números del apartado 4 siguen siendo de validación, no de negocio.

## 6. Preguntas para validar en la Fase 3

- Tus contactos en residencias: ¿tienen cocina o pensión completa?
- ¿Cuántas veces cocinan a la semana y qué repiten?
- ¿Han probado SuperCook o preguntar a ChatGPT? ¿Por qué no lo usan? (Esta respuesta es clave para el diferencial de la app sola.)
- ¿Pagarían algo? ¿Cuánto? ¿O preferirían que lo pague otro (residencia, súper)?
- ¿Les ayudaría más ahorrar dinero o ahorrar tiempo pensando?

## Fuentes

- SuperCook en App Store: https://apps.apple.com/us/app/id1477747816 · reseñas: https://justuseapp.com/en/app/1477747816/supercook-recipe-by-ingredient/reviews
- Samsung Food: https://apps.apple.com/us/app/id1133637674 · https://www.androidauthority.com/samsung-food-3517054/
- MyPantry: https://apps.apple.com/us/app/mypantry-generate-recipes/id6463172475
- Comparativas de vendedores (tratadas como \[V\]): https://nowastefood.app/pantry-inventory-apps · https://fango.fi/en/blog/best-food-waste-app-usa/ · https://recipyapp.com/blog/best-ai-apps-save-money-groceries-2026 · https://pantryai.io/reducing-food-waste/best-food-waste-apps · https://aichef.pro/blog/las-7-mejores-apps-de-ia-para-crear-recetas-de-cocina-en-2025-comparativa-completa
- KulinarIA: https://apps.apple.com/us/app/kulinaria/id6804127596 · Sabea: https://sabea.app/ · RecetIA: https://recetiapp.com/
- HelloFresh precios: https://www.hellofresh.es/about/nuevos\_precios · claim de cierre: https://knoweats.com/pages/alternativa-hellofresh
- Too Good To Go: https://en.wikipedia.org/wiki/Too\_Good\_To\_Go
- Samsung AI Vision Inside: https://news.samsung.com/es/samsung-presenta-una-nueva-gama-de-frigorificos-equipados-con-pantallas-y-mejoras-en-la-funcion-ai-vision-inside
- Estudiantes y convivencia (CYD/EUROSTUDENT 8): https://www.eldebate.com/educacion/20260917/mitad-universitarios-espanoles-viven-padres-40-comparte-piso-vive-pareja\_459860.html · https://www.laregion.es/sociedad/51-2-universitarios-espana-vive\_1\_20260927-4428835.html
- Desplazados y coste de estudiar fuera: https://www.vozpopuli.com/sociedad/el-alto-coste-de-estudiar-la-carrera-fuera-de-casahasta-15000-euros-en-universidades-publicas.html
- Universidad de Oviedo: https://cronicaasturias.es/la-universidad-de-oviedo-inicia-curso-con-mas-de-21-000-estudiantes-y-plantea-retos-de-coordinacion-educativa · https://www.u-ranking.es/universidad/UNIOVI
- Suscripciones Gen Z: https://www.muycanal.com/2026/07/16/cuales-son-suscripciones-digitales-priorizan-mayores-45-millenials-gen-z

**Huecos de datos:** no encontré el % de estudiantes de Uniovi que vienen de fuera de Asturias ni el gasto real en apps de cocina. Las cifras de Asturias son estimaciones.
