# Mi día: calculadora diaria y seguimiento de comidas

Qué has comido hoy y, si activas la calculadora, cuánto suma frente a una referencia orientativa.

## Cómo funciona
- **La báscula** enseña solo lo que llevas, sin comida encima. La pestaña oliva es tu referencia. Al apuntar, el número cae al plato y la aguja sube; si se aprieta el plato, se hunde; deslizándola a los lados se cambia de día.
- **Progreso**: barra y porcentaje sobre la referencia. Al tocar una comida, la báscula pesa solo esa.
- **Macros**: proteínas, hidratos y grasas del día o de una comida, en gramos y como parte de la energía. No se propone ningún objetivo de macros: eso es cosa de un nutricionista.
- **Recetas recomendadas** para la comida que toca, según lo que hay en casa, dieta, alergias y utensilios. Se abren para cocinarlas o se apuntan directamente (apuntarlas así no gasta nada de la nevera).
- **Tarjeta "Mi día"** en la pantalla principal: lo que llevas hoy y el botón Apuntar.
- **Apuntar** escribiendo o hablando de corrido ("dos huevos, una tostada y un café con leche"). La app separa cada cosa y propone una cantidad que se puede corregir. Lo que no conoce se apunta igual.
- **Al cocinar una receta** se puede apuntar con un toque, eligiendo comida y raciones.
- **Semana** en barras, con la media de los días apuntados.
- **La calculadora es opcional** y se activa, cambia o borra sin repetir el cuestionario. Sin ella no se enseña ninguna caloría.

## De dónde salen las calorías y los macros
- Alimentos: tabla de `app/src/data/nutrition.ts`, con datos de USDA FoodData Central (dominio público). Los marcados "aprox." son valores típicos de productos y platos españoles. **Pendiente de que lo revise un nutricionista.**
- Recetas: se calculan solas con sus ingredientes y cantidades; no hay que escribir nada en cada receta. Si se cambia una receta, cambian sus calorías.
- Referencia diaria: Mifflin-St Jeor (`app/src/lib/calories.ts`).

## Reglas de cuidado
- No se calcula para menores de 18 años ni por debajo de los mínimos (1.500 / 1.200 kcal).
- Con un IMC menor de 18,5 nunca se propone comer menos de lo que se gasta.
- Sin rojos, rachas ni avisos por pasarse o quedarse corto.
- Lo que no tiene calorías conocidas se dice; no se cuenta como cero.

## Datos
Lo apuntado se guarda con el resto del estado de la persona (navegador y, si está activa, su fila de `estados` en Supabase, que solo puede leer ella desde la app). Se borra desde Ajustes.

## Aspecto
- Fondos de cal (crema) y cabeceras de cal oliva en todos los paneles; nada de blanco liso.
- Esquinas mordidas hacia dentro, como las etiquetas de las latas de conserva: clases `.boton`, `.ficha`, `.cartel` y `.muesca` en `app/src/theme.css`.
- Letra: Oleo Script en títulos y botones, Alegreya Sans en el resto. La cabecera lleva solo el logo y el saludo.
- Las animaciones se apagan si el móvil tiene activado "reducir movimiento".
- Las recetas sin foto enseñan sus ingredientes. Al ponerles `image` sale la foto del plato.
