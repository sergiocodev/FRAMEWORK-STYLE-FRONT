import { VisawiQuestionnaireItem } from '../../../../../../models/assessment.model';

/** Umbral de valoración estética positiva en la escala Likert 1–7 de VisAWI (4.0 es punto neutro). */
export const VISAWI_POSITIVE_THRESHOLD = 4.5;

export interface VisawiDimensionInfo {
  name: string;
  descripcion: string;
  itemsCount: number;
}

export interface LikertOption {
  value: number;
  label: string;
  short: string;
}

export const VISAWI_DIMENSIONS: VisawiDimensionInfo[] = [
  {
    name: 'Simplicidad',
    descripcion: 'Facilidad de uso, claridad en la jerarquía y ausencia de elementos superfluos que saturen la percepción.',
    itemsCount: 5
  },
  {
    name: 'Diversidad',
    descripcion: 'Variedad, agilidad visual, creatividad y dinamismo que mantienen cautivo el interés del usuario.',
    itemsCount: 5
  },
  {
    name: 'Colorido',
    descripcion: 'Atractivo, combinación armónica y ejecución cromática de todos los componentes visuales.',
    itemsCount: 4
  },
  {
    name: 'Artesanía',
    descripcion: 'Cuidado en el diseño, profesionalismo, actualidad y coherencia conceptual de la interfaz.',
    itemsCount: 4
  }
];

export const VISAWI_OFFICIAL_ITEMS: VisawiQuestionnaireItem[] = [
  { id: 1, dimension: 'Simplicidad', pregunta: 'La disposición parece demasiado densa.', inverso: true },
  { id: 2, dimension: 'Simplicidad', pregunta: 'La disposición parece bien estructurada.', inverso: false },
  { id: 3, dimension: 'Simplicidad', pregunta: 'La disposición es fácil de entender.', inverso: false },
  { id: 4, dimension: 'Artesanía', pregunta: 'El diseño del sitio carece de un concepto.', inverso: true },
  { id: 5, dimension: 'Artesanía', pregunta: 'La disposición parece diseñada de forma profesional.', inverso: false },
  { id: 6, dimension: 'Artesanía', pregunta: 'La disposición no está actualizada.', inverso: true },
  { id: 7, dimension: 'Diversidad', pregunta: 'El diseño resulta poco interesante.', inverso: true },
  { id: 8, dimension: 'Diversidad', pregunta: 'La disposición es ingeniosa.', inverso: false },
  { id: 9, dimension: 'Diversidad', pregunta: 'El diseño parece carecer de inspiración.', inverso: true },
  { id: 10, dimension: 'Diversidad', pregunta: 'La disposición resulta dinámica.', inverso: false },
  { id: 11, dimension: 'Diversidad', pregunta: 'La disposición presenta una variedad agradable.', inverso: false },
  { id: 12, dimension: 'Simplicidad', pregunta: 'El sitio parece desigual.', inverso: true },
  { id: 13, dimension: 'Simplicidad', pregunta: 'En este sitio, todos los elementos encajan bien entre sí.', inverso: false },
  { id: 14, dimension: 'Artesanía', pregunta: 'El sitio está diseñado con esmero.', inverso: false },
  { id: 15, dimension: 'Colorido', pregunta: 'La composición cromática es atractiva.', inverso: false },
  { id: 16, dimension: 'Colorido', pregunta: 'Los colores no combinan.', inverso: true },
  { id: 17, dimension: 'Colorido', pregunta: 'La elección de los colores está mal ejecutada.', inverso: true },
  { id: 18, dimension: 'Colorido', pregunta: 'Los colores resultan atractivos.', inverso: false }
];

export const LIKERT_SCALE_7: LikertOption[] = [
  { value: 1, label: 'Totalmente en desacuerdo', short: 'Totalmente en desacuerdo' },
  { value: 2, label: 'En desacuerdo', short: 'En desacuerdo' },
  { value: 3, label: 'Ligeramente en desacuerdo', short: 'Ligeramente en desacuerdo' },
  { value: 4, label: 'Ni de acuerdo ni en desacuerdo', short: 'Ni de acuerdo ni en desacuerdo' },
  { value: 5, label: 'Ligeramente de acuerdo', short: 'Ligeramente de acuerdo' },
  { value: 6, label: 'De acuerdo', short: 'De acuerdo' },
  { value: 7, label: 'Totalmente de acuerdo', short: 'Totalmente de acuerdo' }
];

export function getMetricLevel(score: number): { label: string; badgeClass: string; barClass: string } {
  if (score >= 6.0) return { label: 'Sobresaliente', badgeClass: 'bg-success text-white', barClass: 'bg-success' };
  if (score >= 5.0) return { label: 'Bueno', badgeClass: 'bg-primary text-white', barClass: 'bg-primary' };
  if (score >= 4.0) return { label: 'Aceptable', badgeClass: 'bg-warning text-dark', barClass: 'bg-warning' };
  return { label: 'Deficiente', badgeClass: 'bg-danger text-white', barClass: 'bg-danger' };
}
