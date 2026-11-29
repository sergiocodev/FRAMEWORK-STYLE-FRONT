import { Component, Input, Output, EventEmitter, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { VisawiMetrica } from '../../../../../../../../models/assessment.model';
import { ModalComponent } from '../../../../../../../../shared/components/modal/modal.component';
import { getMetricLevel } from '../../visawi-data.constants';

@Component({
  selector: 'app-visawi-goals-modal',
  standalone: true,
  imports: [CommonModule, FormsModule, ModalComponent],
  templateUrl: './visawi-goals-modal.component.html',
  styleUrls: ['./visawi-goals-modal.component.scss']
})
export class VisawiGoalsModalComponent implements OnChanges {
  @Input() isOpen: boolean = false;
  @Input() metrics: VisawiMetrica[] = [];
  @Input() isSaving: boolean = false;

  @Output() close = new EventEmitter<void>();
  @Output() save = new EventEmitter<VisawiMetrica[]>();

  tempMetrics: VisawiMetrica[] = [];

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['metrics'] && this.metrics) {
      this.tempMetrics = JSON.parse(JSON.stringify(this.metrics));
    }
  }

  getMetricLevel(score: number) {
    return getMetricLevel(score);
  }

  onClose(): void {
    this.close.emit();
  }

  onSave(): void {
    this.save.emit(this.tempMetrics);
  }
}
