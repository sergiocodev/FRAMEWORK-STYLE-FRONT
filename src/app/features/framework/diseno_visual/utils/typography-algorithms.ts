/**
 * ============================================================================
 * MODELOS MATEMÁTICOS Y ALGORITMOS PARA TIPOGRAFÍA ESTÉTICA EN GUI
 * ============================================================================
 * 
 * Basado en investigaciones científicas de los últimos 5 años (2021-2026):
 * 1. Choi & Hyun (Nature Scientific Reports, 2024): "Typeface network and the
 *    principle of font pairing" (NMF & Graph Morphological Affinity).
 * 2. Singh & Bhakthavatsalam (Microsoft Designer, arXiv:2501.10969, 2025):
 *    "AI Based Font Pair Suggestion Modelling For Graphic Design".
 * 4. Wallace, Bylinskii et al. (Adobe Research / ACM TOCHI 2022, ACM DIS 2022):
 *    "Towards Individuated Reading Experiences & FontMART".
 * 5. Apple HIG / Inter Dynamic Type Tracking & Bringhurst Typographic Laws.
 * ============================================================================
 */

// ============================================================================
// 1. INTERFACES Y TIPOS DE DATOS
// ============================================================================

export type FontWeightNumeric = 100 | 200 | 300 | 400 | 500 | 600 | 700 | 800 | 900;
export type LayoutDensity = 'compact' | 'normal' | 'comfortable';
export type TypographicArchetype = 'saas' | 'tech' | 'editorial' | 'friendly' | 'minimalist' | 'dashboard';

export interface FontMorphologyProfile {
  name: string;
  category: 'Serif' | 'Sans-Serif Geométrica' | 'Sans-Serif Neutra' | 'Sans-Serif Humanista' | 'Display';
  /** 0 = Sans-serif puro, 1 = Serif tradicional */
  serifness: number;
  /** 0 = Ultra-Geométrica, 0.5 = Neo-Grotesca Neutra, 1 = Humanista/Orgánica */
  geometry: number;
  /** 0 = Workhorse funcional de UI, 1 = Expresiva / Decorativa / Display */
  decorativeness: number;
  /** Ratio x-height / Cap-height (aprox 0.60 a 0.78) */
  xHeightRatio: number;
  /** Contraste de grosor de trazo (1 = uniforme, >2.5 = alto contraste) */
  strokeContrast: number;
  /** Idoneidad primaria */
  primarySuitability: 'headings' | 'body' | 'both' | 'display';
  /** Arquetipos de GUI recomendados */
  archetypes: TypographicArchetype[];
}

export interface OpticalTrackingResult {
  fontSizePx: number;
  fontWeight: number;
  /** Valor en unidades em (ej. -0.022em) */
  trackingEm: number;
  /** Valor equivalente en px para el tamaño dado */
  trackingPx: number;
  /** Propiedad CSS directa (ej. "-0.022em") */
  cssValue: string;
  /** Justificación psicofísica del interletrado */
  explanation: string;
}

export interface DynamicLineHeightResult {
  fontSizePx: number;
  /** Ratio relativo proporcional (ej. 1.25) */
  ratio: number;
  /** Altura de línea teórica sin redondear */
  rawPx: number;
  /** Altura de línea ajustada a la cuadrícula base (4px u 8px) */
  snappedPx: number;
  /** Paso de la cuadrícula utilizado (ej. 4px) */
  gridStep: number;
  /** Propiedad CSS directa (ej. "32px" o "1.33") */
  cssLineHeight: string;
  /** Diagnóstico de ritmo vertical */
  rhythmDiagnostic: string;
}

export interface FluidTypographyResult {
  fontSizePx: number;
  minPx: number;
  maxPx: number;
  minViewport: number;
  maxViewport: number;
  slopeVw: number;
  interceptRem: number;
  /** Expresión CSS completa clamp() */
  clampCss: string;
}

export interface FontPairingEvaluation {
  primaryFont: string;
  secondaryFont: string;
  isSameFont: boolean;
  /** Distancia morfológica normalizada [0, 1] */
  morphologicalDistance: number;
  /** Puntuación de armonía [0 - 100] */
  harmonyScore: number;
  verdict: 'Excelente' | 'Armonioso' | 'Monotípico Elegante' | 'Poco Contraste' | 'Disonante';
  badgeColor: 'primary' | 'success' | 'info' | 'warning' | 'danger';
  explanation: string;
  scientificReference: string;
  // Campos amigables orientados a diseño de producto e interpretabilidad
  contrastLevel: 'monotypic' | 'low' | 'optimal' | 'excessive';
  contrastLabel: string;
  humanExplanation: string;
  actionableTip: string;
  technicalDetails: string;
  contrastPercent: number;
}

export interface FontPairingRecommendation {
  secondaryFont: string;
  compatibilityScore: number;
  archetype: string;
  contrastReason: string;
}

export interface LegibilityEvaluation {
  fontSizePx: number;
  fontWeight: number;
  isCompliant: boolean;
  score: number; // 0 - 100
  spatialFrequencyLevel: 'Alta (Detalle fino)' | 'Media (Lectura estándar)' | 'Baja (Display robusto)';
  warnings: string[];
  recommendation?: string;
}

export interface TypographyHierarchyScore {
  overallScore: number; // 0 - 100
  grade: 'S' | 'A' | 'B' | 'C' | 'D';
  gradeBadge: 'primary' | 'success' | 'info' | 'warning' | 'danger';
  metrics: {
    scaleProgressionScore: number; // 0 - 100 (Weber-Fechner JND)
    baselineRhythmScore: number;    // 0 - 100 (% de estilos alineados a 4px)
    opticalTrackingHealth: number;  // 0 - 100
    spatialLegibilityScore: number; // 0 - 100
    pairingHarmonyScore: number;    // 0 - 100
  };
  diagnostics: string[];
  actionableTips: string[];
}

export interface TypographyItemLike {
  id?: number;
  proyecto_id?: number;
  estilo: string;
  tamano_px: number;
  peso: string;
  interlineado: number;
  tipo_fuente?: string;
  orden?: number;
  letter_spacing?: number;
  line_height_px?: number;
}

export interface DynamicLineHeightOptions {
  /** Cuando true (uso de clamp() fluido), cssLineHeight se exporta adimensional (sin px fijos) */
  includeFluid?: boolean;
  /** Cuando true (lectura editorial continua), prioriza el ratio hiperbólico sobre el redondeo a 4px */
  preferRatio?: boolean;
}

export interface GuiScoreOptions {
  gridStep?: number;
  archetype?: TypographicArchetype;
  includeFluid?: boolean;
}

export interface DesignTokensOptions {
  includeFluid?: boolean;
  gridStep?: number;
  basePx?: number;
  ratio?: number;
  [key: string]: any;
}

export interface HarmonicScaleOptions {
  gridStep?: number;
  density?: LayoutDensity;
  includeFluid?: boolean;
  archetype?: TypographicArchetype;
  editorialRatioPriority?: boolean;
}

export interface HarmonicScaleItem extends TypographyItemLike {
  step: number;
  trackingEm: number;
  trackingCss: string;
  lineHeightPx: number;
  lineHeightCss: string;
  fluidClamp?: string;
  roleDescription: string;
}

export interface DesignTokensExport {
  cssVariables: string;
  tailwindConfig: Record<string, any>;
  w3cTokensJson: string;
}

// ============================================================================
// 2. BASE DE CONOCIMIENTO MORFOLÓGICO TIPOGRÁFICO
// ============================================================================
// Matriz de características morfológicas basada en Choi & Hyun (Nature 2024)
// y Microsoft Designer (2025).

