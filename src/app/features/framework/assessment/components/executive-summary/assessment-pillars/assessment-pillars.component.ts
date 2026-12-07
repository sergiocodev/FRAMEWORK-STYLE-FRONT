import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-assessment-pillars',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './assessment-pillars.component.html',
  styleUrls: ['./assessment-pillars.component.scss']
})
export class AssessmentPillarsComponent {
  @Input() projectId: number = 1;
  @Input() gestaltCompliancePercent: number = 0;
  @Input() gestaltCompletedCount: number = 0;
  @Input() gestaltPartialCount: number = 0;
  @Input() gestaltFailedCount: number = 0;
  @Input() averageVisawi: number = 0;
  @Input() respuestasVisawi: number = 0;
  @Input() tdaScoreGlobal: number = 0;
  @Input() tdaCohesionLevel: string = '';
  @Input() calistaScoreGlobal: number = 0;
  @Input() calistaCategoria: string = 'Pendiente';
  @Input() calistaEvaluadasCount: number = 0;
  @Input() calistaPendientesCount: number = 0;
}
