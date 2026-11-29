import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { VisawiEncuestaResponse } from '../../../../../../../models/assessment.model';
import { getMetricLevel } from '../visawi-data.constants';

@Component({
  selector: 'app-visawi-history-table',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './visawi-history-table.component.html',
  styleUrls: ['./visawi-history-table.component.scss']
})
export class VisawiHistoryTableComponent {
  @Input() encuestas: VisawiEncuestaResponse[] = [];
  @Input() isDeletingSurveyId: number | null = null;

  @Output() copyUrl = new EventEmitter<void>();
  @Output() openSurvey = new EventEmitter<void>();
  @Output() viewDetails = new EventEmitter<VisawiEncuestaResponse>();
  @Output() deleteSurvey = new EventEmitter<{ id: number; event: MouseEvent }>();

  getMetricLevel(score: number) {
    return getMetricLevel(score);
  }

  onDelete(id: number, event: MouseEvent): void {
    event.stopPropagation();
    this.deleteSurvey.emit({ id, event });
  }
}