export const FONT_MORPHOLOGY_CATALOG: Record<string, FontMorphologyProfile> = {
  'Inter': {
    name: 'Inter',
    category: 'Sans-Serif Neutra',
    serifness: 0.0,
    geometry: 0.45,
    decorativeness: 0.05,
    xHeightRatio: 0.74,
    strokeContrast: 1.05,
    primarySuitability: 'both',
    archetypes: ['saas', 'tech', 'dashboard']
  },
  'Roboto': {
    name: 'Roboto',
    category: 'Sans-Serif Neutra',
    serifness: 0.0,
    geometry: 0.48,
    decorativeness: 0.06,
    xHeightRatio: 0.72,
    strokeContrast: 1.08,
    primarySuitability: 'both',
    archetypes: ['saas', 'dashboard']
  },
  'Outfit': {
    name: 'Outfit',
    category: 'Sans-Serif Geométrica',
    serifness: 0.0,
    geometry: 0.15,
    decorativeness: 0.28,
    xHeightRatio: 0.70,
    strokeContrast: 1.10,
    primarySuitability: 'headings',
    archetypes: ['tech', 'saas', 'minimalist']
  },
  'Poppins': {
    name: 'Poppins',
    category: 'Sans-Serif Geométrica',
    serifness: 0.0,
    geometry: 0.10,
    decorativeness: 0.32,
    xHeightRatio: 0.69,
    strokeContrast: 1.12,
    primarySuitability: 'headings',
    archetypes: ['friendly', 'tech']
  },
  'Montserrat': {
    name: 'Montserrat',
    category: 'Sans-Serif Geométrica',
    serifness: 0.0,
    geometry: 0.12,
    decorativeness: 0.35,
    xHeightRatio: 0.67,
    strokeContrast: 1.15,
    primarySuitability: 'headings',
    archetypes: ['editorial', 'saas']
  },
  'Open Sans': {
    name: 'Open Sans',
    category: 'Sans-Serif Humanista',
    serifness: 0.0,
    geometry: 0.75,
    decorativeness: 0.08,
    xHeightRatio: 0.73,
    strokeContrast: 1.18,
    primarySuitability: 'body',
    archetypes: ['friendly', 'editorial', 'saas']
  },
  'Lato': {
    name: 'Lato',
    category: 'Sans-Serif Humanista',
    serifness: 0.0,
    geometry: 0.70,
    decorativeness: 0.15,
    xHeightRatio: 0.68,
    strokeContrast: 1.20,
    primarySuitability: 'both',
    archetypes: ['saas', 'editorial']
  },
  'Oswald': {
    name: 'Oswald',
    category: 'Display',
    serifness: 0.0,
    geometry: 0.30,
    decorativeness: 0.65,
    xHeightRatio: 0.78,
    strokeContrast: 1.22,
    primarySuitability: 'display',
    archetypes: ['tech', 'dashboard']
  },
  'Raleway': {
    name: 'Raleway',
    category: 'Sans-Serif Geométrica',
    serifness: 0.0,
    geometry: 0.20,
    decorativeness: 0.40,
    xHeightRatio: 0.62,
    strokeContrast: 1.25,
    primarySuitability: 'headings',
    archetypes: ['minimalist', 'editorial']
  },
  'Playfair Display': {
    name: 'Playfair Display',
    category: 'Serif',
    serifness: 0.95,
    geometry: 0.60,
    decorativeness: 0.75,
    xHeightRatio: 0.66,
    strokeContrast: 2.80,
    primarySuitability: 'display',
    archetypes: ['editorial']
  },
  'Nunito': {
    name: 'Nunito',
    category: 'Sans-Serif Humanista',
    serifness: 0.0,
    geometry: 0.85,
    decorativeness: 0.30,
    xHeightRatio: 0.71,
    strokeContrast: 1.05,
    primarySuitability: 'both',
    archetypes: ['friendly', 'tech']
  },
  'Merriweather': {
    name: 'Merriweather',
    category: 'Serif',
    serifness: 0.88,
    geometry: 0.65,
    decorativeness: 0.40,
    xHeightRatio: 0.75,
    strokeContrast: 1.65,
    primarySuitability: 'both',
    archetypes: ['editorial', 'saas']
  },
  'Rubik': {
    name: 'Rubik',
    category: 'Sans-Serif Geométrica',
    serifness: 0.0,
    geometry: 0.25,
    decorativeness: 0.22,
    xHeightRatio: 0.73,
    strokeContrast: 1.04,
    primarySuitability: 'both',
    archetypes: ['tech', 'friendly', 'dashboard']
  },
  'Ubuntu': {
    name: 'Ubuntu',
    category: 'Sans-Serif Humanista',
    serifness: 0.0,
    geometry: 0.78,
    decorativeness: 0.30,
    xHeightRatio: 0.70,
    strokeContrast: 1.14,
    primarySuitability: 'both',
    archetypes: ['tech', 'saas']
  },
  'Lora': {
    name: 'Lora',
    category: 'Serif',
    serifness: 0.90,
    geometry: 0.80,
    decorativeness: 0.50,
    xHeightRatio: 0.71,
    strokeContrast: 2.10,
    primarySuitability: 'both',
    archetypes: ['editorial', 'minimalist']
  },
  'Work Sans': {
    name: 'Work Sans',
    category: 'Sans-Serif Neutra',
    serifness: 0.0,
    geometry: 0.40,
    decorativeness: 0.12,
    xHeightRatio: 0.72,
    strokeContrast: 1.10,
    primarySuitability: 'both',
    archetypes: ['saas', 'tech', 'dashboard']
  },
  'Fira Sans': {
    name: 'Fira Sans',
    category: 'Sans-Serif Humanista',
    serifness: 0.0,
    geometry: 0.72,
    decorativeness: 0.18,
    xHeightRatio: 0.72,
    strokeContrast: 1.15,
    primarySuitability: 'both',
    archetypes: ['tech', 'dashboard']
  },
  'Quicksand': {
    name: 'Quicksand',
    category: 'Sans-Serif Geométrica',
    serifness: 0.0,
    geometry: 0.15,
    decorativeness: 0.38,
    xHeightRatio: 0.69,
    strokeContrast: 1.02,
    primarySuitability: 'headings',
    archetypes: ['friendly', 'minimalist']
  },
  'Karla': {
    name: 'Karla',
    category: 'Sans-Serif Neutra',
    serifness: 0.0,
    geometry: 0.52,
    decorativeness: 0.20,
    xHeightRatio: 0.74,
    strokeContrast: 1.12,
    primarySuitability: 'both',
    archetypes: ['editorial', 'tech', 'saas']
  },
  'Space Grotesk': {
    name: 'Space Grotesk',
    category: 'Sans-Serif Geométrica',
    serifness: 0.0,
    geometry: 0.18,
    decorativeness: 0.55,
    xHeightRatio: 0.71,
    strokeContrast: 1.16,
    primarySuitability: 'headings',
    archetypes: ['tech', 'dashboard', 'minimalist']
  }
};

// ============================================================================
// 3. MODELO MATEMÁTICO 1: INTERLETRADO ÓPTICO ADAPTATIVO (OPTICAL TRACKING)
// ============================================================================
/**
 * Calcula el tracking/letter-spacing óptico en función del tamaño de fuente y peso.
 * 
 * Basado en las curvas no lineales de Apple Dynamic Type y la física perceptual
 * de frecuencia espacial:
 * - En tamaños pequeños (<16px), la rasterización de píxeles empasta letras contiguas.
 *   Se requiere tracking positivo para evitar amontonamiento.
 * - En 16px (lectura regular), el tracking base es neutro (0em).
 * - En tamaños grandes (>20px), la distancia visual entre glifos se percibe excesiva,
 *   produciendo fragmentación del bloque tipográfico. Requiere tracking negativo no lineal.
 * - Pesos más densos (700+) ocupan mayor masa horizontal y requieren un ajuste de -0.005em adicional.
 */
export function calculateOpticalTracking(
  fontSizePx: number,
  fontWeight: string | number = 400
): OpticalTrackingResult {
  const numericWeight = extractNumericWeight(fontWeight);

  let trackingEm = 0;

  if (fontSizePx <= 11) {
    trackingEm = 0.040;
  } else if (fontSizePx <= 12) {
    trackingEm = 0.030;
  } else if (fontSizePx <= 14) {
    trackingEm = 0.015;
  } else if (fontSizePx <= 16) {
    trackingEm = 0.000;
  } else if (fontSizePx <= 19) {
    trackingEm = -0.008;
  } else if (fontSizePx <= 24) {
    trackingEm = -0.015;
  } else if (fontSizePx <= 32) {
    trackingEm = -0.022;
  } else if (fontSizePx <= 44) {
    trackingEm = -0.028;
  } else if (fontSizePx <= 56) {
    trackingEm = -0.034;
  } else {
    // Escala continua logarítmica para tamaños Display masivos
    trackingEm = -0.022 * Math.log2(fontSizePx / 16);
    trackingEm = Math.max(-0.045, Math.min(0.05, trackingEm));
  }

  // Corrección por peso óptico de trazo
  if (numericWeight >= 700) {
    trackingEm -= 0.005;
  } else if (numericWeight <= 300) {
    trackingEm += 0.005;
  }

  // Redondear a 4 decimales
  trackingEm = Number(trackingEm.toFixed(4));
  const trackingPx = Number((trackingEm * fontSizePx).toFixed(2));
  const cssValue = `${trackingEm}em`;

  let explanation = '';
  if (trackingEm > 0) {
    explanation = `Micro-textos (${fontSizePx}px): Tracking positivo expandido (+${trackingEm}em) para evitar que los glifos se empasten en pantallas.`;
  } else if (trackingEm === 0) {
    explanation = `Cuerpo base (${fontSizePx}px): Tracking neutral de lectura estándar.`;
  } else {
    explanation = `Titular grande (${fontSizePx}px): Tracking negativo comprimido (${trackingEm}em) para compactar el ritmo visual y dar acabado prémium.`;
  }

  return {
    fontSizePx,
    fontWeight: numericWeight,
    trackingEm,
    trackingPx,
    cssValue,
    explanation
  };
}

// ============================================================================
// 4. MODELO MATEMÁTICO 2: INTERLINEADO DINÁMICO INVERSO Y RITMO VERTICAL (4PX)
// ============================================================================
/**
 * Calcula el interlineado ideal usando la relación hiperbólica inversa
 * derivada de las leyes de Bringhurst y Golden Ratio Typography (Pearson):
 * 
 *   LH_ideal(s) = 1.10 + (k / sqrt(s))
 * 
 * Posterior bloqueo a la cuadrícula base (Baseline Grid Lock):
 *   LH_snapped = round((s * LH_ideal) / gridStep) * gridStep
 */
