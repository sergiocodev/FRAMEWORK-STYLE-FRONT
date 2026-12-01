import { Component, Input, Output, EventEmitter, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { forkJoin, of } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { InvestigationService } from '../../../services/investigation.service';
import { DialogService } from '../../../../../core/services/dialog.service';
import { environment } from '../../../../../../environments/environment';

@Component({
  selector: 'app-investigation-expectations',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './investigation-expectations.component.html',
  styleUrls: ['./investigation-expectations.component.scss']
})
export class InvestigationExpectationsComponent {
  private investigationService = inject(InvestigationService);
  private dialogService = inject(DialogService);

  @Input() projectId!: number;
  @Input() expectativas: string = '';
  @Output() expectativasChange = new EventEmitter<string>();

  @Input() referencias: { url: string, notas: string }[] = [];
  @Output() referenciasChange = new EventEmitter<any[]>();

  @Input() analisisActual: string = '';
  @Output() analisisActualChange = new EventEmitter<string>();

  @Output() next = new EventEmitter<void>();
  @Output() prev = new EventEmitter<void>();

  isUploadingImage: boolean = false;

  onExpectativasChange(value: string) {
    this.expectativas = value;
    this.expectativasChange.emit(this.expectativas);
  }

  onAnalisisActualChange(value: string) {
    this.analisisActual = value;
    this.analisisActualChange.emit(this.analisisActual);
  }

  appendPrompt(field: 'expectativas' | 'analisisActual', text: string) {
    if (field === 'expectativas') {
      const current = this.expectativas ? this.expectativas.trim() + ' ' : '';
      this.onExpectativasChange(current + text);
    } else if (field === 'analisisActual') {
      const current = this.analisisActual ? this.analisisActual.trim() + ' ' : '';
      this.onAnalisisActualChange(current + text);
    }
  }

  addReferencia() {
    this.referencias.push({ url: '', notas: '' });
    this.emitReferenciasChange();
  }

  removeReferencia(index: number) {
    this.referencias.splice(index, 1);
    this.emitReferenciasChange();
  }

  onReferenciaChange() {
    this.emitReferenciasChange();
  }

  onFileSelected(event: any) {
    const fileList: FileList | undefined = event?.target?.files;
    const files: File[] = fileList ? Array.from(fileList) : [];

    if (files.length > 0 && this.projectId) {
      this.isUploadingImage = true;
      let failedCount = 0;

      const uploads$ = files.map(file =>
        this.investigationService.uploadReferencia(this.projectId, file).pipe(
          map(response => ({ url: response.url, notas: `Referencia: ${file.name}` })),
          catchError(err => {
            console.error('Error uploading referencia', file.name, err);
            failedCount++;
            return of(null);
          })
        )
      );

      forkJoin(uploads$).subscribe(results => {
        const uploaded = results.filter((r): r is { url: string; notas: string } => r !== null);
        if (uploaded.length > 0) {
          this.referencias.push(...uploaded);
          this.emitReferenciasChange();
        }
        this.isUploadingImage = false;
        if (failedCount > 0) {
          this.dialogService.error(
            failedCount === files.length
              ? 'Hubo un error al subir las imágenes. Inténtalo nuevamente.'
              : `No se pudieron subir ${failedCount} de ${files.length} imágenes.`
          );
        }
      });
    } else if (!this.projectId) {
      console.warn('Falta projectId, no se puede subir el archivo.');
    }

    if (event?.target) {
      event.target.value = '';
    }
  }

  getImageUrl(url: string): string {
    if (!url) return '';
    if (url.startsWith('http') || url.startsWith('data:')) {
      return url;
    }
    return `${environment.apiUrl}${url}`;
  }

  private emitReferenciasChange() {
    this.referencias = [...this.referencias];
    this.referenciasChange.emit(this.referencias);
  }

  onNext() {
    this.next.emit();
  }

  onPrev() {
    this.prev.emit();
  }
}
