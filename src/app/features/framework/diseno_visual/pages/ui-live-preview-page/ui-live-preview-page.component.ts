import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { DisenoVisualPreviewComponent } from '../../components/diseno-visual-preview/diseno-visual-preview.component';
import { DisenoVisualService } from '../../services/diseno-visual.service';
import { ProjectService } from '../../../../../core/services/project.service';

@Component({
  selector: 'app-ui-live-preview-page',
  standalone: true,
  imports: [CommonModule, DisenoVisualPreviewComponent],
  template: `
    <div class="live-preview-shell min-vh-100 d-flex flex-column bg-light">
      <header class="live-preview-topbar bg-white border-bottom px-3 px-md-4 py-2 d-flex align-items-center justify-content-between gap-2 sticky-top">
        <div class="d-flex align-items-center gap-2 min-w-0">
          <div class="brand-s-badge bg-primary text-white fw-bold d-flex align-items-center justify-content-center rounded-3 flex-shrink-0"
               style="width: 28px; height: 28px; font-size: 0.85rem;">
            S
          </div>
          <span class="fw-bold text-dark text-truncate" style="font-size: 0.95rem;">
            Vista Previa (Modo UI Real)
          </span>
          @if (project?.title) {
            <span class="text-muted d-none d-sm-inline">·</span>
            <span class="badge bg-light text-secondary border fw-medium text-truncate d-none d-sm-inline-block" style="max-width: 220px;">
              {{ project.title }}
            </span>
          }
        </div>

        <div class="d-flex align-items-center gap-2 flex-shrink-0">
          <span class="live-sync-pill d-inline-flex align-items-center gap-2 px-3 py-1 rounded-pill bg-success-subtle text-success border border-success-subtle fw-semibold"
                style="font-size: 0.74rem;">
            <span class="live-dot rounded-circle bg-success"></span>
            <span>Sincronización en vivo</span>
          </span>
        </div>
      </header>

      <main class="flex-grow-1 p-2 p-md-3">
        @if (isLoading) {
          <div class="d-flex flex-column align-items-center justify-content-center py-5">
            <div class="spinner-border text-primary mb-2" role="status"></div>
            <span class="text-secondary small">Cargando vista previa en tiempo real...</span>
          </div>
        } @else {
          <app-diseno-visual-preview [initialView]="'ui'" [project]="project"></app-diseno-visual-preview>
        }
      </main>
    </div>
  `,
  styles: [`
    .live-preview-topbar {
      z-index: 1030;
      box-shadow: 0 1px 3px rgba(15, 23, 42, 0.05);
    }
    .live-dot {
      width: 8px;
      height: 8px;
      display: inline-block;
      animation: livePulse 1.8s infinite ease-in-out;
    }
    @keyframes livePulse {
      0%, 100% { opacity: 1; transform: scale(1); }
      50% { opacity: 0.4; transform: scale(0.85); }
    }
  `]
})
export class UiLivePreviewPageComponent implements OnInit, OnDestroy {
  private route = inject(ActivatedRoute);
  private disenoVisualService = inject(DisenoVisualService);
  private projectService = inject(ProjectService);

  projectId: number | null = null;
  project: any = null;
  isLoading = true;
  private cleanupSync?: () => void;

  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      this.projectId = Number(idParam);
      this.cleanupSync = this.disenoVisualService.enableLivePreviewReceiver(this.projectId);

      this.projectService.getProjectById(this.projectId).subscribe({
        next: (res: any) => {
          this.project = {
            ...res,
            title: res.nombre,
            client: res.cliente?.nombre || 'Sin cliente asignado',
            type: res.plataforma || res.tipo || 'Web'
          };
        }
      });

      this.disenoVisualService.cargarDisenoVisualCompleto(this.projectId).subscribe({
        next: () => {
          this.isLoading = false;
        },
        error: () => {
          this.isLoading = false;
        }
      });
    } else {
      this.isLoading = false;
    }
  }

  ngOnDestroy(): void {
    this.cleanupSync?.();
  }
}