export function calculateDynamicLineHeight(
  fontSizePx: number,
  gridStep = 4,
  density: LayoutDensity = 'normal',
  options?: DynamicLineHeightOptions
): DynamicLineHeightResult {
  const safeSize = Math.max(8, fontSizePx);

  // Constante hiperbólica de decaimiento
  const k = 1.62;
  const rawRatio = 1.10 + (k / Math.sqrt(safeSize));

  // Multiplicador de densidad de interfaz
  const densityMultiplier = density === 'compact' ? 0.94 : density === 'comfortable' ? 1.06 : 1.0;
  const targetRatio = Math.max(1.05, Math.min(1.75, rawRatio * densityMultiplier));

  const rawPx = safeSize * targetRatio;
  const useFreeRatio = gridStep <= 0 || Boolean(options?.preferRatio);
  const useFluidCss = Boolean(options?.includeFluid) || useFreeRatio;

  if (useFreeRatio) {
    const ratio = Number(targetRatio.toFixed(3));
    const approxPx = Math.round(rawPx);
    const cssLineHeight = `${ratio}`;
    const rhythmDiagnostic = gridStep <= 0
      ? `Ratio libre optimizado para lectura continua (${ratio}x; ~${approxPx}px a ${safeSize}px). En lectura editorial el ratio importa más que el redondeo a 4px.`
      : `Prioridad de ratio editorial (${ratio}x; ~${approxPx}px a ${safeSize}px) sin forzar redondeo estricto a ${gridStep}px.`;

    return {
      fontSizePx: safeSize,
      ratio,
      rawPx: Number(rawPx.toFixed(2)),
      snappedPx: approxPx,
      gridStep: gridStep <= 0 ? 0 : gridStep,
      cssLineHeight,
      rhythmDiagnostic
    };
  }

  // Ajuste a la cuadrícula base de 4px u 8px (para bloques y componentes UI)
  const snappedPx = Math.max(gridStep, Math.round(rawPx / gridStep) * gridStep);
  const ratio = Number((snappedPx / safeSize).toFixed(3));
  // Con tipografía fluida clamp(), exportar line-height adimensional para escalar con font-size
  const cssLineHeight = useFluidCss ? `${ratio}` : `${snappedPx}px`;

  let rhythmDiagnostic = '';
  if (useFluidCss) {
    rhythmDiagnostic = `Ratio adimensional fluido (${ratio}) compatible con clamp(); referencia desktop ${snappedPx}px (${snappedPx / gridStep} módulos de ${gridStep}px).`;
  } else if (snappedPx % gridStep === 0) {
    rhythmDiagnostic = `Alineado con precisión a la rejilla base de ${gridStep}px (${snappedPx}px = ${snappedPx / gridStep} módulos).`;
  } else {
    rhythmDiagnostic = `Desalineado de la rejilla. Ajustado a ${snappedPx}px.`;
  }

  return {
    fontSizePx: safeSize,
    ratio,
    rawPx: Number(rawPx.toFixed(2)),
    snappedPx,
    gridStep,
    cssLineHeight,
    rhythmDiagnostic
  };
}

// ============================================================================
// 5. MODELO MATEMÁTICO 3: TIPOGRAFÍA FLUIDA RESPONSIVA (CSS CLAMP)
// ============================================================================
/**
 * Calcula la fórmula de escalado fluido lineal continuo entre viewports:
 * 
 *   font-size: clamp(minRem, Yvw + Xrem, maxRem)
 * 
 * @param minPx Tamaño en viewport mínimo (ej. 375px móvil)
 * @param maxPx Tamaño en viewport máximo (ej. 1440px desktop)
 */
export function calculateFluidTypography(
  minPx: number,
  maxPx: number,
  minViewport = 375,
  maxViewport = 1440
): FluidTypographyResult {
  const safeMin = Math.min(minPx, maxPx);
  const safeMax = Math.max(minPx, maxPx);

  const slope = ((safeMax - safeMin) / (maxViewport - minViewport)) * 100;
  const interceptPx = (minViewport * safeMax - maxViewport * safeMin) / (minViewport - maxViewport);
  const interceptRem = interceptPx / 16;

  const minRem = Number((safeMin / 16).toFixed(3));
  const maxRem = Number((safeMax / 16).toFixed(3));
  const slopeVw = Number(slope.toFixed(3));
  const interceptRemFixed = Number(interceptRem.toFixed(3));

  const sign = interceptRemFixed >= 0 ? '+' : '-';
  const absIntercept = Math.abs(interceptRemFixed);

  const clampCss = `clamp(${minRem}rem, ${slopeVw}vw ${sign} ${absIntercept}rem, ${maxRem}rem)`;

  return {
    fontSizePx: safeMax,
    minPx: safeMin,
    maxPx: safeMax,
    minViewport,
    maxViewport,
    slopeVw,
    interceptRem: interceptRemFixed,
    clampCss
  };
}

const STANDARD_SCALE_STEPS: Record<string, number> = {
  display: 6,
  h1: 5,
  h2: 4,
  h3: 3,
  h4: 2,
  h5: 1,
  body: 0,
  cuerpo: 0,
  small: -1,
  micro: -2
};

export function isContinuousReadingStyle(
  item: Pick<TypographyItemLike, 'estilo' | 'tamano_px' | 'tipo_fuente'>
): boolean {
  const name = (item.estilo || '').trim().toLowerCase();
  if (/micro|badge|caption|overline|display|h[1-6]/i.test(name)) {
    return false;
  }
  if (/body|cuerpo|paragraph|p[aá]rrafo|reading|lectura|article|prose|small/i.test(name)) {
    return true;
  }
  return item.tipo_fuente === 'Secundaria' && item.tamano_px >= 14 && item.tamano_px <= 22;
}

export function resolveItemFluidClamp(
  item: TypographyItemLike,
  basePx = 16,
  ratio = 1.25
): string {
  const existingClamp = (item as Partial<HarmonicScaleItem>).fluidClamp;
  if (existingClamp) {
    return existingClamp;
  }

  const safeBase = Math.max(12, basePx || 16);
  const safeRatio = ratio > 1 ? ratio : 1.25;
  const key = (item.estilo || '').trim().toLowerCase();
  const mappedStep = STANDARD_SCALE_STEPS[key];
  const step = mappedStep !== undefined
    ? mappedStep
    : Math.log(Math.max(8, item.tamano_px) / safeBase) / Math.log(safeRatio);

  const mobileRatio = 1.0 + (safeRatio - 1.0) * 0.65;
  const mobileFloor = key === 'small' ? Math.min(safeBase, 14) : 12;
  const mobileSize = Math.max(mobileFloor, Math.round(safeBase * Math.pow(mobileRatio, step)));
  return calculateFluidTypography(mobileSize, item.tamano_px).clampCss;
}

// ============================================================================
// 6. MODELO MATEMÁTICO 4: EMPAREJAMIENTO TIPOGRÁFICO POR DISTANCIA MORFOLÓGICA
// ============================================================================
/**
 * Implementa el modelo de Choi & Hyun (Nature Scientific Reports, 2024):
 * Evalúa afinidad, tensión armónica y contraste entre dos fuentes mediante
 * la distancia euclidiana ponderada en el espacio tridimensional de factores NMF:
 * 
 *   D(u, v) = sqrt( w_serif*(u_s - v_s)^2 + w_geo*(u_g - v_g)^2 + w_dec*(u_d - v_d)^2 + w_xh*(u_xh - v_xh)^2 )
 */
