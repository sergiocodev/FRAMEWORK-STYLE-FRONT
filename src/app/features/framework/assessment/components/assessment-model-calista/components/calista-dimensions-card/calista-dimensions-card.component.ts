import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CalistaPantallaResult } from '../../../../../../../models/assessment.model';
import { getPercentilWidth } from '../calista-data.constants';

@Component({
  selector: 'app-calista-dimensions-card',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './calista-dimensions-card.component.html',
  styleUrls: ['./calista-dimensions-card.component.scss']
})
export class CalistaDimensionsCardComponent {
  @Input() pantalla: CalistaPantallaResult | null = null;

  getPercentil(score?: number | null): number {
    return getPercentilWidth(score);
  }
}
