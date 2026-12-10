import { Component, OnInit, inject, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { DisenoVisualHeaderComponent, Phase } from './components/diseno-visual-header/diseno-visual-header.component';
import { DisenoVisualLibraryComponent, SystemTab } from './components/diseno-visual-library/diseno-visual-library.component';
import { DisenoVisualPreviewComponent } from './components/diseno-visual-preview/diseno-visual-preview.component';
import { ModalComponent } from '../../../shared/components/modal/modal.component';
import { ProjectService } from '../../../core/services/project.service';
import { DisenoVisualService } from './services/diseno-visual.service';

@Component({
  selector: 'app-diseno-visual',
  standalone: true,
  imports: [
    CommonModule,
    DisenoVisualHeaderComponent,
    DisenoVisualLibraryComponent,
    DisenoVisualPreviewComponent,
    ModalComponent
  ],
  templateUrl: './diseno_visual.component.html',
  styleUrls: ['./diseno_visual.component.scss']
})
export class DisenoVisualComponent implements OnInit {
  @ViewChild(DisenoVisualLibraryComponent) libraryComponent?: DisenoVisualLibraryComponent;

  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private projectService = inject(ProjectService);
  private disenoVisualService = inject(DisenoVisualService);

  isPreviewModalOpen = false;
  previewMode: 'tokens' | 'ui' = 'tokens';
  project: any = null;
  phases: Phase[] = [];
  currentProjectId: number = 0;
  isCompleting: boolean = false;
  validationError: string | null = null;

  headerBreadcrumbs: any[] = [];

  get formattedStatus(): string {
    const status = this.project?.status || this.project?.estado;
    if (!status) return 'En progreso';
    const formatted = status.replace(/_/g, ' ');
    return formatted.charAt(0).toUpperCase() + formatted.slice(1).toLowerCase();
  }

  // Dynamic progress across the 5 systems of Visual Design
  get completedSystemsCount(): number {
    return this.disenoVisualService.completedStepsCount();
  }

  get totalProgressPercentage(): number {
    return this.disenoVisualService.progressPercentage();
  }

  ngOnInit() {
    this.route.paramMap.subscribe(params => {
      const idParam = params.get('id');
      this.currentProjectId = idParam ? Number(idParam) : 1;
      this.fetchProject(this.currentProjectId);
      this.disenoVisualService.cargarDisenoVisualCompleto(this.currentProjectId).subscribe();
    });
  }

  fetchProject(id: number) {
    this.projectService.getProjectById(id).subscribe({
      next: (data: any) => {
        this.project = {
          title: data.nombre,
          status: data.estado,
          type: data.tipo,
          client: data.cliente?.nombre || 'Sin cliente asignado'
        };

        this.headerBreadcrumbs = [
          { label: 'Inicio', url: '/' },
          { label: 'Proyectos', url: '/projects' },
          { label: this.project.title, active: true }
        ];

        const currentPhaseId = data.fase_actual_id || 1;
        this.phases = [
          { number: 1, name: 'Investigación', subtext: 'Entradas del proyecto', status: currentPhaseId > 1 ? 'completed' : (currentPhaseId === 1 ? 'active' : 'upcoming') },
          { number: 2, name: 'Diseño Conceptual', subtext: 'Estructura y flujo', status: currentPhaseId > 2 ? 'completed' : (currentPhaseId === 2 ? 'active' : 'upcoming') },
          { number: 3, name: 'Diseño Visual', subtext: 'Estilo y componentes', status: currentPhaseId > 3 ? 'completed' : (currentPhaseId === 3 ? 'active' : 'upcoming') },
          { number: 4, name: 'Diseño Detallado', subtext: 'Prototipo de alta fidelidad', status: currentPhaseId > 4 ? 'completed' : (currentPhaseId === 4 ? 'active' : 'upcoming') },
          { number: 5, name: 'Evaluación Estética', subtext: 'Validación y ajustes', status: currentPhaseId > 5 ? 'completed' : (currentPhaseId === 5 ? 'active' : 'upcoming') }
        ];
      },
      error: (err: any) => {
        console.error('Error fetching project data:', err);
      }
    });
  }

  openPreviewModal(mode: 'tokens' | 'ui' = 'tokens') {
    this.previewMode = mode;
    this.isPreviewModalOpen = true;
  }

  closePreviewModal() {
    this.isPreviewModalOpen = false;
  }

  printGuiaVisual(): void {
    window.print();
  }

  openUIInNewTab(): void {
    if (!this.currentProjectId) return;
    const url = this.router.serializeUrl(
      this.router.createUrlTree(['/framework/projects', this.currentProjectId, 'ui-preview'])
    );
    window.open(url, '_blank');
  }

  goToSystem(tab: SystemTab): void {
    if (this.libraryComponent) {
      this.libraryComponent.setTab(tab);
      this.validationError = null;
      window.scrollTo({ top: 120, behavior: 'smooth' });
    }
  }

  completePhase(): void {
    if (!this.currentProjectId) return;

    const stepMessages: Record<SystemTab, string> = {
      colors: 'Debes registrar al menos un color institucional en tu paleta antes de avanzar.',
      typography: 'Debes configurar al menos una familia tipográfica en la biblioteca antes de avanzar.',
      icons: 'Debes registrar al menos un icono en tu biblioteca antes de avanzar.',
      layout: 'Por favor revisa y configura "Espaciado & Layout" antes de avanzar a la Fase 4.'
    };

    const requiredSteps: SystemTab[] = ['colors', 'typography', 'icons', 'layout'];
    const firstIncompleteStep = requiredSteps.find(
      (step) => !this.disenoVisualService.isStepCompleted(step)
    );

    if (firstIncompleteStep) {
      this.validationError = stepMessages[firstIncompleteStep];
      this.goToSystem(firstIncompleteStep);
      setTimeout(() => this.validationError = null, 7000);
      return;
    }

    this.isCompleting = true;
    this.projectService.updateProject(this.currentProjectId, { fase_actual_id: 4 }).subscribe({
      next: () => {
        this.isCompleting = false;
        this.isPreviewModalOpen = false;
        this.router.navigate(['/framework/projects', this.currentProjectId, 'detallado']);
      },
      error: (err) => {
        console.error('Error al avanzar fase', err);
        this.isCompleting = false;
        this.validationError = 'Ocurrió un error al intentar avanzar de fase en el servidor.';
      }
    });
  }
}