export function evaluateFontPairing(
  primaryFontName: string,
  secondaryFontName: string
): FontPairingEvaluation {
  if (!primaryFontName || !secondaryFontName) {
    return {
      primaryFont: primaryFontName,
      secondaryFont: secondaryFontName,
      isSameFont: false,
      morphologicalDistance: 0,
      harmonyScore: 50,
      verdict: 'Poco Contraste',
      badgeColor: 'warning',
      explanation: 'Selecciona ambas fuentes para evaluar la compatibilidad.',
      scientificReference: 'Choi & Hyun (Scientific Reports, 2024)',
      contrastLevel: 'low',
      contrastLabel: 'Pendiente',
      humanExplanation: 'Selecciona ambas tipografías para evaluar la afinidad visual.',
      actionableTip: 'Elige una fuente para titulares y otra para cuerpo de texto.',
      technicalDetails: 'Sin fuentes seleccionadas para cálculo morfológico.',
      contrastPercent: 0
    };
  }

  const isSameFont = primaryFontName.trim().toLowerCase() === secondaryFontName.trim().toLowerCase();

  // Caso Monotípico: Usar una sola superfamilia con pesos contrastantes (estándar Apple/Material)
  if (isSameFont) {
    return {
      primaryFont: primaryFontName,
      secondaryFont: secondaryFontName,
      isSameFont: true,
      morphologicalDistance: 0.0,
      harmonyScore: 95,
      verdict: 'Monotípico Elegante',
      badgeColor: 'info',
      explanation: `Excelente coherencia: Usar "${primaryFontName}" tanto para títulos como para cuerpo garantiza unidad cromática y estructural sin riesgo de conflicto visual.`,
      scientificReference: 'Choi & Hyun (Nature Sci Rep 2024) - Central Node Topology',
      contrastLevel: 'monotypic',
      contrastLabel: 'Familia Única',
      humanExplanation: `Diseño minimalista y cohesivo: Utilizas "${primaryFontName}" en toda la interfaz, jerarquizando únicamente mediante tamaños y pesos (Regular vs. Bold).`,
      actionableTip: 'Estrategia ideal para interfaces modernas de bajo ruido visual (estilo Apple / Material Design).',
      technicalDetails: 'Distancia NMF: 0.00 (Monotípico). Máxima afinidad y consistencia estructural.',
      contrastPercent: 5
    };
  }

  const p1 = getFontProfile(primaryFontName);
  const p2 = getFontProfile(secondaryFontName);

  // Pesos de las dimensiones morfológicas (derivados de NMF)
  const wSerif = 0.35;
  const wGeometry = 0.30;
  const wDecorativeness = 0.20;
  const wXHeight = 0.15;

  const dSerif = Math.pow(p1.serifness - p2.serifness, 2);
  const dGeometry = Math.pow(p1.geometry - p2.geometry, 2);
  const dDecorativeness = Math.pow(p1.decorativeness - p2.decorativeness, 2);
  const dXHeight = Math.pow((p1.xHeightRatio - p2.xHeightRatio) / 0.2, 2); // normalizado

  const rawDistance = Math.sqrt(
    wSerif * dSerif +
    wGeometry * dGeometry +
    wDecorativeness * dDecorativeness +
    wXHeight * dXHeight
  );

  const morphologicalDistance = Number(Math.min(1.0, rawDistance).toFixed(3));

  // Reglas psicofísicas de emparejamiento con lenguaje amigable de producto:
  let harmonyScore = 0;
  let verdict: FontPairingEvaluation['verdict'] = 'Armonioso';
  let badgeColor: FontPairingEvaluation['badgeColor'] = 'primary';
  let explanation = '';
  let contrastLevel: FontPairingEvaluation['contrastLevel'] = 'optimal';
  let contrastLabel = '';
  let humanExplanation = '';
  let actionableTip = '';
  let technicalDetails = '';
  let contrastPercent = 50;

  if (morphologicalDistance < 0.22) {
    harmonyScore = Math.round(35 + (morphologicalDistance / 0.22) * 20);
    verdict = 'Poco Contraste';
    badgeColor = 'warning';
    explanation = `Riesgo de confusión estética: "${primaryFontName}" y "${secondaryFontName}" son demasiado similares morfológicamente (${p1.category} vs ${p2.category}). Para una GUI limpia, o usas la misma fuente, o aumentas el contraste entre cuerpo y títulos.`;
    contrastLevel = 'low';
    contrastLabel = 'Muy Parecidas (Bajo Contraste)';
    humanExplanation = `Riesgo de confusión visual: "${primaryFontName}" y "${secondaryFontName}" son casi idénticas pero tienen sutiles diferencias que el ojo percibe como falta de uniformidad.`;
    actionableTip: 'Sugerencia: Usa la misma fuente en ambos roles o elige una tipografía más diferenciada para los titulares.';
    technicalDetails = `Distancia NMF: ${morphologicalDistance} (< 0.22 umbral de similitud confusa). Modelo Choi & Hyun 2024.`;
    contrastPercent = Math.max(5, Math.round((morphologicalDistance / 0.22) * 24));
  } else if (morphologicalDistance >= 0.22 && morphologicalDistance <= 0.68) {
    // Zona de armonía dorada (Sweet Spot)
    const centerDev = Math.abs(morphologicalDistance - 0.45);
    harmonyScore = Math.round(100 - (centerDev * 35));
    harmonyScore = Math.max(82, Math.min(100, harmonyScore));
    verdict = harmonyScore >= 90 ? 'Excelente' : 'Armonioso';
    badgeColor = harmonyScore >= 90 ? 'primary' : 'success';
    explanation = `Contraste complementario óptimo (Distancia ${morphologicalDistance}): "${primaryFontName}" (${p1.category}) aporta jerarquía y personalidad a los titulares, mientras "${secondaryFontName}" (${p2.category}) garantiza máxima legibilidad y confort ocular en el cuerpo.`;
    contrastLevel = 'optimal';
    contrastLabel = 'Contraste Equilibrado';
    humanExplanation = `Excelente jerarquía visual: "${primaryFontName}" aporta personalidad en titulares, mientras "${secondaryFontName}" asegura lectura fluida y descansada en párrafos sin competir entre sí.`;
    actionableTip: 'Combinación armónica recomendada: facilita el escaneo rápido y el confort de lectura.';
    technicalDetails = `Distancia NMF: ${morphologicalDistance} (Zona dorada 0.22 - 0.68). Modelo Choi & Hyun 2024.`;
    contrastPercent = Math.round(25 + ((morphologicalDistance - 0.22) / 0.46) * 50);
  } else {
    // Distancia muy alta (Disonancia estructural)
    harmonyScore = Math.round(Math.max(20, 75 - (morphologicalDistance - 0.68) * 100));
    verdict = 'Disonante';
    badgeColor = 'danger';
    explanation = `Tensión estructural elevada: La distancia morfológica entre ambas fuentes (${morphologicalDistance}) es muy pronunciada. Podrían competir por la atención del usuario en lugar de complementarse.`;
    contrastLevel = 'excessive';
    contrastLabel = 'Estilos en Conflicto';
    humanExplanation = `Contraste excesivo: Ambas tipografías tienen identidades visuales muy marcadas y compiten agresivamente por la atención, generando distracción y fatiga visual.`;
    actionableTip: 'Sugerencia: Selecciona una fuente secundaria más neutra (Sans o Serif tradicional) para el texto de lectura.';
    technicalDetails = `Distancia NMF: ${morphologicalDistance} (> 0.68 umbral de disonancia estructural). Modelo Choi & Hyun 2024.`;
    contrastPercent = Math.min(96, Math.round(75 + ((morphologicalDistance - 0.68) / 0.32) * 25));
  }

  return {
    primaryFont: primaryFontName,
    secondaryFont: secondaryFontName,
    isSameFont: false,
    morphologicalDistance,
    harmonyScore,
    verdict,
    badgeColor,
    explanation,
    scientificReference: 'Choi & Hyun (Scientific Reports, 2024)',
    contrastLevel,
    contrastLabel,
    humanExplanation,
    actionableTip,
    technicalDetails,
    contrastPercent
  };
}

/**
 * Recomienda automáticamente las mejores parejas secundarias para una fuente principal dada.
 */
export function recommendOptimalPairings(
  primaryFontName: string,
  archetype?: TypographicArchetype,
  currentSecondaryFontName?: string
): FontPairingRecommendation[] {
  const p1 = getFontProfile(primaryFontName);
  const candidates = Object.values(FONT_MORPHOLOGY_CATALOG).filter(
    font =>
      font.name.toLowerCase() !== primaryFontName.toLowerCase() &&
      (!currentSecondaryFontName || font.name.toLowerCase() !== currentSecondaryFontName.toLowerCase())
  );

  const scored = candidates.map(candidate => {
    const evaluation = evaluateFontPairing(p1.name, candidate.name);

    // 1. Armonía morfológica continua (0 - 60 pts), evitando saturar en 100 antes de ponderar
    let morphologicalScore = 0;
    if (evaluation.morphologicalDistance >= 0.22 && evaluation.morphologicalDistance <= 0.68) {
      const centerDev = Math.abs(evaluation.morphologicalDistance - 0.45);
      morphologicalScore = 60 * (1 - centerDev * 0.65);
    } else {
      morphologicalScore = (evaluation.harmonyScore / 100) * 60;
    }

    // 2. Idoneidad para cuerpo de texto (0 - 16 pts)
    let suitabilityScore = 2;
    if (candidate.primarySuitability === 'body') {
      suitabilityScore = 16;
    } else if (candidate.primarySuitability === 'both') {
      suitabilityScore = 12;
    }

    // 3. Afinidad jerarquizada por arquetipo de GUI (0 - 16 pts)
    let archetypeScore = 8;
    if (archetype) {
      const archIndex = candidate.archetypes.indexOf(archetype);
      archetypeScore = archIndex !== -1 ? Math.max(10, 16 - Math.min(archIndex, 2) * 3) : 2;
    }

    // 4. Ergonomía de lectura en pantalla: x-height óptimo (~0.74) + estabilidad de trazo (0 - 8 pts)
    const xHeightScore = 5 * Math.max(0, 1 - Math.abs(candidate.xHeightRatio - 0.74) / 0.14);
    const strokeScore = 3 * Math.max(0, 1 - Math.max(0, candidate.strokeContrast - 1.0) / 1.8);

    const rawScore = morphologicalScore + suitabilityScore + archetypeScore + xHeightScore + strokeScore;

    return {
      rawScore,
      recommendation: {
        secondaryFont: candidate.name,
        compatibilityScore: Math.max(0, Math.min(100, Math.round(rawScore))),
        archetype: candidate.archetypes[0] || 'saas',
        contrastReason: `${candidate.category} con ratio x-height ${candidate.xHeightRatio} para lectura fluida.`
      }
    };
  });

  return scored
    .sort((a, b) => b.rawScore - a.rawScore)
    .slice(0, 4)
    .map(entry => entry.recommendation);
}

