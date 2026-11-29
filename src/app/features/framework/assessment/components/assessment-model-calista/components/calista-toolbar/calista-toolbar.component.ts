import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CalistaModeloInfo } from '../../../../../../../models/assessment.model';

@Component({
  selector: 'app-calista-toolbar',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './calista-toolbar.component.html',
  styleUrls: ['./calista-toolbar.component.scss']
})
export class CalistaToolbarComponent {
  @Input() modelosDisponibles: CalistaModeloInfo[] = [];
  @Input() modeloSeleccionado: string = '';
  @Input() modeloActivoInfo?: CalistaModeloInfo;

  @Output() modeloChange = new EventEmitter<string>();

  onSelectModel(modelId: string): void {
    this.modeloChange.emit(modelId);
  }
}
