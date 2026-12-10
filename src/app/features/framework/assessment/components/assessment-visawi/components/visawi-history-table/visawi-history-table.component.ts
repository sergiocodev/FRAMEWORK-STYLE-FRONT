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

  private readonly aliasDescriptors = [
    'Prisma', 'Cobalto', 'Ámbar', 'Vector', 'Cuarzo', 'Índigo',
    'Grafito', 'Zafiro', 'Trazo', 'Vértice', 'Titanio', 'Boreal', 'Matiz'
  ];

  getAnonymousAlias(id: number): string {
    const code = String(id).padStart(2, '0');
    const descriptor = this.aliasDescriptors[(id * 7) % this.aliasDescriptors.length];
    return `Evaluador E-${code} · ${descriptor}`;
  }

  getMetricLevel(score: number) {
    return getMetricLevel(score);
  }

  onDelete(id: number, event: MouseEvent): void {
    event.stopPropagation();
    this.deleteSurvey.emit({ id, event });
  }
}
