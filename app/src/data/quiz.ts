import type { QuizAnswers } from './types';

/**
 * Cuestionario de bienvenida. Está todo aquí (preguntas, textos, feedback) para poder cambiarlo sin tocar la pantalla.
 * Las imágenes son opcionales: si el archivo no existe se ve el emoji. Se dejan en public/cuestionario/.
 */
export type PhaseId = 'casa' | 'dia' | 'gustos' | 'plan';
export const PHASES: { id: PhaseId; label: string }[] = [
  { id: 'casa', label: 'TU CASA' },
  { id: 'dia', label: 'TU DÍA A DÍA' },
  { id: 'gustos', label: 'TUS GUSTOS' },
  { id: 'plan', label: 'TU PLAN' },
];

export type Feedback = { title: string; text: string; emoji?: string };
export type Option = { value: string; label: string; emoji?: string; image?: string; feedback?: Feedback };
export type NumberField = { key: string; label: string; unit: string; min: number; max: number };

type Base = { id: string; phase: PhaseId; skip?: (a: QuizAnswers) => boolean };
export type Step = Base &
  (
    | { kind: 'inter'; title: string; text: string; emoji: string; image?: string; /** Gesto animado de la güelita; si falta, foto fija. */ anim?: 'saluda' | 'celebra' | 'piensa'; button?: string; nameField?: boolean }
    | { kind: 'single'; title: string; subtitle?: string; options: Option[]; feedback?: boolean }
    | { kind: 'multi'; title: string; subtitle?: string; options: Option[]; exclusive?: string[] }
    | { kind: 'likert'; statement: string; low: string; high: string; feedback: { low: Feedback; mid: Feedback; high: Feedback } }
    | { kind: 'card'; image: string; caption: string; ingredients: string[] }
    | { kind: 'numbers'; title: string; subtitle?: string; fields: NumberField[] }
    | { kind: 'loading' | 'calcResult' | 'result' }
  );

const P = '/cuestionario';

/** Platos de las tarjetas "Me apetece / No". Los ingredientes sirven para ordenar después las recetas. */
export const TASTE_CARDS = [
  { id: 'pollo-arroz', caption: 'Pollo a la plancha con arroz', ingredients: ['pollo', 'arroz'] },
  { id: 'lentejas', caption: 'Lentejas estofadas', ingredients: ['lentejas'] },
  { id: 'salmon-arroz', caption: 'Salmón con arroz y brócoli', ingredients: ['salmon', 'brocoli'] },
  { id: 'tortilla-atun', caption: 'Tortilla con atún y tomate', ingredients: ['huevos', 'atun'] },
  { id: 'pasta-atun', caption: 'Pasta con tomate, atún y maíz', ingredients: ['pasta', 'atun'] },
  { id: 'bowl-huevo', caption: 'Bowl de arroz, huevo y aguacate', ingredients: ['arroz', 'huevos', 'aguacate'] },
];

const noCook = (a: QuizAnswers) => a.depFrec === 'nada';
const noCalories = (a: QuizAnswers) => a.calQuiere !== 'si';

