import { VisawiQuestionnaireItem } from '../../../../../../models/assessment.model';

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
    itemsCount: 2
  },
  {
    name: 'Claridad',
    descripcion: 'Grado en el que el diseño se comprende de inmediato, transmite profesionalismo y orden estructurado.',
    itemsCount: 4
  },
  {
    name: 'Diversidad',
    descripcion: 'Variedad, agilidad visual, creatividad y dinamismo que mantienen cautivo el interés del usuario.',
    itemsCount: 5
  },
  {
    name: 'Armonía',
    descripcion: 'Cohesión estética global, balance equilibrado y compatibilidad cromática de todos los componentes.',
    itemsCount: 7
  }
];

export const VISAWI_OFFICIAL_ITEMS: VisawiQuestionnaireItem[] = [
  { id: 1, dimension: 'Simplicidad', pregunta: 'La disposición parece demasiado densa.', inverso: true },
  { id: 2, dimension: 'Simplicidad', pregunta: 'La disposición parece bien estructurada.', inverso: false },
  { id: 3, dimension: 'Claridad', pregunta: 'La disposición es fácil de entender.', inverso: false },
  { id: 4, dimension: 'Claridad', pregunta: 'El diseño del sitio carece de un concepto.', inverso: true },
  { id: 5, dimension: 'Claridad', pregunta: 'La disposición parece diseñada de forma profesional.', inverso: false },
  { id: 6, dimension: 'Claridad', pregunta: 'La disposición no está actualizada.', inverso: true },
  { id: 7, dimension: 'Diversidad', pregunta: 'El diseño resulta poco interesante.', inverso: true },
  { id: 8, dimension: 'Diversidad', pregunta: 'La disposición es ingeniosa.', inverso: false },
  { id: 9, dimension: 'Diversidad', pregunta: 'El diseño parece carecer de inspiración.', inverso: true },
  { id: 10, dimension: 'Diversidad', pregunta: 'La disposición resulta dinámica.', inverso: false },
  { id: 11, dimension: 'Diversidad', pregunta: 'La disposición presenta una variedad agradable.', inverso: false },
  { id: 12, dimension: 'Armonía', pregunta: 'El sitio parece desigual.', inverso: true },
  { id: 13, dimension: 'Armonía', pregunta: 'En este sitio, todos los elementos encajan bien entre sí.', inverso: false },
  { id: 14, dimension: 'Armonía', pregunta: 'El sitio está diseñado con esmero.', inverso: false },
  { id: 15, dimension: 'Armonía', pregunta: 'La composición cromática es atractiva.', inverso: false },
  { id: 16, dimension: 'Armonía', pregunta: 'Los colores no combinan.', inverso: true },
  { id: 17, dimension: 'Armonía', pregunta: 'La elección de los colores está mal ejecutada.', inverso: true },
  { id: 18, dimension: 'Armonía', pregunta: 'Los colores resultan atractivos.', inverso: false }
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
