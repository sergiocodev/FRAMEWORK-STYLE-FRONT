import { Component, Input, Output, EventEmitter, ElementRef, AfterViewChecked, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-user-archetype-card',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './user-archetype-card.component.html',
  styleUrls: ['./user-archetype-card.component.scss']
})
export class UserArchetypeCardComponent implements AfterViewChecked {
  private hostRef = inject(ElementRef<HTMLElement>);

  @Input() user: any;
  @Output() userChange = new EventEmitter<any>();
  @Output() remove = new EventEmitter<void>();

  ngAfterViewChecked() {
    const textareas: NodeListOf<HTMLTextAreaElement> = this.hostRef.nativeElement.querySelectorAll('textarea.archetype-need-input');
    textareas.forEach(ta => this.resizeElement(ta));
  }

  autoResize(event: Event) {
    const el = event.target as HTMLTextAreaElement;
    if (el) {
      this.resizeElement(el);
    }
  }

  private resizeElement(el: HTMLTextAreaElement) {
    el.style.height = 'auto';
    el.style.height = el.scrollHeight + 'px';
  }

  addNeed() {
    if (!this.user.needs) {
      this.user.needs = [];
    }
    this.user.needs.push('');
    this.emitChanges();
  }

  removeNeed(needIndex: number) {
    this.user.needs.splice(needIndex, 1);
    this.emitChanges();
  }

  clearLegacyDefault(field: 'role' | 'name') {
    if (field === 'role' && this.user?.role === 'Rol del Usuario') {
      this.user.role = '';
    }
    if (field === 'name' && this.user?.name === 'Nombre del Usuario') {
      this.user.name = '';
    }
  }

  clearLegacyNeed(needIndex: number) {
    if (this.user?.needs?.[needIndex] === 'Necesidad principal de interfaz') {
      this.user.needs[needIndex] = '';
    }
  }

  emitChanges() {
    this.userChange.emit(this.user);
  }

  trackByIndex(index: number, obj: any): any {
    return index;
  }
}
