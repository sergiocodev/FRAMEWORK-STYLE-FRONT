import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HeuristicScore } from '../../../../../../../models/gestalt-tda.model';

@Component({
  selector: 'app-topology-heuristics-grid',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './topology-heuristics-grid.component.html',
  styleUrls: ['./topology-heuristics-grid.component.scss']
})
export class TopologyHeuristicsGridComponent {
  @Input() heuristics: HeuristicScore[] = [];

  private readonly DEFINITIONS: Record<string, string> = {
    c1: 'Los elementos cercanos entre sí se perciben como un mismo grupo; los no relacionados deben quedar separados.',
    c2: 'Los elementos con la misma función comparten color, tamaño o forma para reconocerse como conjunto.',
    c3: 'Los elementos alineados guían la vista en una dirección fluida sin saltos ni desalineaciones bruscas.',
    c4: 'Las tarjetas, bordes y contenedores delimitan regiones completas y cerradas en la interfaz.',
    c5: 'Las formas principales destacan con claridad sobre el fondo y el ruido visual secundario (Prägnanz).'
  };

  private readonly CALCULATIONS: Record<string, string> = {
    c1: 'Separación de grupos espaciales (0-PD) mediante Silhouette Score.',
    c2: 'Agrupación conjunta de posición, color y área en R^4 (Silhouette aumentado).',
    c3: 'Proporción de pares vecinos alineados con desviación angular <= 25°.',
    c4: 'Cantidad de ciclos topológicos cerrados (1-PD / H1) respecto a los componentes.',
    c5: 'Porcentaje de persistencia significativa (H0) concentrada en formas dominantes.'
  };

  getDefinition(id: string): string {
    return this.DEFINITIONS[id] || '';
  }

  getCalculationInfo(id: string): string {
    return this.CALCULATIONS[id] || '';
  }

  getEstadoLabel(estado: string): string {
    if (estado === 'cumple') return 'Cumple';
    if (estado === 'parcial') return 'Parcial';
    return 'No cumple';
  }
}
