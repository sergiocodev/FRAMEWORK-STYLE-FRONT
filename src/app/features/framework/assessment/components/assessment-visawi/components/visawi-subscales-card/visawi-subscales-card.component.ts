import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { EvaluacionEsteticaResponse, VisawiQuestionnaireItem } from '../../../../../../../models/assessment.model';
import { getMetricLevel, VISAWI_OFFICIAL_ITEMS } from '../visawi-data.constants';

@Component({
  selector: 'app-visawi-subscales-card',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './visawi-subscales-card.component.html',
  styleUrls: ['./visawi-subscales-card.component.scss']
})
export class VisawiSubscalesCardComponent {
  @Input() assessment: EvaluacionEsteticaResponse | null = null;
  @Input() isVisawiQuestionsOpen: boolean = false;

  @Output() toggleQuestions = new EventEmitter<void>();
  @Output() convertToFinding = new EventEmitter<{ dimension: string; puntaje: number; recommendation: string }>();

  readonly visawiOfficialItems: VisawiQuestionnaireItem[] = VISAWI_OFFICIAL_ITEMS;

  getMetricLevel(score: number) {
    return getMetricLevel(score);
  }

  getItemsByDimension(dim: string): VisawiQuestionnaireItem[] {
    return this.visawiOfficialItems.filter(i => i.dimension.toLowerCase() === dim.toLowerCase());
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
