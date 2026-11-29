import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { CalistaEvaluacionResponse, CalistaPantallaResult } from '../../../../../../../models/assessment.model';
import { getFullImageUrl } from '../calista-data.constants';

@Component({
  selector: 'app-calista-screen-viewer',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './calista-screen-viewer.component.html',
  styleUrls: ['./calista-screen-viewer.component.scss']
})
export class CalistaScreenViewerComponent {
  @Input() calistaData: CalistaEvaluacionResponse | null = null;
  @Input() pantallaSeleccionada: CalistaPantallaResult | null = null;
  @Input() projectId: number = 1;
  @Input() viewerMode: 'contain' | 'width' = 'contain';
  @Input() imageLoadFailed: boolean = false;

  @Output() screenChange = new EventEmitter<number>();
  @Output() viewerModeChange = new EventEmitter<'contain' | 'width'>();
  @Output() imageError = new EventEmitter<void>();
  @Output() openZoom = new EventEmitter<void>();

  getImageUrl(url?: string | null): string {
    return getFullImageUrl(url);
  }

  onScreenSelect(screenId: any): void {
    this.screenChange.emit(Number(screenId));
  }

  setViewerMode(mode: 'contain' | 'width'): void {
    this.viewerModeChange.emit(mode);
  }

  onImageError(): void {
    this.imageError.emit();
  }

  onOpenZoom(): void {
    this.openZoom.emit();
  }
}
