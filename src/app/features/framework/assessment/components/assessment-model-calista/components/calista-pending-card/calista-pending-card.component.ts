import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { CalistaPantallaResult } from '../../../../../../../models/assessment.model';

@Component({
  selector: 'app-calista-pending-card',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './calista-pending-card.component.html',
  styleUrls: ['./calista-pending-card.component.scss']
})
export class CalistaPendingCardComponent {
  @Input() pantalla: CalistaPantallaResult | null = null;
  @Input() projectId: number = 1;
}
