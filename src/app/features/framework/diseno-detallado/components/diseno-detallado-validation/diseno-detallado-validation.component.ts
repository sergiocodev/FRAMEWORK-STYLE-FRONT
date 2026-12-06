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
  @Input() isRevalidating: boolean = false;

  @Output() selectScreen = new EventEmitter<string>();
  @Output() toggleCheck = new EventEmitter<ChecklistItem>();
  @Output() toggleMarkVerified = new EventEmitter<void>();
  @Output() revalidate = new EventEmitter<void>();
  @Output() addCriterion = new EventEmitter<string>();
  @Output() deleteCriterion = new EventEmitter<ChecklistItem>();

  newCriterionText = '';

  submitNewCriterion() {
    const text = this.newCriterionText.trim();
    if (!text) return;
    this.addCriterion.emit(text);
    this.newCriterionText = '';
  }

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

  getColorsFromLabel(label: string): string[] {
    const matches = label.match(/#(?:[0-9a-fA-F]{6}|[0-9a-fA-F]{3})\b/g);
    return matches ? Array.from(new Set(matches)).slice(0, 3) : [];
  }

  onSelectScreenId(id: string) {
    this.selectScreen.emit(id);
  }
}
