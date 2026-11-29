import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { EvaluacionEsteticaResponse } from '../../../../../../../models/assessment.model';
import { getMetricLevel } from '../visawi-data.constants';

@Component({
  selector: 'app-visawi-overview-strip',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './visawi-overview-strip.component.html',
  styleUrls: ['./visawi-overview-strip.component.scss']
})
export class VisawiOverviewStripComponent {
  @Input() assessment: EvaluacionEsteticaResponse | null = null;
  @Input() averageVisawi: number = 0;
  @Input() averageBenchmark: number = 6.0;

  @Output() openSurvey = new EventEmitter<void>();
  @Output() openGoals = new EventEmitter<void>();

  getMetricLevel(score: number) {
    return getMetricLevel(score);
  }
}
