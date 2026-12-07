import { Component, Input, Output, EventEmitter, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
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

  private router = inject(Router);
  private route = inject(ActivatedRoute);

  /** Navega de regreso a la vista principal de evaluación de la Fase 5. */
  goBack(): void {
    const id = this.project?.id || this.route.snapshot.paramMap.get('id') || this.route.parent?.snapshot.paramMap.get('id');
    if (id) {
      this.router.navigate(['/framework/projects', id, 'evaluacion']);
    } else {
      this.router.navigate(['../'], { relativeTo: this.route });
    }
  }
}

