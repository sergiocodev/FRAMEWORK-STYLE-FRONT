import { Component, Input, Output, EventEmitter, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Phase } from '../../../../../shared/components/stepper/stepper.component';
import { InvestigationPreviewComponent } from '../../../investigation/components/investigation-preview/investigation-preview.component';
import { InvestigationService } from '../../../../framework/services/investigation.service';
import { forkJoin, of } from 'rxjs';
import { catchError } from 'rxjs/operators';

@Component({
  selector: 'app-diseno-header',
  standalone: true,
  imports: [CommonModule, InvestigationPreviewComponent],
  templateUrl: './diseno-header.component.html',
  styleUrls: ['./diseno-header.component.scss']
})
export class DisenoHeaderComponent {
  private investigationService = inject(InvestigationService);

  @Input() project: any;
  @Input() phases: Phase[] = [];
  @Input() isCompleting: boolean = false;
  @Output() openPropuesta = new EventEmitter<void>();
  @Output() completePhase = new EventEmitter<void>();

  showPhase1Preview: boolean = false;
  isLoadingPhase1: boolean = false;

  // Phase 1 Data properties
  phase1Data: any = {};

  openPhase1Preview() {
    this.showPhase1Preview = true;
    if (!this.phase1Data.informe && this.project?.id) {
      this.isLoadingPhase1 = true;
      forkJoin({
        informe: this.investigationService.getInforme(this.project.id).pipe(catchError(() => of({} as any))),
        arquetipos: this.investigationService.getArquetipos(this.project.id).pipe(catchError(() => of([]))),
        recursosList: this.investigationService.getRecursos(this.project.id).pipe(catchError(() => of([])))
      }).subscribe({
        next: (data) => {
          this.phase1Data = {
            ...data,
            arquetipos: (data.arquetipos || []).map((a: any) => ({
              name: a.nombre,
              role: a.etiqueta || 'General', 
              tag: a.etiqueta || 'General',
              photoUrl: a.avatar_url || 'https://i.pravatar.cc/150?img=11',
              needs: a.necesidades ? a.necesidades.map((n: any) => n.descripcion) : []
            })),
            recursosList: (data.recursosList || []).map((r: any) => {
              const nombre = r.nombre_original || '';
              const lower = nombre.toLowerCase();
              const isImage = (r.mime_type || '').startsWith('image/') || /\.(png|jpe?g|webp|gif|svg|bmp)$/i.test(lower);
              const type = lower.endsWith('.pdf') ? 'pdf' :
                           (lower.endsWith('.zip') ? 'zip' : (isImage ? 'image' : 'doc'));
              const rawUrl = r.ruta_almacenamiento ? '/' + String(r.ruta_almacenamiento).replace(/\\/g, '/').replace(/^\/+/, '') : (r.url || '');
              return {
                id: r.id,
                name: nombre,
                type: type,
                mimeType: r.mime_type || '',
                size: r.tamano_bytes >= 1024 * 1024 ? (r.tamano_bytes / (1024 * 1024)).toFixed(1) + ' MB' : Math.max(1, Math.round((r.tamano_bytes || 0) / 1024)) + ' KB',
                url: rawUrl
              };
            })
          };
          this.isLoadingPhase1 = false;
        },
        error: () => {
          this.isLoadingPhase1 = false;
        }
      });
    }
  }

  closePhase1Preview() {
    this.showPhase1Preview = false;
  }

  printPhase1Document(): void {
    window.print();
  }
}