// ============================================================================
// 7. MODELO MATEMÁTICO 5: FRECUENCIA ESPACIAL Y LEGIBILIDAD
// ============================================================================
/**
 * Valida la idoneidad psicofísica de una combinación de tamaño y peso de fuente.
 * 
 * Principio de Frecuencia Espacial:
 * - Glifos pequeños con trazos ultradelgados (Light 300) tienen frecuencias espaciales
 *   tan altas que la retina humana pierde agudeza de bordes en pantallas digitales.
 * - Glifos muy pequeños con trazos pesados (800+) empastan sus contraformas (el interior
 *   de las letras 'e', 'a', 'o'), reduciendo la velocidad de lectura un 20-35% (Adobe Research 2022).
 */
export function validateSpatialLegibility(
  fontSizePx: number,
  fontWeight: string | number,
  role?: string
): LegibilityEvaluation {
  const numericWeight = extractNumericWeight(fontWeight);
  const warnings: string[] = [];
  let score = 100;

  let spatialFrequencyLevel: LegibilityEvaluation['spatialFrequencyLevel'] = 'Media (Lectura estándar)';
  if (fontSizePx < 14) {
    spatialFrequencyLevel = 'Alta (Detalle fino)';
  } else if (fontSizePx >= 28) {
    spatialFrequencyLevel = 'Baja (Display robusto)';
  }

  // Regla 1: Trazo ultradelgado en alta frecuencia espacial
  if (fontSizePx < 16 && numericWeight < 400) {
    score -= 30;
    warnings.push(`Peso ligero (${numericWeight}) en ${fontSizePx}px: La frecuencia espacial es muy alta; el texto perderá contraste y provocará fatiga visual.`);
  }

  // Regla 2: Empastamiento de contraformas en micro-textos
  if (fontSizePx <= 12 && numericWeight >= 700) {
    score -= 25;
    warnings.push(`Peso pesado (${numericWeight}) en tamaño diminuto (${fontSizePx}px): Las aberturas internas de las letras se cerrarán, dificultando la lectura.`);
  }

  // Regla 3: Título gigante sin peso visual
  if (fontSizePx >= 36 && numericWeight < 400 && role?.toLowerCase().includes('h')) {
    score -= 15;
    warnings.push(`Titular grande (${fontSizePx}px) con peso Light (${numericWeight}): Falta de anclaje óptico para la jerarquía del layout.`);
  }

  // Regla 4: Tamaño por debajo del umbral físico de legibilidad (12px en sRGB)
  if (fontSizePx < 12) {
    score -= 35;
    warnings.push(`Tamaño crítico (${fontSizePx}px): Inferior al mínimo físico recomendado para interfaces (12px).`);
  }

  let recommendation: string | undefined;
  if (warnings.length > 0) {
    if (fontSizePx < 12) {
      recommendation = `Aumentar el tamaño a mínimo 12px (etiquetas puntuales) o 14px (lectura UI).`;
    } else if (fontSizePx < 16 && numericWeight < 400) {
      recommendation = `Subir el peso a Regular (400) o Medium (500) para garantizar solidez de trazo.`;
    } else if (fontSizePx <= 12 && numericWeight >= 700) {
      recommendation = `Reducir el peso a Semibold (600) o Regular (400).`;
    }
  }

  return {
    fontSizePx,
    fontWeight: numericWeight,
    isCompliant: score >= 75,
    score: Math.max(0, score),
    spatialFrequencyLevel,
    warnings,
    recommendation
  };
}

// ============================================================================
// 8. MODELO MATEMÁTICO 6: SCORE MULTIFACTORIAL DE JERARQUÍA EN GUI (0 - 100)
// ============================================================================
/**
 * Evalúa de forma holística la calidad estética y funcional del sistema tipográfico
 * según estándares modernos de interfaz (UI/UX Engineering):
 * 
 * 1. Progresión Geométrica y Weber-Fechner JND (Just Noticeable Difference >= 1.125)
 * 2. Conforme al Ritmo Vertical de 4px
 * 3. Salud del Interletrado Óptico
 * 4. Frecuencia Espacial y Legibilidad
 * 5. Armonía de Emparejamiento Tipográfico
 */
export function calculateGuiTypographyScore(
  items: TypographyItemLike[],
  primaryFont: string,
  secondaryFont: string,
  basePx = 16,
  options?: GuiScoreOptions
): TypographyHierarchyScore {
  if (!items || items.length === 0) {
    return {
      overallScore: 0,
      grade: 'D',
      gradeBadge: 'danger',
      metrics: {
        scaleProgressionScore: 0,
        baselineRhythmScore: 0,
        opticalTrackingHealth: 0,
        spatialLegibilityScore: 0,
        pairingHarmonyScore: 0
      },
      diagnostics: ['No hay estilos tipográficos configurados en el proyecto.'],
      actionableTips: ['Utiliza el generador de escala armónica para inicializar los estilos.']
    };
  }

  const diagnostics: string[] = [];
  const actionableTips: string[] = [];

  // Métrica 1: Progresión de Escala
  const sorted = [...items].sort((a, b) => b.tamano_px - a.tamano_px);
  const h1 = sorted.find(i => i.estilo.toUpperCase().includes('H1')) || sorted[0];
  const body = sorted.find(i => i.estilo.toUpperCase().includes('BODY') || i.estilo.toUpperCase().includes('CUERPO')) || sorted[Math.floor(sorted.length / 2)];

  const scaleRatio = h1 && body && body.tamano_px > 0 ? (h1.tamano_px / body.tamano_px) : 2.0;

  let scaleProgressionScore = 90;
  if (scaleRatio < 1.7) {
    scaleProgressionScore = 65;
    diagnostics.push(`Jerarquía moderada (Ratio H1/Body = ${scaleRatio.toFixed(2)}x): Adecuada para software denso, pero con poco impacto visual.`);
    actionableTips.push('Si buscas una interfaz más moderna o promocional, amplía la escala usando un ratio Major Third (1.250) o Perfect Fourth (1.333).');
  } else if (scaleRatio > 3.2) {
    scaleProgressionScore = 70;
    diagnostics.push(`Escala excesivamente pronunciada (${scaleRatio.toFixed(2)}x): Los titulares gigantes pueden romper contenedores en pantallas de laptops.`);
    actionableTips.push('Considera activar la tipografía fluida con clamp() para controlar el tamaño en pantallas compactas.');
  } else {
    scaleProgressionScore = 98;
    diagnostics.push(`Escala áurea equilibrada (${scaleRatio.toFixed(2)}x): Proporción óptima entre titulares y contenido.`);
  }

  // Métrica 2: Ritmo vertical en rejilla de 4px/8px (flexible para lectura editorial continua y modo fluido)
  const gridStep = options?.gridStep ?? 4;
  const archetype = options?.archetype;
  const includeFluid = options?.includeFluid ?? false;
  let baselineRhythmScore = 100;

  if (gridStep <= 0) {
    let ratioCompliantCount = 0;
    items.forEach(item => {
      const ratio = item.interlineado || 1.4;
      const reading = isContinuousReadingStyle(item);
      const ideal = 1.10 + (1.62 / Math.sqrt(Math.max(8, item.tamano_px)));
      const minHeading = Math.max(1.05, Number((ideal * 0.85).toFixed(2)));
      const maxHeading = Math.min(1.70, Number((ideal * 1.15).toFixed(2)));
      const ok = reading
        ? ratio >= 1.40 && ratio <= 1.78
        : item.tamano_px >= 24
          ? ratio >= minHeading && ratio <= maxHeading
          : ratio >= 1.20 && ratio <= 1.78;
      if (ok) {
        ratioCompliantCount++;
      }
    });
    baselineRhythmScore = Math.round((ratioCompliantCount / items.length) * 100);
    diagnostics.push('Modo Ratio Libre / Editorial: en lectura continua el ratio proporcional de interlineado prima sobre el redondeo estricto a 4px.');
    if (baselineRhythmScore < 80) {
      actionableTips.push('Ajusta el ratio de interlineado: usa 1.45–1.65 en lectura continua y 1.10–1.25 en titulares grandes.');
    }
  } else {
    let alignedToGridCount = 0;
    let relaxedEditorialCount = 0;
    items.forEach(item => {
      const lhPx = item.line_height_px || Math.round(item.tamano_px * item.interlineado);
      const isGridAligned = lhPx % gridStep === 0;
      const isReading = isContinuousReadingStyle(item);
      const hasHealthyReadingRatio = item.interlineado >= 1.45 && item.interlineado <= 1.75;
      const allowReadingRatio = isReading && hasHealthyReadingRatio && (archetype === 'editorial' || includeFluid);

      if (isGridAligned) {
        alignedToGridCount++;
      } else if (allowReadingRatio) {
        alignedToGridCount++;
        relaxedEditorialCount++;
      }
    });

    baselineRhythmScore = Math.round((alignedToGridCount / items.length) * 100);
    if (relaxedEditorialCount > 0 || archetype === 'editorial') {
      diagnostics.push(`En lectura editorial continua el ratio proporcional de interlineado importa más que el redondeo estricto a ${gridStep}px.`);
    }
    if (baselineRhythmScore < 80) {
      actionableTips.push(`${items.length - alignedToGridCount} estilos UI no son múltiplos de ${gridStep}px. Útil para alinear componentes, aunque en lectura editorial continua prima el ratio.`);
    }
  }

  // Métrica 3: Salud del Interletrado Óptico
  let trackingHealthScore = 95;
  const largeHeadersWithoutNegativeTracking = items.filter(
    i => i.tamano_px >= 28 && (i.letter_spacing === undefined || i.letter_spacing >= 0)
  );
  if (largeHeadersWithoutNegativeTracking.length > 0) {
    trackingHealthScore -= 20;
    actionableTips.push(`Los titulares grandes (${largeHeadersWithoutNegativeTracking.map(h => h.estilo).join(', ')}) se beneficiarían de tracking negativo (-0.02em a -0.03em) para compactar el ritmo.`);
  }

  // Métrica 4: Frecuencia espacial y legibilidad
  let legibilityTotal = 0;
  items.forEach(item => {
    const evalLeg = validateSpatialLegibility(item.tamano_px, item.peso, item.estilo);
    legibilityTotal += evalLeg.score;
    if (evalLeg.warnings.length > 0) {
      diagnostics.push(...evalLeg.warnings);
    }
  });
  const spatialLegibilityScore = Math.round(legibilityTotal / items.length);

  // Métrica 5: Armonía del emparejamiento tipográfico
  const pairingEval = evaluateFontPairing(primaryFont, secondaryFont);
  const pairingHarmonyScore = pairingEval.harmonyScore;

  // Ponderación global
  const overallScore = Math.round(
    scaleProgressionScore * 0.25 +
    baselineRhythmScore * 0.20 +
    trackingHealthScore * 0.15 +
    spatialLegibilityScore * 0.20 +
    pairingHarmonyScore * 0.20
  );

  let grade: TypographyHierarchyScore['grade'] = 'A';
  let gradeBadge: TypographyHierarchyScore['gradeBadge'] = 'success';

  if (overallScore >= 92) {
    grade = 'S';
    gradeBadge = 'primary';
  } else if (overallScore >= 82) {
    grade = 'A';
    gradeBadge = 'success';
  } else if (overallScore >= 70) {
    grade = 'B';
    gradeBadge = 'info';
  } else if (overallScore >= 58) {
    grade = 'C';
    gradeBadge = 'warning';
  } else {
    grade = 'D';
    gradeBadge = 'danger';
  }

  return {
    overallScore,
    grade,
    gradeBadge,
    metrics: {
      scaleProgressionScore,
      baselineRhythmScore,
      opticalTrackingHealth: trackingHealthScore,
      spatialLegibilityScore,
      pairingHarmonyScore
    },
    diagnostics,
    actionableTips
  };
}

