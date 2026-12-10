import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, ActivatedRoute, Router } from '@angular/router';
import { Subject, forkJoin, of } from 'rxjs';
import { catchError, debounceTime } from 'rxjs/operators';
import { Phase } from '../../../shared/components/stepper/stepper.component';
import { InvestigationHeaderComponent } from './components/investigation-header/investigation-header.component';
import { InvestigationNecessityComponent } from './components/investigation-necessity/investigation-necessity.component';
import { InvestigationExpectationsComponent } from './components/investigation-expectations/investigation-expectations.component';
import { InvestigationUsersComponent } from './components/investigation-users/investigation-users.component';
import { InvestigationResourcesComponent } from './components/investigation-resources/investigation-resources.component';
import { InvestigationPreviewComponent } from './components/investigation-preview/investigation-preview.component';
import { ModalComponent } from '../../../shared/components/modal/modal.component';
//import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';

import { ProjectService } from '../../../core/services/project.service';
import { InvestigationService } from '../services/investigation.service';

export type InvestigationSection = 'necesidad' | 'expectativas' | 'usuarios' | 'recursos';

@Component({
  selector: 'app-investigation',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    InvestigationHeaderComponent,
    InvestigationNecessityComponent,
    InvestigationExpectationsComponent,
    InvestigationUsersComponent,
    InvestigationResourcesComponent,
    InvestigationPreviewComponent,
    ModalComponent
  ],
  templateUrl: './investigation.component.html',
  styleUrls: ['./investigation.component.scss']
})
export class InvestigationComponent implements OnInit, OnDestroy {
  private hasPendingAutoSave = false;
  private projectService = inject(ProjectService);
  private investigationService = inject(InvestigationService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  isLoading = true;
  error = false;

  project: any = {};
  phases: Phase[] = [];
  headerBreadcrumbs: any[] = [];

  get formattedStatus(): string {
    const status = this.project?.status;
    if (!status) return 'En progreso';
    const formatted = status.replace(/_/g, ' ');
    return formatted.charAt(0).toUpperCase() + formatted.slice(1).toLowerCase();
  }

  // Phase 1 Data States (with auto-save hooks)
  private _problema: string = '';
  get problema() { return this._problema; }
  set problema(v) { this._problema = v; this.triggerAutoSave(); }

  private _objetivo: string = '';
  get objetivo() { return this._objetivo; }
  set objetivo(v) { this._objetivo = v; this.triggerAutoSave(); }

  private _producto: string = '';
  get producto() { return this._producto; }
  set producto(v) { this._producto = v; this.triggerAutoSave(); }

  private _expectativas: string = '';
  get expectativas() { return this._expectativas; }
  set expectativas(v) { this._expectativas = v; this.triggerAutoSave(); }

  private _referencias: { url: string, notas: string }[] = [];
  get referencias() { return this._referencias; }
  set referencias(v) { this._referencias = v; this.triggerAutoSave(); }

  private _analisisActual: string = '';
  get analisisActual() { return this._analisisActual; }
  set analisisActual(v) { this._analisisActual = v; this.triggerAutoSave(); }

  usuarios: any[] = [];
  recursos: any[] = [];

  private _restricciones: string = '';
  get restricciones() { return this._restricciones; }
  set restricciones(v) { this._restricciones = v; this.triggerAutoSave(); }

  private _identidadMarca: {
    tieneManual: boolean;
    nombre?: string;
    colores: string;
    notas: string;
    paleta_manual?: Array<{ hex: string; rol: string; nombre?: string }>;
    tipografia?: { principal?: string; secundaria?: string };
  } = {
    tieneManual: false,
    nombre: '',
    colores: '',
    notas: '',
    paleta_manual: [],
    tipografia: { principal: '', secundaria: '' }
  };
  get identidadMarca() { return this._identidadMarca; }
  set identidadMarca(v) { this._identidadMarca = v; this.triggerAutoSave(); }

  private saveSubject = new Subject<void>();

  // Navigation State
  activeSection: InvestigationSection = 'necesidad';
  readonly sectionsOrder: InvestigationSection[] = ['necesidad', 'expectativas', 'usuarios', 'recursos'];

  // Modal State
  isModalOpen: boolean = false;

  // Validation feedback
  validationError: string | null = null;

  // Save State
  currentProjectId: number = 0;
  isSaving: boolean = false;
  saveSuccess: boolean = false;
  isCompleting: boolean = false;

  // Computed Progress Helpers
  isSectionComplete(section: InvestigationSection): boolean {
    switch (section) {
      case 'necesidad':
        return Boolean(this.problema?.trim() && this.objetivo?.trim());
      case 'expectativas':
        return Boolean(this.expectativas?.trim() || this.referencias?.length > 0 || this.analisisActual?.trim());
      case 'usuarios':
        return Boolean(
          this.usuarios?.length > 0 &&
          this.usuarios.every(
            (u) =>
              Boolean(u?.role?.trim()) &&
              Boolean(u?.name?.trim()) &&
              Array.isArray(u?.needs) &&
              u.needs.some((n: string) => Boolean(n?.trim()))
          )
        );
      case 'recursos':
        return Boolean(this.recursos?.length > 0 || this.restricciones?.trim() || this.identidadMarca?.tieneManual);
      default:
        return false;
    }
  }

  get completedSectionsCount(): number {
    let count = 0;
    if (this.isSectionComplete('necesidad')) count++;
    if (this.isSectionComplete('expectativas')) count++;
    if (this.isSectionComplete('usuarios')) count++;
    if (this.isSectionComplete('recursos')) count++;
    return count;
  }

  get totalProgressPercentage(): number {
    return Math.round((this.completedSectionsCount / this.sectionsOrder.length) * 100);
  }

  get currentSectionIndex(): number {
    return this.sectionsOrder.indexOf(this.activeSection);
  }

  getSectionTitle(section: InvestigationSection): string {
    switch (section) {
      case 'necesidad': return 'Necesidad';
      case 'expectativas': return 'Expectativas';
      case 'usuarios': return 'Usuarios';
      case 'recursos': return 'Recursos';
      default: return section;
    }
  }

  getSectionSubtitle(section: InvestigationSection): string {
    switch (section) {
      case 'necesidad': return 'Problema y objetivo';
      case 'expectativas': return 'Referencias visuales';
      case 'usuarios': return 'Arquetipos y metas';
      case 'recursos': return 'Marca y archivos';
      default: return '';
    }
  }

  ngOnInit(): void {
    // Setup autosave
    this.saveSubject.pipe(
      debounceTime(1500)
    ).subscribe(() => {
      this.saveChanges();
    });

    this.route.paramMap.subscribe(params => {
      const idParam = params.get('id');
      if (idParam) {
        this.currentProjectId = Number(idParam);
        this.fetchData(this.currentProjectId);
      } else {
        this.error = true;
        this.isLoading = false;
      }
    });
  }

  private fetchData(projectId: number) {
    this.isLoading = true;
    forkJoin({
      project: this.projectService.getProjectById(projectId),
      informe: this.investigationService.getInforme(projectId).pipe(catchError(() => of({ necesidad_proyecto: 'Aún no se ha definido una necesidad.' }))),
      arquetipos: this.investigationService.getArquetipos(projectId).pipe(catchError(() => of([]))),
      recursosList: this.investigationService.getRecursos(projectId).pipe(catchError(() => of([])))
    }).subscribe({
      next: (data: any) => {
        this.project = {
          title: data.project.nombre,
          status: data.project.estado,
          type: data.project.tipo,
          client: data.project.cliente?.nombre || 'Sin cliente asignado'
        };

        this.headerBreadcrumbs = [
          { label: 'Inicio', url: '/' },
          { label: 'Proyectos', url: '/projects' },
          { label: this.project.title, active: true }
        ];

        const currentPhaseId = data.project?.fase_actual_id || 1;
        this.phases = [
          { number: 1, name: 'Investigación', subtext: 'Entradas del proyecto', status: currentPhaseId > 1 ? 'completed' : (currentPhaseId === 1 ? 'active' : 'upcoming') },
          { number: 2, name: 'Diseño Conceptual', subtext: 'Estructura y flujo', status: currentPhaseId > 2 ? 'completed' : (currentPhaseId === 2 ? 'active' : 'upcoming') },
          { number: 3, name: 'Diseño Visual', subtext: 'Estilo y componentes', status: currentPhaseId > 3 ? 'completed' : (currentPhaseId === 3 ? 'active' : 'upcoming') },
          { number: 4, name: 'Diseño Detallado', subtext: 'Prototipo de alta fidelidad', status: currentPhaseId > 4 ? 'completed' : (currentPhaseId === 4 ? 'active' : 'upcoming') },
          { number: 5, name: 'Evaluación Estética', subtext: 'Validación y ajustes', status: currentPhaseId > 5 ? 'completed' : (currentPhaseId === 5 ? 'active' : 'upcoming') }
        ];

        // Map Informe
        this.problema = data.informe.problema || '';
        this.objetivo = data.informe.objetivo || '';
        this.producto = data.informe.producto || '';
        this.expectativas = data.informe.expectativas || '';
        const rawRefs = data.informe.referencias || [];
        this.referencias = Array.isArray(rawRefs)
          ? rawRefs.map((r: any) => typeof r === 'string' ? { url: r, notas: '' } : (r || { url: '', notas: '' }))
          : [];
        this.analisisActual = data.informe.analisis_actual || '';
        this.restricciones = data.informe.restricciones || '';
        const rawIdentidad = data.informe.identidad_marca || {};
        this.identidadMarca = {
          tieneManual: false,
          nombre: '',
          colores: '',
          notas: '',
          paleta_manual: [],
          ...rawIdentidad,
          tipografia: {
            principal: '',
            secundaria: '',
            ...(rawIdentidad.tipografia || {})
          }
        };

        // Map Arquetipos
        this.usuarios = data.arquetipos.map((a: any) => {
          const partes = a.nombre ? a.nombre.split('|') : [''];
          const rawRole = partes[0].trim();
          const rawName = partes.length > 1 ? partes[1].trim() : '';
          const role = rawRole === 'Rol del Usuario' ? '' : rawRole;
          const name = rawName === 'Nombre del Usuario' ? '' : rawName;
          const needs = a.necesidades
            ? a.necesidades
                .map((n: any) => n.descripcion)
                .map((d: string) => (d === 'Necesidad principal de interfaz' ? '' : d))
            : [''];
          return {
            id: a.id,
            name: name,
            role: role,
            tag: a.etiqueta || 'General',
            needs: needs.length > 0 ? needs : ['']
          };
        });

        // Map Recursos
        this.recursos = data.recursosList.map((r: any) => {
          const nombre = r.nombre_original || '';
          const lower = nombre.toLowerCase();
          const isImage = (r.mime_type || '').startsWith('image/') || /\.(png|jpe?g|webp|gif|svg|bmp)$/i.test(lower);
          const type = lower.endsWith('.pdf') ? 'pdf' :
            (lower.endsWith('.zip') ? 'zip' : (isImage ? 'image' : 'doc'));

          const sizeLabel = r.tamano_bytes
            ? (r.tamano_bytes >= 1024 * 1024
              ? (r.tamano_bytes / (1024 * 1024)).toFixed(1) + ' MB'
              : Math.max(1, Math.round(r.tamano_bytes / 1024)) + ' KB')
            : 'Desconocido';

          const rawUrl = r.ruta_almacenamiento ? '/' + String(r.ruta_almacenamiento).replace(/\\/g, '/').replace(/^\/+/, '') : (r.url || '');

          return {
            id: r.id,
            name: nombre,
            size: sizeLabel,
            type: type,
            mimeType: r.mime_type || '',
            url: rawUrl
          };
        });

        this.isLoading = false;
      },
      error: (err) => {
        console.error('Error fetching data', err);
        this.error = true;
        this.isLoading = false;
      }
    });
  }

  triggerAutoSave(): void {
    if (!this.isLoading) {
      this.hasPendingAutoSave = true;
      this.saveSubject.next();
    }
  }

  ngOnDestroy(): void {
    if (this.hasPendingAutoSave && this.currentProjectId && !this.isLoading) {
      this.saveChanges();
    }
  }

  /**
   * Permite acceder a un paso solo si todos los pasos anteriores están completos.
   */
  canAccessSection(section: InvestigationSection): boolean {
    const targetIndex = this.sectionsOrder.indexOf(section);
    if (targetIndex <= 0) return true;
    return this.sectionsOrder.slice(0, targetIndex).every((s) => this.isSectionComplete(s));
  }

  setActiveSection(section: InvestigationSection): void {
    if (!this.canAccessSection(section)) return;
    this.activeSection = section;
    this.validationError = null;
  }

  goToNextSection(): void {
    const currentIndex = this.currentSectionIndex;
    if (currentIndex < this.sectionsOrder.length - 1) {
      const nextSection = this.sectionsOrder[currentIndex + 1];
      if (!this.canAccessSection(nextSection)) return;
      this.activeSection = nextSection;
      window.scrollTo({ top: 120, behavior: 'smooth' });
    }
  }

  goToPrevSection(): void {
    const currentIndex = this.currentSectionIndex;
    if (currentIndex > 0) {
      this.activeSection = this.sectionsOrder[currentIndex - 1];
      window.scrollTo({ top: 120, behavior: 'smooth' });
    }
  }

  saveChanges(): void {
    if (!this.currentProjectId) return;

    this.hasPendingAutoSave = false;
    this.isSaving = true;
    this.saveSuccess = false;

    const payload = {
      problema: this.problema,
      objetivo: this.objetivo,
      producto: this.producto,
      expectativas: this.expectativas,
      referencias: this.referencias,
      analisis_actual: this.analisisActual,
      restricciones: this.restricciones,
      identidad_marca: this.identidadMarca
    };

    this.investigationService.updateInforme(this.currentProjectId, payload).subscribe({
      next: () => {
        this.isSaving = false;
        this.saveSuccess = true;
        setTimeout(() => this.saveSuccess = false, 3000);
      },
      error: (err) => {
        console.error('Error al guardar', err);
        this.isSaving = false;
      }
    });
  }

  completePhase(): void {
    if (!this.currentProjectId) return;

    const firstIncompleteSection = this.sectionsOrder.find((s) => !this.isSectionComplete(s));
    if (firstIncompleteSection) {
      const sectionNames: Record<InvestigationSection, string> = {
        necesidad: '1. Necesidad',
        expectativas: '2. Expectativas',
        usuarios: '3. Usuarios',
        recursos: '4. Recursos'
      };
      this.validationError = `Por favor completa la sección "${sectionNames[firstIncompleteSection]}" antes de avanzar a la Fase 2.`;
      if (this.canAccessSection(firstIncompleteSection)) {
        this.activeSection = firstIncompleteSection;
      }
      setTimeout(() => this.validationError = null, 6000);
      return;
    }

    if (this.hasPendingAutoSave) {
      this.saveChanges();
    }

    this.isCompleting = true;
    this.projectService.updateProject(this.currentProjectId, { fase_actual_id: 2 }).subscribe({
      next: () => {
        this.isCompleting = false;
        this.isModalOpen = false;
        this.router.navigate(['/framework/projects', this.currentProjectId, 'diseno_conceptual']);
      },
      error: (err) => {
        console.error('Error al avanzar fase', err);
        this.isCompleting = false;
        this.validationError = 'Ocurrió un error al intentar avanzar de fase en el servidor.';
      }
    });
  }
}
