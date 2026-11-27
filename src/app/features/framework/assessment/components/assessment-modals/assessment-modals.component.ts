import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { Hallazgo, HallazgoCreateRequest, PantallaFase4Item } from '../../../../../models/assessment.model';
import { environment } from '../../../../../../environments/environment';

@Component({
  selector: 'app-assessment-modals',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './assessment-modals.component.html',
  styleUrls: ['./assessment-modals.component.scss']
})
export class AssessmentModalsComponent {
  @Input() projectId: number = 1;
  @Input() isAddModalOpen: boolean = false;
  @Input() isEditModalOpen: boolean = false;
  @Input() isScreenModalOpen: boolean = false;
  @Input() newFinding!: HallazgoCreateRequest;
  @Input() editingFinding!: Hallazgo;
  @Input() selectedPantalla: PantallaFase4Item | null = null;
  @Input() isSaving: boolean = false;

  @Output() closeAddModal = new EventEmitter<void>();
  @Output() closeEditModal = new EventEmitter<void>();
  @Output() closeScreenModal = new EventEmitter<void>();
  @Output() saveFinding = new EventEmitter<void>();
  @Output() saveEditFinding = new EventEmitter<void>();
  @Output() filterByScreen = new EventEmitter<number | 'todas'>();

  onFaseChange(faseNum: number, target: 'new' | 'edit' = 'new'): void {
    const nombres: Record<number, string> = {
      1: 'Investigación',
      2: 'Diseño Conceptual',
      3: 'Diseño Visual',
      4: 'Diseño Detallado'
    };
    const num = Number(faseNum);
    const nom = nombres[num] || 'Diseño Visual';
    if (target === 'new' && this.newFinding) {
      this.newFinding.fase_origen = num;
      this.newFinding.fase_origen_nombre = nom;
    } else if (this.editingFinding) {
      this.editingFinding.fase_origen = num;
      this.editingFinding.fase_origen_nombre = nom;
    }
  }

  getImageUrl(path?: string): string {
    if (!path) return '';
    if (path.startsWith('http://') || path.startsWith('https://')) return path;
    const cleanPath = path.startsWith('/') ? path : `/${path}`;
    return `${environment.apiUrl}${cleanPath}`;
  }
}

