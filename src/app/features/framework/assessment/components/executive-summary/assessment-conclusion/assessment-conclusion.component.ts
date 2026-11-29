import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { EvaluacionEsteticaResponse } from '../../../../../../models/assessment.model';

@Component({
  selector: 'app-assessment-conclusion',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './assessment-conclusion.component.html',
  styleUrls: ['./assessment-conclusion.component.scss']
})
export class AssessmentConclusionComponent {
  @Input() assessment: EvaluacionEsteticaResponse | null = null;
  @Input() project: any = null;
  @Input() criticalFindingsCount: number = 0;
  @Input() isFinalizingProject: boolean = false;

  @Output() finalizeProject = new EventEmitter<void>();
}

