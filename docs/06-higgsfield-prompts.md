# Prompts de Higgsfield para hoy (16 dic) — Güelita

Pegar en un chat normal de claude.ai/Cowork con Higgsfield conectado (las ilimitadas NO funcionan en hilos de código). Las ilimitadas acaban el 17 dic.

**Paleta:** oliva `#5B682E` · oliva oscuro `#3C441E` · crema `#F5ECDD` · terracota `#C0653E`.
**Estilo:** serio, realista, luz natural suave, nada infantil, sin cuadros, imanes ni dibujos.

## 0. Reglas y orden recomendado

1. **Reels primero** (vídeo = lento, 1 trabajo a la vez). Lanza el reel 1 y, mientras se genera, pasa a imágenes.
2. **Imágenes:** máximo **2 trabajos a la vez** (~10-15 min cada uno). Texturas → portadas → platos.
3. **Ajustes imagen (siempre):** modelo `gpt_image_2_6`, `use_unlim: true`, `resolution: "2k"`.
4. **Ajustes vídeo:** Seedance 2.5 (ilimitada), `use_unlim: true`, 18 s, 720p, 9:16, **1 job a la vez**.
5. **No gastar créditos de pago:** si la herramienta pide créditos (no ilimitada), cancela. Antes de lanzar, pide "estimate cost" y comprueba que sea 0 créditos.
6. **Sin texto dentro del vídeo ni de las imágenes** (deforma las letras). Rótulos y logo se añaden aparte (outro con logo + @guelita_cook).
7. Descargar con curl desde sandbox (cloudfront bloqueado en cloud); JPG ≤512 KB para devolver. Subir los resultados a la carpeta Empresa Nevera.

Prompt común a pegar al inicio del chat:

> Usa Higgsfield con modelo gpt_image_2_6, use_unlim true, resolution 2k para imágenes, y Seedance 2.5 con use_unlim true para vídeo. Sin texto ni letras en ninguna generación. Máximo 2 imágenes a la vez y 1 vídeo a la vez. Si algo cuesta créditos de pago, párate y pregúntame. Te iré pasando prompts.

## 1. Reels (Seedance, 18 s, 720p, 9:16, sin texto) — LANZAR PRIMERO

**Reel A — "Pollo con arroz en 15 min" (plancha)**
> Vertical 9:16, estilo realista y sobrio, luz natural de ventana, cocina pequeña de residencia de estudiantes, tonos crema y verde oliva. Plano cenital de unas manos jóvenes cortando pechuga de pollo en tiras sobre tabla de madera; corte a plancha dorándose con vapor; arroz blanco cocido en un cuenco de cerámica crema; se emplata pollo con arroz y un chorrito de limón; último plano: plato terminado sobre mesa, luz cálida. Cámara suave, ritmo ágil, sin texto, sin logos, sin letras. Música no necesaria.

**Reel B — "Lentejas estofadas de estudiante"**
> Vertical 9:16, realista, serio, cocina doméstica sencilla, luz cálida de tarde. Cazuela de barro con lentejas, zanahoria y cebolla pochándose; se añade pimentón y agua; burbujeo lento en primer plano (macro); se sirve un plato hondo humeante con pan al lado; manos jóvenes tomando una cucharada. Paleta oliva, crema y terracota. Sin texto, sin letras, sin logos.

**Reel C — "Mezcla rápida: salteado de verduras con huevo y arroz"** (opcional, si queda tiempo)
> Vertical 9:16, realista, luz natural, plano medio de una sartén antiplancha: arroz cocido, verduras en dados (pimiento, calabacín), se rompe un huevo encima y se mezcla; emplatado en cuenco; fondo mesa de madera clara y pared de cal crema. Sin texto, sin letras, sin logos.

Tras generar cada uno: descargar, y el outro (`reels/outro-guelita.mp4`) se pega aparte.

## 2. Texturas de pared rugosa (fondo de la app) — de 2 en 2

Siempre: vista frontal plana, sin sombras fuertes, iluminación uniforme, sin objetos, **sin costuras visibles** (apta para repetir), sin texto.

**Tanda 1 (lanzar a la vez)**
- **T1 — Cal oliva:** `Textura fotográfica de pared de cal pintada a la brocha, color verde oliva #5B682E, rugosidad suave y variaciones sutiles de tono, aspecto realista y sobrio, vista frontal plana, iluminación uniforme, sin objetos, sin costuras, sin texto.`
- **T2 — Yeso crema:** `Textura fotográfica de pared de yeso proyectado fino, color crema #F5ECDD, grano suave y pequeñas irregularidades, aspecto realista y sobrio, vista frontal plana, luz uniforme, sin objetos, sin costuras, sin texto.`

