import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-diseno-detallado-header',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './diseno-detallado-header.component.html',
  styleUrls: ['./diseno-detallado-header.component.scss']
})
export class DisenoDetalladoHeaderComponent {
  @Input() project: any = {};
  @Input() phases: any[] = [];
  @Input() screensCount: number = 0;
  @Input() isCompleting: boolean = false;
  @Output() completePhase = new EventEmitter<void>();
}
