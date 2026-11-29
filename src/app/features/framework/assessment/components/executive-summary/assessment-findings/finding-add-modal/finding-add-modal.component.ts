import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HallazgoCreateRequest } from '../../../../../../../models/assessment.model';
import { ModalComponent } from '../../../../../../../shared/components/modal/modal.component';

@Component({
  selector: 'app-finding-add-modal',
  standalone: true,
  imports: [CommonModule, FormsModule, ModalComponent],
  templateUrl: './finding-add-modal.component.html',
  styleUrls: ['./finding-add-modal.component.scss']
})
export class FindingAddModalComponent {
  @Input() isOpen: boolean = false;
  @Input() newFinding!: HallazgoCreateRequest;
  @Input() isSaving: boolean = false;

  @Output() close = new EventEmitter<void>();
  @Output() save = new EventEmitter<void>();

  onClose(): void {
    this.close.emit();
  }

  onSave(): void {
    this.save.emit();
  }

  get isValid(): boolean {
    return !!this.newFinding?.problema && this.newFinding.problema.trim().length > 0;
  }

  onFaseChange(faseNum: number): void {
    const nombres: Record<number, string> = {
      1: 'Investigación',
      2: 'Diseño Conceptual',
      3: 'Diseño Visual',
      4: 'Diseño Detallado'
    };
    const num = Number(faseNum);
    const nom = nombres[num] || 'Diseño Visual';
    if (this.newFinding) {
      this.newFinding.fase_origen = num;
      this.newFinding.fase_origen_nombre = nom;
    }
  }
}