// ============================================================================
// 9. MODELO MATEMÁTICO 7: GENERADOR DE ESCALA ARMÓNICA INTEGRADA
// ============================================================================
/**
 * Genera una escala tipográfica completa que une simultáneamente todos los modelos:
 * - Progresión geométrica modular
 * - Interlineado hiperbólico inverso alineado a la rejilla de 4px
 * - Tracking óptico adaptativo no lineal
 * - Escalado responsivo fluido opcional
 */
export function generateHarmonicScale(
  basePx = 16,
  ratio = 1.25,
  options?: HarmonicScaleOptions
): HarmonicScaleItem[] {
  const gridStep = options?.gridStep ?? 4;
  const density = options?.density ?? 'normal';
  const includeFluid = options?.includeFluid ?? true;
  const editorialPriority = Boolean(options?.editorialRatioPriority) || options?.archetype === 'editorial';

  const styleConfigs: Array<{
    estilo: string;
    step: number;
    peso: string;
    tipo_fuente: 'Principal' | 'Secundaria';
    roleDescription: string;
  }> = [
    { estilo: 'Display', step: 6, peso: 'Bold (700)', tipo_fuente: 'Principal', roleDescription: 'Héroe de portadas y métricas gigantes' },
    { estilo: 'H1', step: 5, peso: 'Bold (700)', tipo_fuente: 'Principal', roleDescription: 'Título principal de página o módulo' },
    { estilo: 'H2', step: 4, peso: 'Bold (700)', tipo_fuente: 'Principal', roleDescription: 'Secciones estructurales' },
    { estilo: 'H3', step: 3, peso: 'Semibold (600)', tipo_fuente: 'Principal', roleDescription: 'Subsecciones y títulos de tarjetas' },
    { estilo: 'H4', step: 2, peso: 'Semibold (600)', tipo_fuente: 'Principal', roleDescription: 'Encabezados de panel y diálogo' },
    { estilo: 'H5', step: 1, peso: 'Medium (500)', tipo_fuente: 'Principal', roleDescription: 'Subtítulos y agrupadores' },
    { estilo: 'Body', step: 0, peso: 'Regular (400)', tipo_fuente: 'Secundaria', roleDescription: 'Texto principal de párrafos y lectura' },
    { estilo: 'Small', step: -1, peso: 'Semibold (600)', tipo_fuente: 'Secundaria', roleDescription: 'Metadatos, etiquetas y texto UI legible' },
    { estilo: 'Micro', step: -2, peso: 'Semibold (600)', tipo_fuente: 'Secundaria', roleDescription: 'Badges compactos, timestamps y leyendas (uso puntual)' }
  ];

  return styleConfigs.map((cfg, index) => {
    const rawSize = basePx * Math.pow(ratio, cfg.step);
    let minFloor = 12;
    if (cfg.estilo === 'Small') {
      minFloor = Math.min(basePx, 14);
    } else if (cfg.estilo === 'Micro') {
      minFloor = Math.min(basePx, 12);
    }
    const tamano_px = Math.max(minFloor, Math.round(rawSize));

    // Para Small >= 15px, peso Regular 400 es suficientemente legible; en 14px se refuerza a Semibold 600 para mayor legibilidad
    const resolvedPeso = cfg.estilo === 'Small' && tamano_px >= 15 ? 'Regular (400)' : cfg.peso;

    const preferRatio = gridStep <= 0 || (
      editorialPriority &&
      isContinuousReadingStyle({ estilo: cfg.estilo, tamano_px, tipo_fuente: cfg.tipo_fuente })
    );
    const lhResult = calculateDynamicLineHeight(tamano_px, gridStep, density, {
      includeFluid,
      preferRatio
    });
    const trackingResult = calculateOpticalTracking(tamano_px, resolvedPeso);

    let fluidClamp: string | undefined;
    if (includeFluid) {
      // En móvil se usa un ratio más suave, manteniendo el umbral mínimo ergonómico
      const mobileRatio = 1.0 + (ratio - 1.0) * 0.65;
      const mobileFloor = cfg.estilo === 'Small' ? Math.min(basePx, 14) : 12;
      const mobileSize = Math.max(mobileFloor, Math.round(basePx * Math.pow(mobileRatio, cfg.step)));
      fluidClamp = calculateFluidTypography(mobileSize, tamano_px).clampCss;
    }

    return {
      estilo: cfg.estilo,
      step: cfg.step,
      tamano_px,
      peso: resolvedPeso,
      interlineado: lhResult.ratio,
      tipo_fuente: cfg.tipo_fuente,
      orden: index,
      letter_spacing: trackingResult.trackingEm,
      line_height_px: lhResult.snappedPx,
      trackingEm: trackingResult.trackingEm,
      trackingCss: trackingResult.cssValue,
      lineHeightPx: lhResult.snappedPx,
      lineHeightCss: lhResult.cssLineHeight,
      fluidClamp,
      roleDescription: cfg.roleDescription
    };
  });
}

// ============================================================================
// 10. GENERADOR DE DESIGN TOKENS (CSS VARS, TAILWIND, W3C DTCG JSON)
// ============================================================================
/**
 * Exporta el sistema tipográfico completo en formatos estándar listos
 * para producción en frameworks modernos (Angular, React, Tailwind, Figma Tokens).
 */
