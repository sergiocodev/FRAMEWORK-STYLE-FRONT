import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Fase4Pantalla } from '../../../services/diseno-detallado.service';

export interface ChecklistItem {
  id: string;
  label: string;
  checked: boolean;
}

export interface AiAlert {
  id: string;
  type: 'error' | 'warning' | 'info';
  message: string;
  detected: string;
  expected: string;
  element: string;
}

@Component({
  selector: 'app-diseno-detallado-validation',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './diseno-detallado-validation.component.html',
  styleUrls: ['./diseno-detallado-validation.component.scss']
})
export class DisenoDetalladoValidationComponent {
  @Input() screen?: Fase4Pantalla;
  @Input() screens: Fase4Pantalla[] = [];
  @Input() checklists: ChecklistItem[] = [];

  @Output() selectScreen = new EventEmitter<string>();
  @Output() toggleCheck = new EventEmitter<ChecklistItem>();
  @Output() toggleMarkVerified = new EventEmitter<void>();

  get isAllChecked(): boolean {
    return this.checklists.length > 0 && this.checklists.every(c => c.checked);
  }

  get checklistStats(): { completed: number; total: number; percent: number } {
    const total = this.checklists.length;
    if (total === 0) return { completed: 0, total: 0, percent: 0 };
    const completed = this.checklists.filter(c => c.checked).length;
    const percent = Math.round((completed / total) * 100);
    return { completed, total, percent };
  }

  getColorFromLabel(label: string): string | null {
    const match = label.match(/#(?:[0-9a-fA-F]{3}){1,2}\b/);
    return match ? match[0] : null;
  }

  onSelectScreenId(id: string) {
    this.selectScreen.emit(id);
  }
}
