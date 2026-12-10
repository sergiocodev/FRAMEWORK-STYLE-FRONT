import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { EvaluacionEsteticaResponse } from '../../../../../../../models/assessment.model';
import { getMetricLevel, VISAWI_POSITIVE_THRESHOLD } from '../visawi-data.constants';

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

  readonly positiveThreshold = VISAWI_POSITIVE_THRESHOLD;

  getMetricLevel(score: number) {
    return getMetricLevel(score);
  }
}
