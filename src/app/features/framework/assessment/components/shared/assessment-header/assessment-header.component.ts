import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { EvaluacionEsteticaResponse } from '../../../../../../models/assessment.model';

@Component({
  selector: 'app-assessment-header',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './assessment-header.component.html',
  styleUrls: ['./assessment-header.component.scss']
})
export class AssessmentHeaderComponent {
  @Input() project: any = null;
  @Input() phases: any[] = [];
  @Input() assessment: EvaluacionEsteticaResponse | null = null;
  @Input() showFinalizeButton: boolean = false;
  @Input() isFinalizingProject: boolean = false;

  @Output() exportReport = new EventEmitter<void>();
  @Output() finalizePhase = new EventEmitter<void>();
}

