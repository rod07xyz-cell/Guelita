// Güelita · receta-ia
// Recibe lo que hay en la nevera (solo nombres) y el perfil, y pide a Groq una receta de estudiante.
// La clave de Groq vive aquí (secreto GROQ_API_KEY), nunca en la app.
// Solo la pueden llamar usuarios con sesión (también anónimos): Supabase comprueba el JWT antes de entrar.

const GROQ_URL = 'https://api.groq.com/openai/v1/chat/completions';
const MODEL = Deno.env.get('GROQ_MODEL') ?? 'openai/gpt-oss-120b';

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

const SISTEMA = `Eres la güela de Güelita: una abuela asturiana que ayuda a estudiantes que viven fuera de casa a comer bien.
Inventa UNA receta de estudiante con lo que tiene en la nevera:
- Mezclas y platos completos sencillos (tipo "pollo con arroz"), sanos y rápidos. Mejor a la plancha, salteado u olla.
- Nada frito, rebozado ni cremoso. Legumbres siempre estofadas.
- Usa sobre todo lo que tiene, y primero lo que caduca pronto. Como mucho 2 ingredientes que tenga que comprar.
- Respeta la dieta y las alergias, y usa solo los utensilios que tiene.
- Pasos cortos y claros (4 a 7), en español de España, tuteando. Sin marcas.
Responde SOLO con un objeto JSON con esta forma:
{"titulo": string, "emoji": string, "minutos": number, "raciones": number,
 "utensilios": ["sarten"|"micro"|"horno"|"olla"],
 "ingredientes": [{"nombre": string, "cantidad": string, "opcional": boolean}],
 "pasos": [string], "consejo": string}
"consejo" es una frase corta de abuela, con cariño y algo de retranca (puedes decir "fi" o "fíu").`;

type Peticion = {
  despensa?: { nombre?: unknown; caducaPronto?: unknown }[];
  dieta?: unknown;
  alergias?: unknown;
  utensilios?: unknown;
};

const texto = (v: unknown, max = 50) => (typeof v === 'string' ? v.replace(/[\n\r]/g, ' ').trim().slice(0, max) : '');
const lista = (v: unknown) => (Array.isArray(v) ? v.map((x) => texto(x, 20)).filter(Boolean).slice(0, 10) : []);

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { ...CORS, 'Content-Type': 'application/json' } });
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  if (req.method !== 'POST') return json({ error: 'Solo POST' }, 405);

  const clave = Deno.env.get('GROQ_API_KEY');
  if (!clave) return json({ error: 'Falta GROQ_API_KEY' }, 500);

  let p: Peticion;
  try {
    p = await req.json();
  } catch {
    return json({ error: 'JSON no válido' }, 400);
  }
  const despensa = (Array.isArray(p.despensa) ? p.despensa : [])
    .slice(0, 60)
    .map((d) => ({ nombre: texto(d?.nombre), pronto: d?.caducaPronto === true }))
    .filter((d) => d.nombre);
  if (despensa.length === 0) return json({ error: 'La nevera está vacía' }, 400);

  const usuario = [
    `Tengo: ${despensa.map((d) => d.nombre + (d.pronto ? ' (caduca pronto)' : '')).join(', ')}.`,
    `Dieta: ${texto(p.dieta, 20) || 'todo'}.`,
    `Alergias: ${lista(p.alergias).join(', ') || 'ninguna'}.`,
    `Utensilios: ${lista(p.utensilios).join(', ') || 'sarten'}.`,
    'Sal, agua y aceite de oliva se dan por hechos.',
  ].join('\n');

  const r = await fetch(GROQ_URL, {
    method: 'POST',
    headers: { Authorization: `Bearer ${clave}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: MODEL,
      temperature: 0.8,
      // gpt-oss "piensa" antes de contestar: poco esfuerzo y margen para que quepa la receta.
      reasoning_effort: 'low',
      max_completion_tokens: 2500,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: SISTEMA },
        { role: 'user', content: usuario },
      ],
    }),
  });
  if (r.status === 429) return json({ error: 'Límite gratis de Groq alcanzado, prueba en un rato' }, 429);
  if (!r.ok) {
    const detalle = (await r.text()).slice(0, 300);
    console.error('Groq', r.status, detalle);
    // El detalle (código y mensaje de Groq, nunca la clave) ayuda a ver por qué falla.
    return json({ error: 'Groq no respondió', estado: r.status, detalle }, 502);
  }
  const salida = await r.json();
  try {
    // La app valida y limpia la receta (app/src/lib/aiRecipe.ts); aquí solo se comprueba que sea JSON.
    return json(JSON.parse(salida.choices?.[0]?.message?.content ?? ''));
  } catch {
    return json({ error: 'La IA no devolvió una receta' }, 502);
  }
});
