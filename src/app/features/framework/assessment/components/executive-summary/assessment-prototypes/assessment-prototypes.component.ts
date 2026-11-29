import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PantallaFase4Item } from '../../../../../../models/assessment.model';
import { environment } from '../../../../../../../environments/environment';

@Component({
  selector: 'app-assessment-prototypes',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './assessment-prototypes.component.html',
  styleUrls: ['./assessment-prototypes.component.scss']
})
export class AssessmentPrototypesComponent {
  @Input() pantallasFase4: PantallaFase4Item[] = [];
  @Input() selectedScreenFilter: number | 'todas' = 'todas';

  @Output() inspectScreen = new EventEmitter<PantallaFase4Item>();
  @Output() filterByScreen = new EventEmitter<number | 'todas'>();

  getImageUrl(path?: string): string {
    if (!path) return '';
    if (path.startsWith('http://') || path.startsWith('https://')) return path;
    const cleanPath = path.startsWith('/') ? path : `/${path}`;
    return `${environment.apiUrl}${cleanPath}`;
  }
}

export * from './screen-detail-modal/screen-detail-modal.component';


