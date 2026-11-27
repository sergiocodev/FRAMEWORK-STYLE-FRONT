import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { EvaluacionEsteticaResponse } from '../../../../../models/assessment.model';

@Component({
  selector: 'app-assessment-hero',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './assessment-hero.component.html',
  styleUrls: ['./assessment-hero.component.scss']
})
export class AssessmentHeroComponent {
  @Input() assessment: EvaluacionEsteticaResponse | null = null;
  @Input() criticalFindingsCount: number = 0;
  @Input() gestaltCompliancePercent: number = 0;
  @Input() gestaltCompletedCount: number = 0;
  @Input() gestaltValidCount: number = 0;
  @Input() visawiPercent: number = 0;
  @Input() averageVisawi: number = 0;
  @Input() resolvedFindingsPercent: number = 0;
  @Input() resolvedFindingsCount: number = 0;
}

