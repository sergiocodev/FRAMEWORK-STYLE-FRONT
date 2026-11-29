import { Component, Input, Output, EventEmitter, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ModalComponent } from '../../../../../../../../shared/components/modal/modal.component';

@Component({
  selector: 'app-visawi-quota-modal',
  standalone: true,
  imports: [CommonModule, FormsModule, ModalComponent],
  templateUrl: './visawi-quota-modal.component.html',
  styleUrls: ['./visawi-quota-modal.component.scss']
})
export class VisawiQuotaModalComponent implements OnChanges {
  @Input() isOpen: boolean = false;
  @Input() currentResponses: number = 0;
  @Input() totalQuota: number = 30;
  @Input() autoClose: boolean = true;
  @Input() isSaving: boolean = false;

  @Output() close = new EventEmitter<void>();
  @Output() save = new EventEmitter<{ quota: number; autoClose: boolean }>();

  tempQuota: number = 30;
  tempAutoClose: boolean = true;

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['totalQuota']) {
      this.tempQuota = this.totalQuota || 30;
    }
    if (changes['autoClose']) {
      this.tempAutoClose = this.autoClose !== false;
    }
  }

  adjustQuota(delta: number): void {
    const val = (this.tempQuota || 0) + delta;
    this.tempQuota = Math.max(1, Math.min(1000, val));
  }

  mathMin(a: number, b: number): number {
    return Math.min(a, b);
  }

  onClose(): void {
    this.close.emit();
  }

  onSave(): void {
    const finalQuota = Math.max(1, Math.floor(Number(this.tempQuota) || 30));
    this.save.emit({ quota: finalQuota, autoClose: this.tempAutoClose });
  }
}