export function exportDesignTokens(
  items: TypographyItemLike[],
  primaryFont: string,
  secondaryFont: string,
  config?: DesignTokensOptions
): DesignTokensExport {
  const pFont = primaryFont || 'Inter';
  const sFont = secondaryFont || 'Inter';
  const hasAnyItemClamp = items.some(i => typeof (i as Partial<HarmonicScaleItem>).fluidClamp === 'string');
  const useFluid = config?.includeFluid !== undefined ? Boolean(config.includeFluid) : hasAnyItemClamp;
  const gridStep = config?.gridStep ?? 4;
  const basePx = config?.basePx && config.basePx > 0 ? config.basePx : 16;
  const scaleRatio = config?.ratio && config.ratio > 1 ? config.ratio : 1.25;

  const resolveLineHeightToken = (item: TypographyItemLike) => {
    const lhPx = item.line_height_px || Math.round(item.tamano_px * item.interlineado);
    const rawRatio = item.interlineado && item.interlineado > 0
      ? item.interlineado
      : lhPx / Math.max(1, item.tamano_px);
    const ratioNum = Number(rawRatio.toFixed(3));

    // Nunca exportar line-height en px fijos cuando se usa clamp() o modo ratio libre
    if (useFluid || gridStep <= 0) {
      return {
        isUnitless: true,
        cssValue: `${ratioNum}`,
        jsonValue: ratioNum as number | string,
        jsonType: 'number' as const,
        lhPx
      };
    }

    return {
      isUnitless: false,
      cssValue: `${lhPx}px`,
      jsonValue: `${lhPx}px` as number | string,
      jsonType: 'dimension' as const,
      lhPx
    };
  };

  // 1. CSS Custom Properties
  const cssLines: string[] = [
    ':root {',
    `  /* Familias Tipográficas */`,
    `  --font-family-heading: '${pFont}', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;`,
    `  --font-family-body: '${sFont}', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;`,
    ''
  ];

  items.forEach(item => {
    const key = item.estilo.toLowerCase().replace(/\s+/g, '-');
    const tracking = item.letter_spacing !== undefined
      ? `${item.letter_spacing}em`
      : calculateOpticalTracking(item.tamano_px, item.peso).cssValue;
    const lhToken = resolveLineHeightToken(item);
    const weightNum = extractNumericWeight(item.peso);
    const sizeCss = useFluid
      ? resolveItemFluidClamp(item, basePx, scaleRatio)
      : `${item.tamano_px}px`;

    cssLines.push(`  /* ${item.estilo} */`);
    cssLines.push(`  --text-${key}-size: ${sizeCss};`);
    if (useFluid) {
      cssLines.push(`  --text-${key}-size-desktop: ${item.tamano_px}px;`);
    }
    cssLines.push(`  --text-${key}-rem: ${(item.tamano_px / 16).toFixed(3)}rem;`);
    cssLines.push(`  --text-${key}-line-height: ${lhToken.cssValue};`);
    cssLines.push(`  --text-${key}-tracking: ${tracking};`);
    cssLines.push(`  --text-${key}-weight: ${weightNum};`);
    cssLines.push('');
  });

  cssLines.push('}');
  const cssVariables = cssLines.join('\n');

  // 2. Tailwind Config Snippet
  const tailwindFontSize: Record<string, any> = {};
  items.forEach(item => {
    const key = item.estilo.toLowerCase().replace(/\s+/g, '-');
    const tracking = item.letter_spacing !== undefined
      ? `${item.letter_spacing}em`
      : calculateOpticalTracking(item.tamano_px, item.peso).cssValue;
    const lhToken = resolveLineHeightToken(item);
    const tailwindSize = useFluid
      ? resolveItemFluidClamp(item, basePx, scaleRatio)
      : `${(item.tamano_px / 16).toFixed(3)}rem`;

    tailwindFontSize[key] = [
      tailwindSize,
      {
        lineHeight: lhToken.cssValue,
        letterSpacing: tracking,
        fontWeight: `${extractNumericWeight(item.peso)}`
      }
    ];
  });

  const tailwindConfig = {
    theme: {
      extend: {
        fontFamily: {
          heading: [`'${pFont}'`, 'sans-serif'],
          body: [`'${sFont}'`, 'sans-serif']
        },
        fontSize: tailwindFontSize
      }
    }
  };

  // 3. W3C Design Tokens Community Group JSON format
  const dtcgTokens: Record<string, any> = {
    typography: {
      fontFamily: {
        heading: { $value: pFont, $type: 'fontFamily' },
        body: { $value: sFont, $type: 'fontFamily' }
      }
    }
  };

  items.forEach(item => {
    const key = item.estilo.toLowerCase().replace(/\s+/g, '-');
    const lhToken = resolveLineHeightToken(item);
    const tracking = item.letter_spacing !== undefined
      ? `${item.letter_spacing}em`
      : calculateOpticalTracking(item.tamano_px, item.peso).cssValue;
    const dtcgSize = useFluid
      ? resolveItemFluidClamp(item, basePx, scaleRatio)
      : `${item.tamano_px}px`;

    dtcgTokens['typography'][key] = {
      fontSize: { $value: dtcgSize, $type: 'dimension' },
      lineHeight: { $value: lhToken.jsonValue, $type: lhToken.jsonType },
      fontWeight: { $value: extractNumericWeight(item.peso), $type: 'fontWeight' },
      letterSpacing: { $value: tracking, $type: 'dimension' }
    };
  });

  const w3cTokensJson = JSON.stringify(dtcgTokens, null, 2);

  return {
    cssVariables,
    tailwindConfig,
    w3cTokensJson
  };
}

// ============================================================================
// 11. UTILIDADES INTERNAS PURAS
// ============================================================================

export function extractNumericWeight(weightInput: string | number | undefined): number {
  if (typeof weightInput === 'number') {
    return weightInput;
  }
  if (!weightInput) return 400;

  const match = weightInput.match(/\b(100|200|300|400|500|600|700|800|900)\b/);
  if (match) {
    return parseInt(match[0], 10);
  }

  const lower = weightInput.toLowerCase();
  if (lower.includes('thin')) return 100;
  if (lower.includes('extralight') || lower.includes('ultra light')) return 200;
  if (lower.includes('light')) return 300;
  if (lower.includes('regular') || lower.includes('normal')) return 400;
  if (lower.includes('medium')) return 500;
  if (lower.includes('semibold') || lower.includes('semi bold')) return 600;
  if (lower.includes('bold')) return 700;
  if (lower.includes('extrabold') || lower.includes('heavy') || lower.includes('black')) return 800;

  return 400;
}

export const SYSTEM_WEB_SAFE_FONTS: readonly string[] = [
  'Arial',
  'Helvetica',
  'Verdana',
  'Tahoma',
  'Trebuchet MS',
  'Georgia',
  'Times New Roman',
  'Courier New',
  'Segoe UI'
];

const EXTRA_GOOGLE_FONTS: readonly string[] = [
  'Plus Jakarta Sans',
  'DM Sans',
  'JetBrains Mono',
  'Bebas Neue',
  'Source Sans 3',
  'Manrope',
  'IBM Plex Sans'
];

export type FontLoadState = 'idle' | 'loading' | 'loaded' | 'error';
export type ResolvedFontStatus = 'catalog' | 'google' | 'system' | 'loading' | 'not_found';

const googleFontStatusCache = new Map<string, FontLoadState>();
const googleFontListeners = new Map<string, Set<(status: FontLoadState) => void>>();

function notifyGoogleFontListeners(cacheKey: string, status: FontLoadState): void {
  googleFontStatusCache.set(cacheKey, status);
  const listeners = googleFontListeners.get(cacheKey);
  if (listeners) {
    listeners.forEach((cb) => cb(status));
    googleFontListeners.delete(cacheKey);
  }
}

export function getKnownFontCatalog(): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const name of [...Object.keys(FONT_MORPHOLOGY_CATALOG), ...EXTRA_GOOGLE_FONTS, ...SYSTEM_WEB_SAFE_FONTS]) {
    const key = name.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      result.push(name);
    }
  }
  return result;
}

export function isSystemFont(fontName?: string): boolean {
  if (!fontName || !fontName.trim()) return false;
  const clean = fontName.trim().replace(/\s+/g, ' ').toLowerCase();
  return SYSTEM_WEB_SAFE_FONTS.some((f) => f.toLowerCase() === clean);
}

export function isFontInMorphologyCatalog(fontName?: string): boolean {
  if (!fontName || !fontName.trim()) return false;
  const clean = fontName.trim().replace(/\s+/g, ' ').toLowerCase();
  return Object.keys(FONT_MORPHOLOGY_CATALOG).some((k) => k.toLowerCase() === clean);
}

function levenshteinDistance(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  const dp: number[] = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i++) {
    let prev = dp[0];
    dp[0] = i;
    for (let j = 1; j <= n; j++) {
      const temp = dp[j];
      dp[j] = a[i - 1] === b[j - 1] ? prev : 1 + Math.min(prev, dp[j], dp[j - 1]);
      prev = temp;
    }
  }
  return dp[n];
}

/**
 * Busca la fuente más cercana en el catálogo conocido cuando hay errores de escritura o espacios faltantes.
 */
