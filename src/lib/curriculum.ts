export type ModuleId = 'nucleo' | 'colapso' | 'modalidades' | 'world-models' | 'lenguaje';
export type DepthLayer = 'intuicion' | 'matematica' | 'papers';

export interface PaperRef {
  title: string;
  short: string;
  authors: string;
  year: string;
  id: string;
  url: string;
  role: 'core' | 'new-2026' | 'note';
  takeaway: string;
}

export interface ModuleMeta {
  id: ModuleId;
  num: string;
  group: 'troncal' | 'rama';
  groupLabel: string;
  shortTitle: string;
  question: string;
  questionAccent: string;
  subtitle: string;
  papersSummary: string;
  readMin: number;
  prevId?: ModuleId;
  nextIds: ModuleId[];
  labPhases: string;
}

export const MODULES: ModuleMeta[] = [
  {
    id: 'nucleo',
    num: '01',
    group: 'troncal',
    groupLabel: 'Troncal 01',
    shortTitle: 'El Núcleo Latente',
    question: '¿Por qué predecir ',
    questionAccent: 'significado',
    subtitle: 'Cómo JEPA reemplaza la reconstrucción de píxeles por predicción en espacio latente con dos encoders y un predictor.',
    papersSummary: 'Idea · I-JEPA (2023)',
    readMin: 4,
    nextIds: ['colapso'],
    labPhases: 'Fase 1: Mini I-JEPA en CIFAR-10',
  },
  {
    id: 'colapso',
    num: '02',
    group: 'troncal',
    groupLabel: 'Troncal 02',
    shortTitle: 'Evitar el Colapso',
    question: '¿Qué impide que la red haga ',
    questionAccent: 'trampa',
    subtitle: 'El arco completo del anti-colapso: de la heurística EMA (BYOL) y tres términos explícitos (VICReg) a la prueba óptima SIGReg (LeJEPA).',
    papersSummary: 'BYOL · VICReg · LeJEPA',
    readMin: 6,
    prevId: 'nucleo',
    nextIds: ['modalidades', 'world-models', 'lenguaje'],
    labPhases: 'Fase 2: EMA vs. VICReg vs. SIGReg',
  },
  {
    id: 'modalidades',
    num: '03',
    group: 'rama',
    groupLabel: 'Rama A',
    shortTitle: 'Modalidades y Máscaras',
    question: '¿Cómo cambia la ',
    questionAccent: 'máscara',
    subtitle: 'La misma arquitectura en imagen, audio, video y objetos: por qué la forma de ocultar datos decide qué aprende el modelo.',
    papersSummary: 'I · A · V-JEPA · C-JEPA',
    readMin: 6,
    prevId: 'colapso',
    nextIds: ['world-models'],
    labPhases: 'Fases 3–4: Audio (A-JEPA) y Video (V-JEPA)',
  },
  {
    id: 'world-models',
    num: '04',
    group: 'rama',
    groupLabel: 'Rama B',
    shortTitle: 'World Models y Acción',
    question: '¿Cómo pasa de observar a ',
    questionAccent: 'planificar',
    subtitle: 'Del plano cognitivo de LeCun (Modo 1 y Modo 2) a la planificación zero-shot en robots (V-JEPA 2-AC) y jerarquías de largo horizonte (H-JEPA).',
    papersSummary: 'LeCun · V-JEPA 2 · H-JEPA',
    readMin: 7,
    prevId: 'colapso',
    nextIds: ['lenguaje'],
    labPhases: 'Fase 5: Modelo del mundo con acciones',
  },
  {
    id: 'lenguaje',
    num: '05',
    group: 'rama',
    groupLabel: 'Rama C',
    shortTitle: 'Lenguaje y Geometría',
    question: '¿Todos los modelos ven el ',
    questionAccent: 'mismo mundo',
    subtitle: 'JEPA entra al texto y a visión-lenguaje (LLM-JEPA, VL-JEPA) hasta el Teorema Platónico que demuestra cuándo distintas modalidades convergen.',
    papersSummary: 'LLM · VL-JEPA · Platonic',
    readMin: 7,
    prevId: 'colapso',
    nextIds: [],
    labPhases: 'Fase 6: Texto y buenas vs. malas vistas',
  },
];

export const MODULE_BY_ID: Record<ModuleId, ModuleMeta> = Object.fromEntries(
  MODULES.map((m) => [m.id, m]),
) as Record<ModuleId, ModuleMeta>;

export function isModuleId(v: string): v is ModuleId {
  return v in MODULE_BY_ID;
}
