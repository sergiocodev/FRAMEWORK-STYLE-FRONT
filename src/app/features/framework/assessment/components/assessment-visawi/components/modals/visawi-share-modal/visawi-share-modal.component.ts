import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ModalComponent } from '../../../../../../../../shared/components/modal/modal.component';

@Component({
  selector: 'app-visawi-share-modal',
  standalone: true,
  imports: [CommonModule, ModalComponent],
  templateUrl: './visawi-share-modal.component.html',
  styleUrls: ['./visawi-share-modal.component.scss']
})
export class VisawiShareModalComponent {
  @Input() isOpen: boolean = false;
  @Input() publicSurveyUrl: string = '';
  @Input() projectTitle: string = '';

  @Output() close = new EventEmitter<void>();
  @Output() copyUrl = new EventEmitter<void>();
  @Output() copyInvitation = new EventEmitter<void>();
  @Output() shareWhatsApp = new EventEmitter<void>();
  @Output() shareEmail = new EventEmitter<void>();

  encodeUrl(url: string): string {
    return encodeURIComponent(url || '');
  }

  onClose(): void {
    this.close.emit();
  }
}