export function findClosestFontMatch(fontName?: string): string | null {
  const clean = (fontName || '').trim().replace(/\s+/g, ' ');
  if (clean.length < 3) return null;

  const lower = clean.toLowerCase();
  const compact = lower.replace(/\s+/g, '');
  const catalog = getKnownFontCatalog();

  // Coincidencia exacta o sin espacios (ej. "opensans" -> "Open Sans")
  for (const candidate of catalog) {
    const candLower = candidate.toLowerCase();
    if (candLower === lower) return null; // Ya es exacta
    if (candLower.replace(/\s+/g, '') === compact) return candidate;
  }

  let bestMatch: string | null = null;
  let bestDist = Infinity;
  const maxAllowed = compact.length <= 5 ? 1 : compact.length <= 9 ? 2 : 3;

  for (const candidate of catalog) {
    const candCompact = candidate.toLowerCase().replace(/\s+/g, '');
    const dist = levenshteinDistance(compact, candCompact);
    if (dist <= maxAllowed && dist < bestDist) {
      bestDist = dist;
      bestMatch = candidate;
    }
  }
  return bestMatch;
}

/**
 * Normaliza espacios y capitalización si coincide con una fuente conocida (incluyendo sin espacios).
 */
export function normalizeFontInput(fontName?: string): string {
  const clean = (fontName || '').trim().replace(/\s+/g, ' ');
  if (!clean) return '';
  const lower = clean.toLowerCase();
  const compact = lower.replace(/\s+/g, '');
  const exact = getKnownFontCatalog().find(
    (f) => f.toLowerCase() === lower || f.toLowerCase().replace(/\s+/g, '') === compact
  );
  return exact || clean;
}

export function getFontProfile(fontName: string): FontMorphologyProfile {
  if (!fontName) {
    return FONT_MORPHOLOGY_CATALOG['Inter'];
  }
  const cleanName = fontName.trim();
  if (FONT_MORPHOLOGY_CATALOG[cleanName]) {
    return FONT_MORPHOLOGY_CATALOG[cleanName];
  }

  // Buscar coincidencia insensible a mayúsculas
  const matchKey = Object.keys(FONT_MORPHOLOGY_CATALOG).find(
    k => k.toLowerCase() === cleanName.toLowerCase()
  );
  if (matchKey) {
    return FONT_MORPHOLOGY_CATALOG[matchKey];
  }

  // Fallback analítico extendido para fuentes externas al catálogo
  if (/mono|code|courier|consolas|fira\s*code|jetbrains/i.test(cleanName)) {
    return {
      name: cleanName,
      category: 'Sans-Serif Neutra',
      serifness: 0.0,
      geometry: 0.65,
      decorativeness: 0.25,
      xHeightRatio: 0.72,
      strokeContrast: 1.0,
      primarySuitability: 'body',
      archetypes: ['tech', 'dashboard']
    };
  }

  if (/serif|georgia|times|garamond|baskerville|bodoni|didot/i.test(cleanName)) {
    return {
      name: cleanName,
      category: 'Serif',
      serifness: 0.9,
      geometry: 0.4,
      decorativeness: 0.3,
      xHeightRatio: 0.68,
      strokeContrast: 1.8,
      primarySuitability: 'both',
      archetypes: ['editorial']
    };
  }

  if (/slab|display|bebas|oswald|anton|impact/i.test(cleanName)) {
    return {
      name: cleanName,
      category: 'Display',
      serifness: 0.15,
      geometry: 0.7,
      decorativeness: 0.7,
      xHeightRatio: 0.74,
      strokeContrast: 1.3,
      primarySuitability: 'headings',
      archetypes: ['editorial', 'tech']
    };
  }

  if (/round|nunito|quicksand|comfortaa|fredoka|varela/i.test(cleanName)) {
    return {
      name: cleanName,
      category: 'Sans-Serif Geométrica',
      serifness: 0.0,
      geometry: 0.85,
      decorativeness: 0.35,
      xHeightRatio: 0.72,
      strokeContrast: 1.05,
      primarySuitability: 'both',
      archetypes: ['friendly']
    };
  }

  return {
    name: cleanName,
    category: 'Sans-Serif Neutra',
    serifness: 0.0,
    geometry: 0.5,
    decorativeness: 0.2,
    xHeightRatio: 0.70,
    strokeContrast: 1.1,
    primarySuitability: 'both',
    archetypes: ['saas']
  };
}

/**
 * Inyecta dinámicamente la hoja de estilo de Google Fonts en el <head> del documento
 * y registra su estado real de carga (evitando peticiones innecesarias para fuentes del sistema).
 */
export function loadGoogleFont(
  fontFamily: string,
  onStatusChange?: (status: FontLoadState) => void
): void {
  const clean = (fontFamily || '').trim().replace(/\s+/g, ' ');
  if (!clean || typeof document === 'undefined') return;

  if (isSystemFont(clean)) {
    googleFontStatusCache.set(clean.toLowerCase(), 'loaded');
    onStatusChange?.('loaded');
    return;
  }

  const cacheKey = clean.toLowerCase();
  const cached = googleFontStatusCache.get(cacheKey);
  if (cached === 'loaded' || cached === 'error') {
    onStatusChange?.(cached);
    return;
  }

  if (onStatusChange) {
    let listeners = googleFontListeners.get(cacheKey);
    if (!listeners) {
      listeners = new Set();
      googleFontListeners.set(cacheKey, listeners);
    }
    listeners.add(onStatusChange);
  }

  const fontNameFormatted = clean.replace(/\s+/g, '+');
  const linkId = `google-font-${fontNameFormatted.toLowerCase()}`;
  let link = document.getElementById(linkId) as HTMLLinkElement | null;

  if (!link) {
    googleFontStatusCache.set(cacheKey, 'loading');
    link = document.createElement('link');
    link.id = linkId;
    link.rel = 'stylesheet';
    link.href = `https://fonts.googleapis.com/css2?family=${fontNameFormatted}:wght@300;400;500;600;700;800&display=swap`;
    link.addEventListener('load', () => notifyGoogleFontListeners(cacheKey, 'loaded'));
    link.addEventListener('error', () => notifyGoogleFontListeners(cacheKey, 'error'));
    document.head.appendChild(link);
  } else if (!cached || cached === 'idle') {
    if (link.sheet) {
      notifyGoogleFontListeners(cacheKey, 'loaded');
    } else {
      googleFontStatusCache.set(cacheKey, 'loading');
      link.addEventListener('load', () => notifyGoogleFontListeners(cacheKey, 'loaded'));
      link.addEventListener('error', () => notifyGoogleFontListeners(cacheKey, 'error'));
    }
  }
}

export function getGoogleFontLoadState(fontFamily?: string): FontLoadState {
  const clean = (fontFamily || '').trim().replace(/\s+/g, ' ').toLowerCase();
  if (!clean) return 'idle';
  return googleFontStatusCache.get(clean) || 'idle';
}

export function isFontAvailableLocally(fontFamily?: string): boolean {
  const clean = (fontFamily || '').trim().replace(/\s+/g, ' ');
  if (!clean || typeof document === 'undefined') return false;

  // 1. Verificar si existe un @font-face cargado explícitamente con ese nombre
  if (document.fonts && typeof (document.fonts as any)[Symbol.iterator] === 'function') {
    for (const face of Array.from(document.fonts)) {
      const faceFamily = (face.family || '').replace(/^['"]|['"]$/g, '').trim().toLowerCase();
      if (faceFamily === clean.toLowerCase() && face.status === 'loaded') {
        return true;
      }
    }
  }

  // 2. Medición real en Canvas comparando contra fuentes genéricas del sistema
  // (document.fonts.check() devuelve true para cualquier fuente sin @font-face)
  try {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) return false;

    const sampleText = 'mmmmmmmmmmlli1234567890WwQq@';
    const sanitized = clean.replace(/["\\]/g, '');
    const baseFallbacks = ['monospace', 'sans-serif', 'serif'];

    for (const base of baseFallbacks) {
      ctx.font = `72px ${base}`;
      const baseWidth = ctx.measureText(sampleText).width;
      ctx.font = `72px "${sanitized}", ${base}`;
      const testWidth = ctx.measureText(sampleText).width;
      if (testWidth !== baseWidth) {
        return true;
      }
    }
    return false;
  } catch {
    return false;
  }
}

export function resolveFontStatus(fontFamily?: string): {
  status: ResolvedFontStatus;
  suggestion: string | null;
} {
  const clean = (fontFamily || '').trim().replace(/\s+/g, ' ');
  if (!clean) return { status: 'not_found', suggestion: null };
  if (isFontInMorphologyCatalog(clean)) return { status: 'catalog', suggestion: null };
  if (isSystemFont(clean)) return { status: 'system', suggestion: null };

  const loadState = getGoogleFontLoadState(clean);
  if (loadState === 'loaded') return { status: 'google', suggestion: null };
  if (loadState === 'loading') return { status: 'loading', suggestion: null };
  if (loadState === 'error') {
    if (isFontAvailableLocally(clean)) return { status: 'system', suggestion: null };
    return { status: 'not_found', suggestion: findClosestFontMatch(clean) };
  }

  return { status: 'loading', suggestion: findClosestFontMatch(clean) };
}

export function ensureGoogleFontsLoaded(fonts: (string | undefined | null)[]): void {
  fonts.forEach(f => {
    if (f) loadGoogleFont(f);
  });
}

