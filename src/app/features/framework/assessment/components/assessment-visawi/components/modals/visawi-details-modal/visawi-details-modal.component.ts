import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { VisawiEncuestaResponse, VisawiQuestionnaireItem } from '../../../../../../../../models/assessment.model';
import { ModalComponent } from '../../../../../../../../shared/components/modal/modal.component';
import { VISAWI_OFFICIAL_ITEMS } from '../../visawi-data.constants';

@Component({
  selector: 'app-visawi-details-modal',
  standalone: true,
  imports: [CommonModule, ModalComponent],
  templateUrl: './visawi-details-modal.component.html',
  styleUrls: ['./visawi-details-modal.component.scss']
})
export class VisawiDetailsModalComponent {
  @Input() isOpen: boolean = false;
  @Input() survey: VisawiEncuestaResponse | null = null;

  @Output() close = new EventEmitter<void>();

  readonly visawiOfficialItems: VisawiQuestionnaireItem[] = VISAWI_OFFICIAL_ITEMS;

  onClose(): void {
    this.close.emit();
  }
}
