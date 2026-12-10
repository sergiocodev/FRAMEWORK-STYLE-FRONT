import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { EvaluacionEsteticaResponse } from '../../../../../../../models/assessment.model';
import { getMetricLevel } from '../visawi-data.constants';

@Component({
  selector: 'app-visawi-subscales-card',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './visawi-subscales-card.component.html',
  styleUrls: ['./visawi-subscales-card.component.scss']
})
export class VisawiSubscalesCardComponent {
  @Input() assessment: EvaluacionEsteticaResponse | null = null;

  @Output() convertToFinding = new EventEmitter<{ dimension: string; puntaje: number; recommendation: string }>();

  getMetricLevel(score: number) {
    return getMetricLevel(score);
  }

  onConvertFinding(dim: string, puntaje: number, reactivo?: string, event?: MouseEvent): void {
    if (event) event.stopPropagation();
    this.convertToFinding.emit({
      dimension: dim,
      puntaje: puntaje,
      recommendation: reactivo || 'Revisar subescala'
    });
  }
}
