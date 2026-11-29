import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CalistaPantallaResult } from '../../../../../../../models/assessment.model';
import { getCategoriaBadgeClass, getPercentilWidth } from '../calista-data.constants';

@Component({
  selector: 'app-calista-aesthetic-card',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './calista-aesthetic-card.component.html',
  styleUrls: ['./calista-aesthetic-card.component.scss']
})
export class CalistaAestheticCardComponent {
  @Input() pantalla: CalistaPantallaResult | null = null;

  getCategoriaBadge(categoria?: string | null): string {
    return getCategoriaBadgeClass(categoria);
  }

  getPercentil(score?: number | null): number {
    return getPercentilWidth(score);
  }
}
