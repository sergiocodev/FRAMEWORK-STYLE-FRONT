import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ModalComponent } from '../../../../../../../../shared/components/modal/modal.component';
import { CalistaPantallaResult } from '../../../../../../../../models/assessment.model';
import { getFullImageUrl } from '../../calista-data.constants';

@Component({
  selector: 'app-calista-zoom-modal',
  standalone: true,
  imports: [CommonModule, ModalComponent],
  templateUrl: './calista-zoom-modal.component.html',
  styleUrls: ['./calista-zoom-modal.component.scss']
})
export class CalistaZoomModalComponent {
  @Input() isOpen: boolean = false;
  @Input() pantalla: CalistaPantallaResult | null = null;

  @Output() close = new EventEmitter<void>();

  getImageUrl(url?: string | null): string {
    return getFullImageUrl(url);
  }

  onClose(): void {
    this.close.emit();
  }
}
