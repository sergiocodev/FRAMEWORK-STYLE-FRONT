import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ChecklistItem, SubcriterioItem, HeuristicState, PantallaFase4Item } from '../../../../../../../models/assessment.model';

@Component({
  selector: 'app-heuristic-principles-evaluator',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './heuristic-principles-evaluator.component.html',
  styleUrls: ['./heuristic-principles-evaluator.component.scss']
})
export class HeuristicPrinciplesEvaluatorComponent {
  @Input() checklistItems: ChecklistItem[] = [];
  @Input() activeHeuristicIndex: number = 0;
  @Input() activeHeuristicItem: ChecklistItem | null = null;
  @Input() activeScreen: PantallaFase4Item | null = null;
  @Input() selectedScreenFilter: number | 'todas' = 'todas';
  @Input() expandedHeuristicIds: Set<string> = new Set<string>();
  @Input() editingObservacionId: string | null = null;
  @Input() tempObservacionText: string = '';

  @Output() setActiveHeuristicIndex = new EventEmitter<number>();
  @Output() prevHeuristic = new EventEmitter<void>();
  @Output() nextHeuristic = new EventEmitter<void>();
  @Output() setHeuristicState = new EventEmitter<{ item: ChecklistItem; state: HeuristicState; event?: MouseEvent }>();
  @Output() toggleHeuristicAccordion = new EventEmitter<{ id: string; event?: MouseEvent }>();
  @Output() toggleSubcriterio = new EventEmitter<{ item: ChecklistItem; sub: SubcriterioItem; event?: MouseEvent }>();
  @Output() startEditObservacion = new EventEmitter<{ item: ChecklistItem; event?: MouseEvent }>();
  @Output() cancelEditObservacion = new EventEmitter<MouseEvent | undefined>();
  @Output() saveHeuristicObservacion = new EventEmitter<{ item: ChecklistItem; text: string; event?: MouseEvent }>();
  @Output() convertHeuristicToFinding = new EventEmitter<{ item: ChecklistItem; event?: MouseEvent }>();
  @Output() tempObservacionTextChange = new EventEmitter<string>();

  isHeuristicExpanded(id: string): boolean {
    return this.expandedHeuristicIds.has(id);
  }

  onTextChange(val: string): void {
    this.tempObservacionText = val;
    this.tempObservacionTextChange.emit(val);
  }
}