**Tanda 2 (lanzar cuando acaben las anteriores)**
- **T3 — Azulejo mate oliva:** `Textura fotográfica de azulejo cerámico mate cuadrado, color verde oliva #5B682E, junta fina crema, ligera irregularidad artesanal, aspecto realista y serio, vista frontal plana, luz uniforme, sin costuras, sin texto.`
- **T4 — Cal oliva oscuro con grano:** `Textura fotográfica de pared de cal envejecida, verde oliva oscuro #3C441E con manchas muy sutiles más claras, rugosidad marcada pero elegante, aspecto realista y serio, vista frontal plana, luz uniforme, sin objetos, sin costuras, sin texto.`

(Para la app: pasar las 4 a Code para que elija la mejor; la oscura sirve de capa con transparencia.)

## 3. Portadas y fondos de carrusel (paleta oliva/crema/terracota)

Siempre 2k; **sin texto** (el título se pone aparte). Formato 4:5 (1080×1350) para carrusel.

**Tanda 1**
- **P1 — Fondo carrusel crema:** `Fondo vertical 4:5 de papel artesanal color crema #F5ECDD con grano muy suave, esquina inferior con una rama fina de olivo en verde oliva #5B682E, composición con mucho espacio vacío para texto, estilo serio y realista, sin texto.`
- **P2 — Fondo carrusel oliva:** `Fondo vertical 4:5 de pared de cal verde oliva #5B682E con textura rugosa suave, un solo borde crema, mucho espacio vacío para texto, estilo sobrio, sin texto.`

**Tanda 2**
- **P3 — Fondo terracota:** `Fondo vertical 4:5 de pared de estuco terracota #C0653E con grano suave y pequeñas variaciones de tono, luz lateral cálida, espacio vacío para texto, estilo sobrio y realista, sin texto.`
- **P4 — Portada "qué cocino hoy":** `Portada vertical 4:5, vista cenital de una mesa de madera clara con ingredientes frescos ordenados (tomate, cebolla, pimiento, limón, ajo, huevos) sobre mantel de lino crema, platos de cerámica oliva, luz natural suave, espacio libre arriba para título, estilo serio y realista, sin texto.`

**Tanda 3**
- **P5 — Portada nevera:** `Portada vertical 4:5, interior de nevera doméstica ordenada y realista con luz fría suave, baldas con fruta, verdura, huevos y tarros de cristal, enfoque suave, tonos crema y verdes, espacio libre arriba, sin texto.`
- **P6 — Portada "mezclas de estudiante":** `Portada vertical 4:5, tres cuencos de cerámica con mezclas sencillas (pollo con arroz, lentejas estofadas, pasta con verduras) sobre mesa de madera, luz natural, paleta oliva/crema/terracota, espacio libre arriba, sin texto.`

## 4. Fotos de platos (por si hoy no hay recetas aprobadas)

Todas cenitales o a 45°, luz natural, cerámica crema/oliva, **sin texto**, 4:5 o 1:1, 2k.

**Tanda 1**
- `Foto realista de pollo con arroz: pechuga a la plancha en tiras dorada sobre arroz blanco, perejil, limón, cuenco de cerámica crema, mesa de madera clara, luz natural, vista a 45°, sin texto.`
- `Foto realista de lentejas estofadas con zanahoria y chorizo opcional en plato hondo de cerámica oliva, humeante, pan al lado, mesa de madera, luz cálida, vista cenital, sin texto.`

**Tanda 2**
- `Foto realista de garbanzos estofados con espinacas en cazuela de barro, caldo espeso, un huevo cocido partido, luz natural suave, vista a 45°, sin texto.`
- `Foto realista de ternera a la plancha con patatas y pimientos en plato llano de cerámica crema, marcas de plancha visibles, vista cenital, luz natural, sin texto.`

**Tanda 3**
- `Foto realista de salmón a la plancha con arroz y brócoli en cuenco, aspecto fresco y casero, luz natural, vista a 45°, sin texto.`
- `Foto realista de tortilla francesa con atún y tomate en plato llano, acompañada de ensalada simple, mesa de madera clara, vista cenital, sin texto.`

**Tanda 4**
- `Foto realista de pasta con tomate, atún y maíz en cuenco de cerámica, vapor suave, vista a 45°, luz natural, sin texto.`
- `Foto realista de bowl de arroz con huevo a la plancha, aguacate, pepino y salsa de yogur, vista cenital, cerámica oliva, sin texto.`

## Orden resumido del día
1. Reel A (1 vídeo) → mientras genera, Tanda 1 de texturas (T1+T2).
2. Reel B → T3+T4.
3. Reel C (opcional) → P1+P2, luego P3+P4, P5+P6.
4. Platos (4 tandas de 2) con el tiempo que quede.
5. Descargar, comprimir y subir todo a Empresa Nevera; aviso en el hilo para integrarlos.
