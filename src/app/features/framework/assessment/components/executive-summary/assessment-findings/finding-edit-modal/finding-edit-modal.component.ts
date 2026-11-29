import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Hallazgo } from '../../../../../../../models/assessment.model';
import { ModalComponent } from '../../../../../../../shared/components/modal/modal.component';

@Component({
  selector: 'app-finding-edit-modal',
  standalone: true,
  imports: [CommonModule, FormsModule, ModalComponent],
  templateUrl: './finding-edit-modal.component.html',
  styleUrls: ['./finding-edit-modal.component.scss']
})
export class FindingEditModalComponent {
  @Input() isOpen: boolean = false;
  @Input() editingFinding!: Hallazgo;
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
    return !!this.editingFinding?.problema && this.editingFinding.problema.trim().length > 0;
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
    if (this.editingFinding) {
      this.editingFinding.fase_origen = num;
      this.editingFinding.fase_origen_nombre = nom;
    }
  }
}
