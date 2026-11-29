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
    itemsCount: 5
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
    itemsCount: 4
  }
];

export const VISAWI_OFFICIAL_ITEMS: VisawiQuestionnaireItem[] = [
  { id: 1, dimension: 'Simplicidad', pregunta: '¿Sientes que la pantalla está sobrecargada o tiene demasiados elementos juntos?', inverso: true },
  { id: 2, dimension: 'Simplicidad', pregunta: '¿Es fácil entender cómo está organizada la interfaz a simple vista?', inverso: false },
  { id: 3, dimension: 'Simplicidad', pregunta: '¿Los elementos de la pantalla se ven bien ordenados y con una estructura clara?', inverso: false },
  { id: 4, dimension: 'Simplicidad', pregunta: '¿La interfaz se percibe desarticulada o con partes que parecen puestas al azar?', inverso: true },
  { id: 5, dimension: 'Simplicidad', pregunta: '¿Sientes que todos los elementos visuales guardan coherencia y encajan bien entre sí?', inverso: false },
  { id: 6, dimension: 'Claridad', pregunta: '¿El diseño de la interfaz transmite una apariencia profesional?', inverso: false },
  { id: 7, dimension: 'Claridad', pregunta: '¿El diseño visual se siente anticuado o desactualizado?', inverso: true },
  { id: 8, dimension: 'Claridad', pregunta: '¿Se nota dedicación y cuidado en los detalles del diseño de la interfaz?', inverso: false },
  { id: 9, dimension: 'Claridad', pregunta: '¿Parece que al diseño le falta una idea clara o una línea visual definida?', inverso: true },
  { id: 10, dimension: 'Diversidad', pregunta: '¿El diseño visual te resulta aburrido o poco llamativo?', inverso: true },
  { id: 11, dimension: 'Diversidad', pregunta: '¿La distribución y el diseño de la interfaz muestran creatividad y originalidad?', inverso: false },
  { id: 12, dimension: 'Diversidad', pregunta: '¿El diseño parece monótono o falto de creatividad?', inverso: true },
  { id: 13, dimension: 'Diversidad', pregunta: '¿El diseño de la pantalla transmite dinamismo y agilidad visual?', inverso: false },
  { id: 14, dimension: 'Diversidad', pregunta: '¿La interfaz ofrece una variedad visual agradable sin volverse repetitiva?', inverso: false },
  { id: 15, dimension: 'Armonía', pregunta: '¿La combinación general de colores de la interfaz te resulta atractiva?', inverso: false },
  { id: 16, dimension: 'Armonía', pregunta: '¿Consideras que los colores utilizados chocan entre sí o no combinan?', inverso: true },
  { id: 17, dimension: 'Armonía', pregunta: '¿Sientes que la elección de colores fue desacertada o poco adecuada?', inverso: true },
  { id: 18, dimension: 'Armonía', pregunta: '¿Los colores empleados en la interfaz son agradables a la vista?', inverso: false }
];

export const LIKERT_SCALE_7: LikertOption[] = [
  { value: 1, label: 'Totalmente en desacuerdo', short: 'Totalmente en desacuerdo' },
  { value: 2, label: 'En desacuerdo', short: 'En desacuerdo' },
  { value: 3, label: 'Ligeramente en desacuerdo', short: 'Ligeramente en desacuerdo' },
  { value: 4, label: 'Neutral', short: 'Neutral' },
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
