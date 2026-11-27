import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Fase4Pantalla } from '../../../services/diseno-detallado.service';

@Component({
  selector: 'app-diseno-detallado-screens',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './diseno-detallado-screens.component.html',
  styleUrls: ['./diseno-detallado-screens.component.scss']
})
export class DisenoDetalladoScreensComponent {
  @Input() screens: Fase4Pantalla[] = [];
  @Input() selectedScreenId: string = '';
  @Input() isSidebarOpen: boolean = true;
  @Input() isSyncingPhase2: boolean = false;

  @Output() selectScreen = new EventEmitter<string>();
  @Output() toggleSidebar = new EventEmitter<boolean>();
  @Output() syncFromPhase2 = new EventEmitter<void>();
  @Output() addScreen = new EventEmitter<void>();
  @Output() deleteScreen = new EventEmitter<string>();
  @Output() updateScreenTitle = new EventEmitter<{ screen: Fase4Pantalla; newTitle: string }>();

  searchQuery: string = '';
  selectedPriorityFilter: 'todas' | 'alta' | 'media' | 'baja' = 'todas';
  editingScreenId: string | null = null;
  editingTitle: string = '';

  get filteredScreens(): Fase4Pantalla[] {
    let list = this.screens;
    if (this.selectedPriorityFilter !== 'todas') {
      list = list.filter(s => s.prioridad === this.selectedPriorityFilter);
    }
    if (this.searchQuery) {
      const lower = this.searchQuery.toLowerCase();
      list = list.filter(s => s.title.toLowerCase().includes(lower));
    }
    return list;
  }

  get highPriorityCount(): number {
    return this.screens.filter(s => s.prioridad === 'alta').length;
  }

  get mediumPriorityCount(): number {
    return this.screens.filter(s => s.prioridad === 'media').length;
  }

  get lowPriorityCount(): number {
    return this.screens.filter(s => s.prioridad === 'baja').length;
  }

  onSelectScreen(id: string) {
    this.selectScreen.emit(id);
  }

  startEditing(screen: Fase4Pantalla, event: Event) {
    event.stopPropagation();
    this.editingScreenId = screen.id;
    this.editingTitle = screen.title;
  }

  cancelEdit(event: Event) {
    event.stopPropagation();
    this.editingScreenId = null;
    this.editingTitle = '';
  }

  saveEdit(screen: Fase4Pantalla, event: Event) {
    event.stopPropagation();
    if (!this.editingTitle || this.editingTitle.trim() === '') {
      this.cancelEdit(event);
      return;
    }
    if (this.editingTitle.trim() !== screen.title) {
      this.updateScreenTitle.emit({ screen, newTitle: this.editingTitle.trim() });
    }
    this.editingScreenId = null;
  }

  onDeleteScreen(id: string, event: Event) {
    event.stopPropagation();
    this.deleteScreen.emit(id);
  }
}