export const STEPS: Step[] = [
  { id: 'bienvenida', phase: 'casa', kind: 'inter', emoji: '👋', image: `${P}/guelita-saluda.webp`, anim: 'saluda', title: 'Vamos a conocerte',
    text: 'Te hacemos unas preguntas para recomendarte recetas que de verdad te encajen. Son unos 3 minutos y puedes cambiarlo todo después.', button: 'Empezar', nameField: true },
  { id: 'casa', phase: 'casa', kind: 'single', title: '¿Dónde cocinas normalmente?', subtitle: 'Así sabemos qué cocina tienes a mano.', options: [
    { value: 'residencia', label: 'Residencia', emoji: '🏢', image: `${P}/casa-residencia.webp` },
    { value: 'piso', label: 'Piso compartido', emoji: '🏠', image: `${P}/casa-piso.webp` },
    { value: 'familia', label: 'Casa familiar', emoji: '🏡', image: `${P}/casa-familia.webp` },
    { value: 'otro', label: 'Otro sitio', emoji: '📍' } ] },
  { id: 'personas', phase: 'casa', kind: 'single', title: '¿Para cuántas personas cocinas?', subtitle: 'Ajustamos las raciones.', options: [
    { value: '1', label: 'Solo/a' }, { value: '2', label: 'Para 2' }, { value: '3', label: 'Para 3-4' }, { value: '5', label: 'Para 5 o más' } ] },
  { id: 'utensilios', phase: 'casa', kind: 'multi', title: '¿Qué tienes en tu cocina?', subtitle: 'Solo te propondremos recetas que puedas hacer con lo que tienes.', exclusive: ['nada'], options: [
    { value: 'fuegos', label: 'Fuegos o placa', emoji: '🔥' }, { value: 'horno', label: 'Horno', emoji: '♨️' }, { value: 'micro', label: 'Microondas', emoji: '📦' },
    { value: 'sarten', label: 'Sartén', emoji: '🍳' }, { value: 'olla', label: 'Olla', emoji: '🍲' }, { value: 'freidora', label: 'Freidora de aire', emoji: '🍟' },
    { value: 'batidora', label: 'Batidora', emoji: '🥣' }, { value: 'nada', label: 'Nada de esto (solo microondas)', emoji: '🔌' } ] },
  { id: 'interCasa', phase: 'casa', kind: 'inter', emoji: '🧊', image: `${P}/guelita-nevera.webp`, title: 'Buen punto de partida',
    text: 'Con {utensilios} en {casa} hay muchas recetas posibles. Vamos a ver tu día a día.' },

  { id: 'frena', phase: 'dia', kind: 'single', feedback: true, title: '¿Qué es lo que más te cuesta de cocinar?', options: [
    { value: 'que', label: 'No sé qué cocinar', emoji: '🤔', feedback: { title: 'Es lo más común', emoji: '🤝', text: 'Por eso Güelita parte de lo que ya tienes en la nevera.' } },
    { value: 'tiempo', label: 'No tengo tiempo', emoji: '⏰', feedback: { title: 'Entendido', emoji: '⏱️', text: 'Te propondremos recetas rápidas.' } },
    { value: 'estropea', label: 'Se me estropea la comida', emoji: '🥬', feedback: { title: 'Lo vamos a controlar', emoji: '📅', text: 'Te avisaremos de lo que hay que gastar primero.' } },
    { value: 'recoger', label: 'Me da pereza recoger', emoji: '🧽', feedback: { title: 'Tiene solución', emoji: '🍳', text: 'Priorizaremos recetas con pocos cacharros.' } },
    { value: 'saber', label: 'No sé cocinar bien', emoji: '📖', feedback: { title: 'Se aprende cocinando', emoji: '🌱', text: 'Empezamos por recetas sencillas con pasos claros.' } },
    { value: 'gasto', label: 'Gasto demasiado', emoji: '💶', feedback: { title: 'Cocinar en casa ahorra', emoji: '🪙', text: 'Buscaremos recetas baratas y que aprovechen lo que ya tienes.' } } ] },
  { id: 'tiempo', phase: 'dia', kind: 'single', title: '¿Cuánto tiempo quieres dedicar a cocinar un día normal?', options: [
    { value: '15', label: 'Hasta 15 min' }, { value: '30', label: 'Hasta 30 min' }, { value: '45', label: 'Hasta 45 min' }, { value: '90', label: 'Me da igual si merece la pena' } ] },
  { id: 'frecuencia', phase: 'dia', kind: 'single', title: '¿Cuántos días a la semana cocinas?', options: [
    { value: 'casi-nunca', label: 'Casi nunca' }, { value: '1-2', label: '1-2 días' }, { value: '3-5', label: '3-5 días' }, { value: 'todos', label: 'Todos los días' } ] },
  { id: 'tiraComida', phase: 'dia', kind: 'likert', statement: 'A menudo tiro comida que se me ha estropeado.', low: 'No me pasa', high: 'Me pasa mucho', feedback: {
    low: { title: 'Bien, vas organizado/a', emoji: '👏', text: 'Te ayudaremos a aprovecharlo todo.' },
    mid: { title: 'Le pasa a casi todo el mundo', emoji: '🤝', text: 'De vez en cuando se escapa algo, es normal.' },
    high: { title: 'No eres el único caso', emoji: '🥬', text: 'Te ordenaremos la nevera por lo que caduca antes.' } } },
  { id: 'nivel', phase: 'dia', kind: 'single', feedback: true, title: '¿Cómo te defiendes en la cocina?', options: [
    { value: 'empiezo', label: 'Estoy empezando', emoji: '🌱', feedback: { title: 'Perfecto', emoji: '🙌', text: 'Empezamos con recetas fáciles y vamos subiendo.' } },
    { value: 'defiendo', label: 'Me defiendo', emoji: '🍳', feedback: { title: 'Bien', emoji: '👍', text: 'Mezclaremos recetas fáciles con alguna de más nivel.' } },
    { value: 'bien', label: 'Cocino bien', emoji: '👨‍🍳', feedback: { title: 'Genial', emoji: '🔥', text: 'Te daremos recetas con más técnica cuando quieras.' } } ] },
  { id: 'interRitmo', phase: 'dia', kind: 'inter', emoji: '⏱️', image: `${P}/guelita-reloj.webp`, title: 'Ya tenemos tu ritmo',
    text: 'Buscaremos recetas {tiempo} para {frena}. Ahora, tus gustos.' },

  { id: 'presupuesto', phase: 'gustos', kind: 'single', title: '¿Cuánto gastas a la semana en comida?', subtitle: 'Sin juicios, es solo para ajustar el coste de las recetas.', options: [
    { value: 'bajo', label: 'Menos de 20 €' }, { value: 'medio', label: '20-35 €' }, { value: 'alto', label: '35-50 €' }, { value: 'sin', label: 'Más de 50 €' } ] },
  { id: 'comidas', phase: 'gustos', kind: 'multi', title: '¿Qué comidas quieres resolver con Güelita?', options: [
    { value: 'desayuno', label: 'Desayunos', emoji: '🥣' }, { value: 'comida', label: 'Comidas', emoji: '🍽️' }, { value: 'cena', label: 'Cenas', emoji: '🌙' }, { value: 'snack', label: 'Snacks', emoji: '🍎' } ] },
  ...TASTE_CARDS.map((c): Step => ({ id: `gusto_${c.id}`, phase: 'gustos', kind: 'card', image: `${P}/platos/${c.id}.webp`, caption: c.caption, ingredients: c.ingredients })),
  { id: 'objetivos', phase: 'gustos', kind: 'multi', title: '¿Qué quieres conseguir?', subtitle: 'Elige todo lo que te interese.', options: [
    { value: 'sano', label: 'Comer más sano', emoji: '🥗' }, { value: 'ahorrar', label: 'Gastar menos', emoji: '💶' }, { value: 'rapido', label: 'Cocinar más rápido', emoji: '⚡' },
    { value: 'aprender', label: 'Aprender a cocinar', emoji: '📖' }, { value: 'nodesperdicio', label: 'No tirar comida', emoji: '♻️' }, { value: 'calorias', label: 'Controlar mis calorías', emoji: '🔢' } ] },
  { id: 'metaSemanal', phase: 'gustos', kind: 'single', title: '¿Cuántos días a la semana quieres cocinar en casa?', subtitle: 'Es solo un objetivo orientativo, puedes cambiarlo.', options: [
    { value: '2', label: '2 días' }, { value: '4', label: '4 días' }, { value: '6', label: '6 días' } ] },
  { id: 'depFrec', phase: 'gustos', kind: 'single', feedback: true, title: '¿Haces deporte con regularidad?', options: [
    { value: 'nada', label: 'Casi nada', emoji: '🛋️', feedback: { title: 'Sin problema', emoji: '🙂', text: 'Contaremos con un día a día tranquilo.' } },
    { value: 'poco', label: '1-2 días por semana', emoji: '🚶', feedback: { title: 'Un buen punto de partida', emoji: '👍', text: 'Se nota en el gasto de cada semana.' } },
    { value: 'medio', label: '3-4 días por semana', emoji: '🏃', feedback: { title: 'Muy bien', emoji: '💪', text: 'Tendremos en cuenta lo que gastas entrenando.' } },
    { value: 'mucho', label: '5 días o más', emoji: '🏋️', feedback: { title: 'Mucha actividad', emoji: '🔥', text: 'Tendrás que comer lo suficiente para rendir. Lo ajustaremos.' } } ] },
  { id: 'depTipos', phase: 'gustos', kind: 'multi', skip: noCook, title: '¿Qué sueles practicar?', options: [
    { value: 'fuerza', label: 'Gimnasio o fuerza', emoji: '🏋️' }, { value: 'cardio', label: 'Correr o cardio', emoji: '🏃' }, { value: 'equipo', label: 'Deportes de equipo', emoji: '⚽' },
    { value: 'caminar', label: 'Caminar o bici', emoji: '🚴' }, { value: 'otro', label: 'Otro', emoji: '✨' } ] },
  { id: 'calQuiere', phase: 'gustos', kind: 'single', title: '¿Quieres que calculemos tus calorías diarias?', subtitle: 'Es una estimación orientativa para planificar mejor tus comidas. Puedes saltarte esto y activarlo después en Ajustes.', options: [
    { value: 'si', label: 'Sí, calcúlalas', emoji: '🔢' }, { value: 'no', label: 'Ahora no', emoji: '⏭️' } ] },
  { id: 'calMeta', phase: 'gustos', kind: 'single', skip: noCalories, title: '¿Qué objetivo tienes con tu peso?', options: [
    { value: 'mantener', label: 'Mantener' }, { value: 'bajar', label: 'Bajar algo de grasa' }, { value: 'subir', label: 'Ganar músculo o peso' }, { value: 'mejor', label: 'Solo comer mejor' } ] },
  { id: 'calEdad', phase: 'gustos', kind: 'numbers', skip: noCalories, title: '¿Qué edad tienes?', subtitle: 'La necesitamos para la fórmula.', fields: [{ key: 'calEdad', label: 'Edad', unit: 'años', min: 1, max: 99 }] },
  { id: 'calSexo', phase: 'gustos', kind: 'single', skip: (a) => noCalories(a) || Number(a.calEdad) < 18, title: '¿Qué opción se acerca más a tu metabolismo?', subtitle: 'La fórmula usa dos referencias distintas. Si prefieres no decirlo, usamos un valor intermedio.', options: [
    { value: 'hombre', label: 'Hombre' }, { value: 'mujer', label: 'Mujer' }, { value: 'nd', label: 'Prefiero no decirlo' } ] },
  { id: 'calMedidas', phase: 'gustos', kind: 'numbers', skip: (a) => noCalories(a) || Number(a.calEdad) < 18, title: 'Tu altura y tu peso', subtitle: 'Solo se usan para el cálculo y se guardan en tu cuenta. Puedes borrarlos cuando quieras en Ajustes.', fields: [
    { key: 'calAltura', label: 'Altura', unit: 'cm', min: 120, max: 230 }, { key: 'calPeso', label: 'Peso', unit: 'kg', min: 30, max: 250 } ] },
  { id: 'calResultado', phase: 'gustos', kind: 'calcResult', skip: noCalories },

  { id: 'carga', phase: 'plan', kind: 'loading' },
  { id: 'resultado', phase: 'plan', kind: 'result' },
];

/**
 * Foto que rellena el hueco bajo las preguntas cortas, para que la pantalla no quede vacía.
 * Solo las preguntas de pocas opciones; las largas ya llenan la pantalla.
 */
export const DECO: Record<string, string> = {
  personas: '/panel/mezclas.webp',
  tiempo: '/recetas/tostadas-tomate-mozzarella.webp',
  frecuencia: '/panel/lentejas.webp',
  tiraComida: '/panel/nevera.webp',
  nivel: '/recetas/banana-bread.webp',
  presupuesto: '/panel/que-cocino.webp',
  comidas: '/recetas/bowl-yogur-fruta-avena.webp',
  metaSemanal: '/panel/pollo-arroz.webp',
  depFrec: '/recetas/tortitas-avena.webp',
  calQuiere: '/recetas/granola-horno.webp',
  calMeta: '/recetas/overnight-oats.webp',
  calEdad: '/recetas/yogur-griego-cereales-frutos-rojos.webp',
  calSexo: '/recetas/porridge-chia.webp',
  calMedidas: '/recetas/tostada-huevo-aguacate.webp',
};
