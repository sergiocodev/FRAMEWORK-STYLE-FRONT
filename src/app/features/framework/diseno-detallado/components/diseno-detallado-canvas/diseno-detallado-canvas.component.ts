import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Fase4Pantalla, WireframeDisponible } from '../../../services/diseno-detallado.service';

@Component({
  selector: 'app-diseno-detallado-canvas',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './diseno-detallado-canvas.component.html',
  styleUrls: ['./diseno-detallado-canvas.component.scss']
})
export class DisenoDetalladoCanvasComponent {
  @Input() screen?: Fase4Pantalla;
  @Input() availableWireframes: WireframeDisponible[] = [];
  @Input() activeViewMode: 'prototype' | 'wireframe' | 'split' = 'prototype';
  @Input() isChangingWireframe: boolean = false;
  @Input() selectedWireframeToLink: number | null = null;

  @Output() viewModeChange = new EventEmitter<'prototype' | 'wireframe' | 'split'>();
  @Output() fileSelected = new EventEmitter<File>();
  @Output() clearImage = new EventEmitter<void>();
  @Output() linkWireframe = new EventEmitter<number>();
  @Output() unlinkWireframe = new EventEmitter<void>();
  @Output() startChangingWireframe = new EventEmitter<void>();
  @Output() cancelChangingWireframe = new EventEmitter<void>();
  @Output() selectedWireframeToLinkChange = new EventEmitter<number | null>();

  isDragging = false;

  onViewMode(mode: 'prototype' | 'wireframe' | 'split') {
    this.viewModeChange.emit(mode);
  }

  onDragOver(event: DragEvent) {
    event.preventDefault();
    event.stopPropagation();
    this.isDragging = true;
  }

  onDragLeave(event: DragEvent) {
    event.preventDefault();
    event.stopPropagation();
    this.isDragging = false;
  }

  onDrop(event: DragEvent) {
    event.preventDefault();
    event.stopPropagation();
    this.isDragging = false;
    if (event.dataTransfer && event.dataTransfer.files.length > 0) {
      this.fileSelected.emit(event.dataTransfer.files[0]);
    }
  }

  onFileInput(event: any) {
    if (event.target.files && event.target.files.length > 0) {
      this.fileSelected.emit(event.target.files[0]);
    }
    if (event?.target) {
      event.target.value = '';
    }
  }

  onWireframeSelect(val: number | null) {
    this.selectedWireframeToLink = val;
    this.selectedWireframeToLinkChange.emit(val);
  }

  onSaveLink() {
    if (this.selectedWireframeToLink) {
      this.linkWireframe.emit(this.selectedWireframeToLink);
    }
  }
}
