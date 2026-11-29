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
}
