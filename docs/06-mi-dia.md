# Mi día: calculadora diaria y seguimiento de comidas

Qué has comido hoy y, si activas la calculadora, cuánto suma frente a una referencia orientativa.

## Cómo funciona
- **Tarjeta "Mi día"** en la pantalla principal: lo que llevas hoy y el botón Apuntar.
- **Apuntar** escribiendo o hablando de corrido ("dos huevos, una tostada y un café con leche"). La app separa cada cosa y propone una cantidad que se puede corregir. Lo que no conoce se apunta igual.
- **Al cocinar una receta** se puede apuntar con un toque, eligiendo comida y raciones.
- **Semana** en barras, con la media de los días apuntados.
- **La calculadora es opcional** y se activa, cambia o borra sin repetir el cuestionario. Sin ella no se enseña ninguna caloría.

## De dónde salen las calorías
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
