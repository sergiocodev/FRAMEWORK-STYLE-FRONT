import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Hallazgo } from '../../../../../../models/assessment.model';

@Component({
  selector: 'app-assessment-findings',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './assessment-findings.component.html',
  styleUrls: ['./assessment-findings.component.scss']
})
export class AssessmentFindingsComponent {
  @Input() findings: Hallazgo[] = [];
  @Input() totalFindingsCount: number = 0;
  @Input() criticalFindingsCount: number = 0;
  @Input() pendingFindingsCount: number = 0;
  @Input() resolvedFindingsCount: number = 0;
  @Input() activeActionRowId: number | null = null;
  @Input() findingsFilter: 'todos' | 'criticos' | 'pendientes' | 'resueltos' = 'todos';
  @Input() searchTerm: string = '';

  @Output() findingsFilterChange = new EventEmitter<'todos' | 'criticos' | 'pendientes' | 'resueltos'>();
  @Output() searchTermChange = new EventEmitter<string>();
  @Output() openAddFinding = new EventEmitter<void>();
  @Output() openEditFinding = new EventEmitter<Hallazgo>();
  @Output() toggleResolved = new EventEmitter<Hallazgo>();
  @Output() deleteFinding = new EventEmitter<number>();
  @Output() toggleActionMenu = new EventEmitter<{ findingId: number; event: MouseEvent }>();

  onFilter(filter: 'todos' | 'criticos' | 'pendientes' | 'resueltos') {
    this.findingsFilter = filter;
    this.findingsFilterChange.emit(filter);
  }

  onSearch(term: string) {
    this.searchTerm = term;
    this.searchTermChange.emit(term);
  }

  onToggleResolved(h: Hallazgo, event: MouseEvent) {
    event.stopPropagation();
    this.toggleResolved.emit(h);
  }

  onActionMenu(findingId: number, event: MouseEvent) {
    event.stopPropagation();
    this.toggleActionMenu.emit({ findingId, event });
  }
}

export * from './finding-add-modal/finding-add-modal.component';
export * from './finding-edit-modal/finding-edit-modal.component';


