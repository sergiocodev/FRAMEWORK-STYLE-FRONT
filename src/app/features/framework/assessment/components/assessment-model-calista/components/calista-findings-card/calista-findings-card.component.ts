import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CalistaPantallaResult } from '../../../../../../../models/assessment.model';

@Component({
  selector: 'app-calista-findings-card',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './calista-findings-card.component.html',
  styleUrls: ['./calista-findings-card.component.scss']
})
export class CalistaFindingsCardComponent {
  @Input() pantalla: CalistaPantallaResult | null = null;
  @Input() isApplyingFinding: boolean = false;

  @Output() applyFinding = new EventEmitter<void>();

  onApply(): void {
    this.applyFinding.emit();
  }
}
