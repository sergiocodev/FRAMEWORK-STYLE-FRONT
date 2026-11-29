import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { PantallaFase4Item } from '../../../../../../../models/assessment.model';
import { ModalComponent } from '../../../../../../../shared/components/modal/modal.component';
import { environment } from '../../../../../../../../environments/environment';

@Component({
  selector: 'app-screen-detail-modal',
  standalone: true,
  imports: [CommonModule, RouterModule, ModalComponent],
  templateUrl: './screen-detail-modal.component.html',
  styleUrls: ['./screen-detail-modal.component.scss']
})
export class ScreenDetailModalComponent {
  @Input() isOpen: boolean = false;
  @Input() selectedPantalla: PantallaFase4Item | null = null;
  @Input() projectId: number = 1;

  @Output() close = new EventEmitter<void>();
  @Output() filterByScreen = new EventEmitter<number | 'todas'>();

  onClose(): void {
    this.close.emit();
  }

  onFilterByScreen(): void {
    if (this.selectedPantalla) {
      this.filterByScreen.emit(this.selectedPantalla.nodo_id);
    }
    this.onClose();
  }

  getImageUrl(path?: string): string {
    if (!path) return '';
    if (path.startsWith('http://') || path.startsWith('https://')) return path;
    const cleanPath = path.startsWith('/') ? path : `/${path}`;
    return `${environment.apiUrl}${cleanPath}`;
  }
}
