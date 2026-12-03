import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, ActivatedRoute, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { DragDropModule, CdkDragDrop, moveItemInArray, transferArrayItem } from '@angular/cdk/drag-drop';
import { forkJoin, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { DisenoHeaderComponent } from './components/diseno-header/diseno-header.component';
import { ProjectService } from '../../../core/services/project.service';
import { DisenoConceptualService } from '../services/diseno-conceptual.service';
import { DialogService } from '../../../core/services/dialog.service';
import {
  NodoPantalla,
  Wireframe,
  WireframeChecklistItem,
  DisenoConceptualChecklistItem,
  MulticriteriaLayoutResult,
  MulticriteriaRadarPoint,
  MulticriteriaMetricaItem
} from '../../../models/diseno-conceptual.model';
import { Phase } from '../../../shared/components/stepper/stepper.component';
import { environment } from '../../../../environments/environment';

@Component({
  selector: 'app-diseno-conceptual',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    FormsModule,
    DragDropModule,
    DisenoHeaderComponent
  ],
  templateUrl: './diseno-conceptual.component.html',
  styleUrls: ['./diseno-conceptual.component.scss']
})
export class DisenoConceptualComponent implements OnInit, OnDestroy {
  private projectService = inject(ProjectService);
  private disenoService = inject(DisenoConceptualService);
  private dialogService = inject(DialogService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  projectId!: number;
  project: any = {};
  phases: Phase[] = [];
  headerBreadcrumbs: any[] = [];

  isLoading = true;
  error = false;
  isCompleting = false;
  isSaving = false;

  // Data
  nodos: NodoPantalla[] = [];
  wireframes: Wireframe[] = [];
  projectChecklist: DisenoConceptualChecklistItem[] = [];

  // Filter & View mode
  currentView: 'kanban' | 'list' = 'kanban';
  searchTerm: string = '';
  selectedModuloFilter: string = 'todos';
  selectedTypeFilter: 'todos' | 'pantalla' | 'modulo' | 'componente' = 'todos';
  selectedParentScreenFilter: string = 'todos';

  // Kanban Columns
  altaNodos: NodoPantalla[] = [];
  mediaNodos: NodoPantalla[] = [];
  bajaNodos: NodoPantalla[] = [];
  filteredNodos: NodoPantalla[] = [];
  sinPrioridadNodos: NodoPantalla[] = [];

  // Modals state
  showCreateScreenModal = false;
  isEditingScreen = false;
  editingScreenId: number | null = null;
  expandedCardIds = new Set<number>();

  isCardExpanded(id?: number): boolean {
    return id !== undefined && this.expandedCardIds.has(id);
  }

  toggleCardDescription(id: number | undefined, event: Event): void {
    event.stopPropagation();
    if (id === undefined) return;
    if (this.expandedCardIds.has(id)) {
      this.expandedCardIds.delete(id);
    } else {
      this.expandedCardIds.add(id);
    }
  }

  // Dynamic Modules / Categories
  customModules: string[] = [];
  showNewModuleModal = false;
  newModuleNameInput = '';

  get dynamicModules(): string[] {
    const fromNodes = this.nodos.map(n => n.icono).filter(Boolean) as string[];
    const combined = Array.from(new Set([...this.customModules, ...fromNodes]));
    return combined;
  }

  get availableScreens(): NodoPantalla[] {
    return this.nodos.filter(n => (n.tipo || 'pantalla') === 'pantalla');
  }

  screenForm = {
    nombre: '',
    tipo: 'pantalla' as 'pantalla' | 'modulo' | 'componente',
    modulo: 'General',
    parentPantalla: '',
    prioridad: 'alta' as 'alta' | 'media' | 'baja',
    descripcion: ''
  };

  // Inspector Modal state
  showInspectorModal = false;
  inspectingNode: NodoPantalla | null = null;
  inspectingWireframe: Wireframe | null = null;
  activeWireframeChecklist: WireframeChecklistItem[] = [];
  newChecklistItemText = '';
  activeInspectorTab: 'aesthetic' | 'functional' | 'ngo' | 'multicriteria' = 'aesthetic';

  // --- Evaluación Multicriterio de Layout (Regresión y Entropía) state ---
  multicriteriaResult: MulticriteriaLayoutResult | null = null;
  isLoadingMulticriteria = false;
  multicriteriaError: string | null = null;
  showMulticriteriaBoxes = true;
  showMulticriteriaQuadrants = false;
  isUploadingWireframe = false;

  // Controles de superposición para Diagnóstico de Composición (Web / General):
  showNgoBoxes = true;
  showNgoQuadrants = false;

  // --- Ngo 2003 metrics state ---
  ngoResult: any = null;
  isLoadingNgo = false;
  ngoError: string | null = null;

  get formattedStatus(): string {
    const status = this.project?.status;
    if (!status) return 'En progreso';
    const formatted = status.replace(/_/g, ' ');
    return formatted.charAt(0).toUpperCase() + formatted.slice(1).toLowerCase();
  }

  // Map de estados de evaluación por wireframeId para actualización reactiva en la vista
  wireframeEvaluationMap: Map<number, {
    isEvaluated: boolean;
    completed: number;
    total: number;
    percent: number;
    ngoPercent: number | null;
    ngoQuality: string | null;
    multicriteriaPercent: number | null;
  }> = new Map();

  isWireframeEvaluated(wireframeId?: number): boolean {
    if (!wireframeId) return false;
    const stat = this.wireframeEvaluationMap.get(wireframeId);
    return stat ? stat.isEvaluated : false;
  }

  getWireframeProgress(wireframeId?: number): {
    isEvaluated: boolean;
    completed: number;
    total: number;
    percent: number;
    ngoPercent: number | null;
    ngoQuality: string | null;
    multicriteriaPercent: number | null;
  } {
    if (!wireframeId) {
      return {
        isEvaluated: false,
        completed: 0,
        total: 0,
        percent: 0,
        ngoPercent: null,
        ngoQuality: null,
        multicriteriaPercent: null
      };
    }
    return this.wireframeEvaluationMap.get(wireframeId) || {
      isEvaluated: false,
      completed: 0,
      total: 0,
      percent: 0,
      ngoPercent: null,
      ngoQuality: null,
      multicriteriaPercent: null
    };
  }

  private readSavedJson(key: string): any {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  get evaluatedWireframesCount(): number {
    let count = 0;
    const nodeIds = new Set(this.nodos.map(n => n.id));
    for (const wf of this.wireframes) {
      if (wf.id && wf.nodo_id && nodeIds.has(wf.nodo_id)) {
        if (this.isWireframeEvaluated(wf.id)) count++;
      }
    }
    return count;
  }

  private buildWireframeProgressEntry(wireframeId: number, completed: number, total: number, percent: number) {
    const wf = this.wireframes.find(w => w.id === wireframeId);
    const ngoSaved = wf?.ngo_result ?? this.readSavedJson(`ngo_eval_${this.projectId}_${wireframeId}`);
    const multiSaved = wf?.multicriteria_result ?? this.readSavedJson(`multicriteria_eval_${this.projectId}_${wireframeId}`);

    const ngoPercent = ngoSaved?.metrics?.OM !== undefined ? this.getNgoPercent(ngoSaved.metrics.OM) : null;
    const ngoQuality = ngoSaved?.nivel_calidad || null;
    const multicriteriaPercent = multiSaved?.score_regresion !== undefined ? Math.round(Number(multiSaved.score_regresion)) : null;
    const isEvaluated = completed > 0 || !!ngoSaved || !!multiSaved;

    return {
      isEvaluated,
      completed,
      total,
      percent,
      ngoPercent,
      ngoQuality,
      multicriteriaPercent
    };
  }

  private setWireframeSavedResult(
    wireframeId: number,
    field: 'ngo_result' | 'multicriteria_result',
    storageKey: string,
    result: any
  ): void {
    const wfInList = this.wireframes.find(w => w.id === wireframeId);
    if (wfInList) {
      wfInList[field] = result;
    }
    if (this.inspectingWireframe?.id === wireframeId) {
      this.inspectingWireframe[field] = result;
    }
    try {
      localStorage.setItem(storageKey, JSON.stringify(result));
    } catch { }
    this.updateWireframeEvaluationCache(wireframeId, this.activeWireframeChecklist);
  }

  private updateWireframeEvaluationCache(wireframeId: number, items: WireframeChecklistItem[]): void {
    const total = items.length;
    const completed = items.filter(c => c.estado === 'aceptado').length;
    const percent = total > 0 ? Math.round((completed / total) * 100) : 0;
    this.wireframeEvaluationMap.set(wireframeId, this.buildWireframeProgressEntry(wireframeId, completed, total, percent));
  }

  // --- STATS COMPUTED ---
  get totalElementsCount(): number {
    return this.nodos.length;
  }

  get totalScreensCount(): number {
    return this.nodos.filter(n => (n.tipo || 'pantalla') === 'pantalla').length;
  }

  get totalModulesCount(): number {
    return this.nodos.filter(n => n.tipo === 'modulo').length;
  }

  get totalComponentsCount(): number {
    return this.nodos.filter(n => n.tipo === 'componente').length;
  }

  get highPriorityCount(): number {
    return this.altaNodos.length;
  }

  get mediumPriorityCount(): number {
    return this.mediaNodos.length;
  }

  get lowPriorityCount(): number {
    return this.bajaNodos.length;
  }

  get wireframesAttachedCount(): number {
    const nodeIds = new Set(this.nodos.map(n => n.id));
    return this.wireframes.filter(w => w.nodo_id && nodeIds.has(w.nodo_id)).length;
  }

  ngOnInit(): void {
    this.route.paramMap.subscribe(params => {
      const idParam = params.get('id');
      if (idParam) {
        this.projectId = Number(idParam);
        this.loadProject(this.projectId);
        this.loadPhaseData();
      } else {
        this.error = true;
        this.isLoading = false;
      }
    });
  }

  private loadProject(projectId: number): void {
    this.projectService.getProjectById(projectId).subscribe({
      next: (projectData: any) => {
        this.project = {
          id: projectData.id,
          title: projectData.nombre,
          status: projectData.estado,
          type: projectData.tipo,
          client: projectData.cliente?.nombre || 'Sin cliente asignado'
        };

        this.headerBreadcrumbs = [
          { label: 'Inicio', url: '/' },
          { label: 'Proyectos', url: '/projects' },
          { label: this.project.title, active: true }
        ];

        const currentPhaseId = projectData?.fase_actual_id || 1;
        this.phases = [
          { number: 1, name: 'Investigación', subtext: 'Entradas del proyecto', status: currentPhaseId > 1 ? 'completed' : (currentPhaseId === 1 ? 'active' : 'upcoming') },
          { number: 2, name: 'Diseño Conceptual', subtext: 'Estructura y flujo', status: currentPhaseId > 2 ? 'completed' : (currentPhaseId === 2 ? 'active' : 'upcoming') },
          { number: 3, name: 'Diseño Visual', subtext: 'Estilo y componentes', status: currentPhaseId > 3 ? 'completed' : (currentPhaseId === 3 ? 'active' : 'upcoming') },
          { number: 4, name: 'Diseño Detallado', subtext: 'Prototipo de alta fidelidad', status: currentPhaseId > 4 ? 'completed' : (currentPhaseId === 4 ? 'active' : 'upcoming') },
          { number: 5, name: 'Evaluación Estética', subtext: 'Validación y ajustes', status: currentPhaseId > 5 ? 'completed' : (currentPhaseId === 5 ? 'active' : 'upcoming') }
        ];
      },
      error: () => {
        this.project = {
          title: 'Proyecto',
          status: 'En progreso',
          type: 'Web',
          client: 'Cliente Interno'
        };
      }
    });
  }

  loadPhaseData(): void {
    this.isLoading = true;

    forkJoin({
      nodos: this.disenoService.getNodos(this.projectId).pipe(catchError(() => of([]))),
      wireframes: this.disenoService.getWireframes(this.projectId).pipe(catchError(() => of([]))),
      checklist: this.disenoService.getProjectChecklist(this.projectId).pipe(catchError(() => of([]))),
      customModules: this.disenoService.getCustomModules(this.projectId).pipe(catchError(() => of([])))
    }).subscribe({
      next: (res) => {
        this.nodos = res.nodos || [];
        this.wireframes = (res.wireframes || []).map(w => {
          if (w.archivo_url && !w.base64Data) {
            w.base64Data = environment.apiUrl + w.archivo_url;
          }
          return w;
        });
        this.projectChecklist = res.checklist || [];

        // Cargar módulos personalizados desde BD (con respaldo/migración desde localStorage)
        const serverModules = Array.isArray(res.customModules) ? res.customModules : [];
        if (serverModules.length > 0) {
          this.customModules = serverModules;
          try {
            localStorage.setItem('custom_modules_' + this.projectId, JSON.stringify(this.customModules));
          } catch { }
        } else {
          const savedModules = localStorage.getItem('custom_modules_' + this.projectId);
          if (savedModules) {
            try {
              const localMods = JSON.parse(savedModules);
              if (Array.isArray(localMods) && localMods.length > 0) {
                this.customModules = localMods;
                this.disenoService.updateCustomModules(this.projectId, localMods).subscribe();
              }
            } catch (e) { }
          }
        }

        // Hidratar inmediatamente las evaluaciones persistidas desde BD
        this.wireframes.forEach(wf => {
          if (wf.id) {
            this.updateWireframeEvaluationCache(wf.id, wf.checklist_items || []);
          }
        });

        this.organizeColumns();
        this.isLoading = false;

        // Refrescar listas de chequeo de los wireframes para asegurar sincronización exacta
        this.wireframes.forEach(wf => {
          if (wf.id) {
            this.disenoService.getWireframeChecklist(this.projectId, wf.id).subscribe({
              next: (items) => this.updateWireframeEvaluationCache(wf.id!, items || []),
              error: () => this.updateWireframeEvaluationCache(wf.id!, wf.checklist_items || [])
            });
          }
        });
      },
      error: (err) => {
        console.error('Error al cargar datos de Fase 2', err);
        this.isLoading = false;
      }
    });
  }

  organizeColumns(): void {
    const search = this.searchTerm.trim().toLowerCase();
    const typeFilter = this.selectedTypeFilter;
    const parentFilter = this.selectedParentScreenFilter;
    const moduloFilter = this.selectedModuloFilter;

    const filtered = this.nodos.filter(n => {
      const nodoType = (n.tipo || 'pantalla') as 'pantalla' | 'modulo' | 'componente';
      const matchSearch = !search ||
        (n.nombre && n.nombre.toLowerCase().includes(search)) ||
        (n.descripcion && n.descripcion.toLowerCase().includes(search)) ||
        (n.icono && n.icono.toLowerCase().includes(search));

      const matchType = typeFilter === 'todos' || nodoType === typeFilter;

      const matchParent = parentFilter === 'todos' ||
        (nodoType === 'pantalla' && n.nombre === parentFilter) ||
        (n.icono && n.icono === parentFilter);

      const matchModulo = moduloFilter === 'todos' || (n.icono && n.icono === moduloFilter);

      return matchSearch && matchType && matchParent && matchModulo;
    });

    this.altaNodos = filtered.filter(n => n.prioridad === 'alta');
    this.mediaNodos = filtered.filter(n => n.prioridad === 'media');
    this.bajaNodos = filtered.filter(n => n.prioridad === 'baja');
    this.sinPrioridadNodos = filtered.filter(n => !n.prioridad);
    this.filteredNodos = filtered;
  }

  setTypeFilter(type: 'todos' | 'pantalla' | 'modulo' | 'componente'): void {
    this.selectedTypeFilter = type;
    this.organizeColumns();
  }

  onParentScreenFilterChange(parent: string): void {
    this.selectedParentScreenFilter = parent;
    this.organizeColumns();
  }

  onSearchChange(): void {
    this.organizeColumns();
  }

  onModuloFilterChange(modulo: string): void {
    this.selectedModuloFilter = modulo;
    this.organizeColumns();
  }

  getNodeTypeInfo(nodo: NodoPantalla): { label: string; badgeClass: string; type: 'pantalla' | 'modulo' | 'componente' } {
    const tipo = (nodo.tipo as 'pantalla' | 'modulo' | 'componente') || 'pantalla';
    if (tipo === 'modulo') {
      return { label: 'Módulo', badgeClass: 'bg-indigo bg-opacity-10 text-indigo border border-indigo border-opacity-25', type: 'modulo' };
    }
    if (tipo === 'componente') {
      return { label: 'Componente UI', badgeClass: 'bg-purple bg-opacity-10 text-purple border border-purple border-opacity-25', type: 'componente' };
    }
    return { label: 'Pantalla', badgeClass: 'bg-primary bg-opacity-10 text-primary border border-primary border-opacity-25', type: 'pantalla' };
  }

  // --- DRAG & DROP ENTRE COLUMNAS KANBAN ---
  onCardDrop(event: CdkDragDrop<NodoPantalla[]>, targetPriority: 'alta' | 'media' | 'baja'): void {
    if (event.previousContainer === event.container) {
      moveItemInArray(event.container.data, event.previousIndex, event.currentIndex);
    } else {
      const movedItem = event.previousContainer.data[event.previousIndex];
      transferArrayItem(
        event.previousContainer.data,
        event.container.data,
        event.previousIndex,
        event.currentIndex
      );

      movedItem.prioridad = targetPriority;

      if (movedItem.id) {
        this.disenoService.updateNodo(this.projectId, movedItem.id, {
          nombre: movedItem.nombre,
          tipo: movedItem.tipo,
          icono: movedItem.icono,
          prioridad: targetPriority
        }).subscribe({
          next: () => {
            const n = this.nodos.find(item => item.id === movedItem.id);
            if (n) n.prioridad = targetPriority;
          },
          error: (err) => console.error('Error al actualizar prioridad', err)
        });
      }
    }
  }

  // --- WIREFRAME HELPERS ---
  getWireframeForNode(nodeId?: number): Wireframe | undefined {
    if (!nodeId) return undefined;
    return this.wireframes.find(w => w.nodo_id === nodeId);
  }

  uploadWireframeForNode(event: any, nodo: NodoPantalla): void {
    const file = event.target.files?.[0];
    if (!file || !nodo.id) return;

    this.isUploadingWireframe = true;

    this.disenoService.createWireframe(this.projectId, file, nodo.id).subscribe({
      next: (wf: Wireframe) => {
        if (wf.archivo_url) {
          wf.base64Data = environment.apiUrl + wf.archivo_url;
        }
        wf.nodo_id = nodo.id;

        // Remove any existing wireframe mapped to this node
        this.wireframes = this.wireframes.filter(w => w.nodo_id !== nodo.id);
        this.wireframes.unshift(wf);

        if (this.showInspectorModal && this.inspectingNode?.id === nodo.id) {
          this.inspectingWireframe = wf;
          this.ngoResult = null;
          this.multicriteriaResult = null;
          this.ngoError = null;
          this.multicriteriaError = null;
          if (wf.id) {
            this.loadChecklistForWireframe(wf.id);
          }
        }

        this.isUploadingWireframe = false;
        if (event?.target) {
          event.target.value = '';
        }
      },
      error: (err) => {
        console.error('Error subiendo wireframe', err);
        this.isUploadingWireframe = false;
        this.dialogService.error('Hubo un error al subir el wireframe.');
      }
    });
  }

  async deleteWireframe(wireframeId?: number, event?: Event): Promise<void> {
    if (event) event.stopPropagation();
    if (!wireframeId) return;

    const confirmed = await this.dialogService.confirm({
      title: '¿Eliminar wireframe?',
      message: '¿Deseas eliminar este wireframe? Esta acción no se puede deshacer.',
      confirmText: 'Sí, eliminar',
      cancelText: 'Cancelar',
      type: 'danger'
    });
    if (!confirmed) return;

    this.disenoService.deleteWireframe(this.projectId, wireframeId).subscribe({
      next: () => {
        this.wireframes = this.wireframes.filter(w => w.id !== wireframeId);
        if (this.inspectingWireframe?.id === wireframeId) {
          this.closeInspector();
        }
        this.dialogService.success('Wireframe eliminado correctamente.');
      },
      error: (err) => {
        console.error('Error eliminando wireframe', err);
        this.dialogService.error('Ocurrió un error al eliminar el wireframe.');
      }
    });
  }

  // --- GESTIÓN DINÁMICA DE MÓDULOS ---
  getModuleScreensCount(modulo: string): number {
    return this.nodos.filter(n => n.icono === modulo).length;
  }

  addNewModule(): void {
    const name = this.newModuleNameInput.trim();
    if (!name) return;
    if (!this.dynamicModules.includes(name)) {
      this.customModules.push(name);
      try {
        localStorage.setItem('custom_modules_' + this.projectId, JSON.stringify(this.customModules));
      } catch { }
      this.disenoService.updateCustomModules(this.projectId, this.customModules).subscribe();
    }
    this.selectedModuloFilter = name;
    this.newModuleNameInput = '';
    this.showNewModuleModal = false;
    this.organizeColumns();
  }

  async deleteModule(modulo: string, event?: Event): Promise<void> {
    if (event) event.stopPropagation();
    const count = this.getModuleScreensCount(modulo);
    if (count > 0) {
      this.dialogService.warning(
        `No puedes eliminar el módulo "${modulo}" porque contiene ${count} pantalla(s).\nReasigna o elimina esas pantallas primero.`,
        'Módulo no vacío'
      );
      return;
    }
    const confirmed = await this.dialogService.confirm({
      title: '¿Eliminar módulo?',
      message: `¿Deseas eliminar el módulo "${modulo}"?`,
      confirmText: 'Sí, eliminar',
      cancelText: 'Cancelar',
      type: 'danger'
    });
    if (!confirmed) return;

    this.customModules = this.customModules.filter(m => m !== modulo);
    try {
      localStorage.setItem('custom_modules_' + this.projectId, JSON.stringify(this.customModules));
    } catch { }
    this.disenoService.updateCustomModules(this.projectId, this.customModules).subscribe();
    if (this.selectedModuloFilter === modulo) {
      this.selectedModuloFilter = 'todos';
    }
    this.organizeColumns();
  }

  // --- MODAL CREAR / EDITAR ELEMENTO (PANTALLA / MÓDULO / COMPONENTE) ---
  openCreateScreenModal(defaultPriority: 'alta' | 'media' | 'baja' = 'alta', defaultType: 'pantalla' | 'modulo' | 'componente' = 'pantalla'): void {
    this.isEditingScreen = false;
    this.editingScreenId = null;
    const defaultParent = this.selectedParentScreenFilter !== 'todos'
      ? this.selectedParentScreenFilter
      : (this.availableScreens[0]?.nombre || 'Global (Reusable)');

    this.screenForm = {
      nombre: '',
      tipo: defaultType,
      modulo: 'General',
      parentPantalla: defaultParent,
      prioridad: defaultPriority,
      descripcion: ''
    };
    this.showCreateScreenModal = true;
  }

  openEditScreenModal(nodo: NodoPantalla, event?: Event): void {
    if (event) event.stopPropagation();
    this.isEditingScreen = true;
    this.editingScreenId = nodo.id || null;
    const tipo = (nodo.tipo as 'pantalla' | 'modulo' | 'componente') || 'pantalla';
    this.screenForm = {
      nombre: nodo.nombre,
      tipo: tipo,
      modulo: nodo.icono || 'General',
      parentPantalla: nodo.icono || (this.availableScreens[0]?.nombre || 'Global (Reusable)'),
      prioridad: (nodo.prioridad as 'alta' | 'media' | 'baja') || 'alta',
      descripcion: nodo.descripcion || ''
    };
    this.showCreateScreenModal = true;
  }

  closeCreateScreenModal(): void {
    this.showCreateScreenModal = false;
  }

  saveScreen(): void {
    if (!this.screenForm.nombre.trim()) {
      this.dialogService.warning('Por favor ingresa un nombre para el elemento de interfaz.', 'Nombre Requerido');
      return;
    }

    this.isSaving = true;
    const parentVal = this.screenForm.tipo === 'pantalla'
      ? (this.screenForm.modulo || 'General')
      : (this.screenForm.parentPantalla || 'Global (Reusable)');

    if (this.isEditingScreen && this.editingScreenId) {
      // Actualizar
      this.disenoService.updateNodo(this.projectId, this.editingScreenId, {
        nombre: this.screenForm.nombre.trim(),
        tipo: this.screenForm.tipo,
        icono: parentVal,
        prioridad: this.screenForm.prioridad,
        descripcion: this.screenForm.descripcion.trim()
      }).subscribe({
        next: (updated) => {
          const idx = this.nodos.findIndex(n => n.id === this.editingScreenId);
          if (idx !== -1) {
            this.nodos[idx] = { ...this.nodos[idx], ...updated };
            this.organizeColumns();
          }
          this.isSaving = false;
          this.closeCreateScreenModal();
        },
        error: (err) => {
          console.error('Error al actualizar elemento', err);
          this.isSaving = false;
          this.dialogService.error('No se pudo actualizar el elemento. Verifica los datos e inténtalo nuevamente.');
        }
      });
    } else {
      // Crear nueva
      const newNodo: NodoPantalla = {
        nombre: this.screenForm.nombre.trim(),
        tipo: this.screenForm.tipo,
        icono: parentVal,
        prioridad: this.screenForm.prioridad,
        descripcion: this.screenForm.descripcion.trim(),
        pos_x: 0,
        pos_y: 0,
        estado_verificacion: 'pendiente'
      };

      this.disenoService.createNodo(this.projectId, newNodo).subscribe({
        next: (created) => {
          this.nodos.push(created);
          this.organizeColumns();
          this.isSaving = false;
          this.closeCreateScreenModal();
        },
        error: (err) => {
          console.error('Error al crear elemento', err);
          this.isSaving = false;
          this.dialogService.error('No se pudo crear el elemento. Verifica los datos e inténtalo nuevamente.');
        }
      });
    }
  }

  async deleteScreen(nodo: NodoPantalla, event?: Event): Promise<void> {
    if (event) event.stopPropagation();
    if (!nodo.id) return;

    const confirmed = await this.dialogService.confirm({
      title: '¿Eliminar pantalla?',
      message: `¿Estás seguro de eliminar la pantalla "${nodo.nombre}"?`,
      confirmText: 'Sí, eliminar',
      cancelText: 'Cancelar',
      type: 'danger'
    });
    if (!confirmed) return;

    this.disenoService.deleteNodo(this.projectId, nodo.id).subscribe({
      next: () => {
        this.nodos = this.nodos.filter(n => n.id !== nodo.id);
        this.organizeColumns();
        this.dialogService.success(`Pantalla "${nodo.nombre}" eliminada.`);
      },
      error: (err) => {
        console.error('Error al eliminar pantalla', err);
        this.dialogService.error('Ocurrió un error al eliminar la pantalla.');
      }
    });
  }

  // --- INSPECTOR MODAL (VALIDACIÓN ESTÉTICA Y REQUISITOS) ---
  openInspector(nodo: NodoPantalla, event?: Event, preserveTab: boolean = false): void {
    if (event) event.stopPropagation();

    const currentTab = this.activeInspectorTab;
    this.inspectingNode = nodo;
    this.inspectingWireframe = this.getWireframeForNode(nodo.id) || null;
    this.activeInspectorTab = preserveTab ? currentTab : 'aesthetic';
    this.showInspectorModal = true;

    // Limpiar errores y estados de interacción previos al cambiar de pantalla
    this.ngoError = null;
    this.multicriteriaError = null;

    if (this.inspectingWireframe?.id) {
      const wfId = this.inspectingWireframe.id;
      // Priorizar resultados persistidos en base de datos, con respaldo en localStorage
      this.ngoResult = this.inspectingWireframe.ngo_result ?? this.readSavedJson(`ngo_eval_${this.projectId}_${wfId}`);
      this.multicriteriaResult = this.inspectingWireframe.multicriteria_result ?? this.readSavedJson(`multicriteria_eval_${this.projectId}_${wfId}`);

      this.loadChecklistForWireframe(wfId);
    } else {
      this.activeWireframeChecklist = [];
      this.ngoResult = null;
      this.multicriteriaResult = null;
    }
  }

  closeInspector(): void {
    this.showInspectorModal = false;
    this.inspectingNode = null;
    this.inspectingWireframe = null;
    this.activeWireframeChecklist = [];
    this.ngoResult = null;
    this.ngoError = null;
    this.multicriteriaResult = null;
    this.multicriteriaError = null;
    this.isLoadingMulticriteria = false;
  }

  loadChecklistForWireframe(wireframeId: number): void {
    this.disenoService.getWireframeChecklist(this.projectId, wireframeId).subscribe({
      next: (items) => {
        this.activeWireframeChecklist = items || [];
        this.updateWireframeEvaluationCache(wireframeId, this.activeWireframeChecklist);
      },
      error: (err) => console.error('Error cargando checklist de wireframe', err)
    });
  }

  toggleWireframeCheck(item: WireframeChecklistItem): void {
    if (!this.inspectingWireframe?.id || !item.id) return;
    const wfId = this.inspectingWireframe.id;

    const newStatus = item.estado === 'aceptado' ? 'pendiente' : 'aceptado';
    item.estado = newStatus;
    this.updateWireframeEvaluationCache(wfId, this.activeWireframeChecklist);

    this.disenoService.updateWireframeChecklistItem(
      this.projectId,
      wfId,
      item.id,
      { estado: newStatus }
    ).subscribe({
      next: () => {
        this.updateWireframeEvaluationCache(wfId, this.activeWireframeChecklist);
      },
      error: () => {
        // Revertir si hay error
        item.estado = newStatus === 'aceptado' ? 'pendiente' : 'aceptado';
        this.updateWireframeEvaluationCache(wfId, this.activeWireframeChecklist);
      }
    });
  }

  addWireframeChecklistItem(): void {
    if (!this.newChecklistItemText.trim() || !this.inspectingWireframe?.id) return;

    const newItem: WireframeChecklistItem = {
      pregunta: this.newChecklistItemText.trim(),
      origen: 'manual',
      estado: 'pendiente'
    };

    this.disenoService.createWireframeChecklistItem(this.projectId, this.inspectingWireframe.id, newItem).subscribe({
      next: (created) => {
        this.activeWireframeChecklist.push(created);
        this.newChecklistItemText = '';
      },
      error: (err) => console.error('Error al agregar item de checklist', err)
    });
  }

  // Checklists & NGO / Multicriteria states
  isRegeneratingChecklist = false;

  toggleProjectCheck(item: DisenoConceptualChecklistItem): void {
    if (!item.id) return;
    const newStatus = item.estado === 'aceptado' ? 'pendiente' : 'aceptado';
    item.estado = newStatus;

    this.disenoService.updateProjectChecklistItem(this.projectId, item.id, { estado: newStatus }).subscribe({
      error: () => {
        item.estado = newStatus === 'aceptado' ? 'pendiente' : 'aceptado';
      }
    });
  }

  regenerateProjectChecklist(): void {
    if (!this.projectId || this.isRegeneratingChecklist) return;
    this.isRegeneratingChecklist = true;
    this.disenoService.regenerateProjectChecklist(this.projectId).subscribe({
      next: (items) => {
        this.projectChecklist = items || [];
        this.isRegeneratingChecklist = false;
      },
      error: (err) => {
        console.error('Error regenerando checklist de Fase 1', err);
        this.isRegeneratingChecklist = false;
        this.dialogService.error('No se pudo actualizar la lista de requisitos.');
      }
    });
  }

  navigateInspector(direction: 'prev' | 'next'): void {
    if (!this.inspectingNode) return;
    const currentIndex = this.nodos.findIndex(n => n.id === this.inspectingNode?.id);
    if (currentIndex === -1) return;

    let targetIndex = direction === 'next' ? currentIndex + 1 : currentIndex - 1;
    if (targetIndex < 0) targetIndex = this.nodos.length - 1;
    if (targetIndex >= this.nodos.length) targetIndex = 0;

    const targetNode = this.nodos[targetIndex];
    this.openInspector(targetNode, undefined, true);
  }

  getAestheticChecklistStats(): { completed: number, total: number, percent: number } {
    const total = this.activeWireframeChecklist.length;
    if (total === 0) return { completed: 0, total: 0, percent: 0 };
    const completed = this.activeWireframeChecklist.filter(c => c.estado === 'aceptado').length;
    const percent = Math.round((completed / total) * 100);
    return { completed, total, percent };
  }

  // --- NGO ET AL. 2003 EVALUATION ---
  evaluateNgo(): void {
    if (!this.inspectingWireframe?.id) return;
    this.isLoadingNgo = true;
    this.ngoResult = null;
    this.ngoError = null;

    this.disenoService.evaluateWireframeNgo(this.projectId, this.inspectingWireframe.id).subscribe({
      next: (result) => {
        this.ngoResult = result;
        this.isLoadingNgo = false;
        if (this.inspectingWireframe?.id) {
          this.setWireframeSavedResult(
            this.inspectingWireframe.id,
            'ngo_result',
            `ngo_eval_${this.projectId}_${this.inspectingWireframe.id}`,
            result
          );
        }
      },
      error: (err) => {
        this.ngoError = err?.error?.detail || 'Error al calcular las métricas de Ngo.';
        this.isLoadingNgo = false;
      }
    });
  }

  getNgoPercent(value: number): number {
    return Math.round((value || 0) * 100);
  }

  getNgoBarClass(value: number): string {
    if (value >= 0.75) return 'bg-success';
    if (value >= 0.50) return 'bg-warning';
    return 'bg-danger';
  }


  toggleNgoBoxes(): void {
    this.showNgoBoxes = !this.showNgoBoxes;
  }

  toggleNgoQuadrants(): void {
    this.showNgoQuadrants = !this.showNgoQuadrants;
  }

  // --- PROPUESTA CONCEPTUAL (DOCUMENTO DE SALIDA DE FASE 2) ---
  showPropuestaModal = false;
  today: Date = new Date();

  get highPriorityNodos(): NodoPantalla[] {
    return this.nodos.filter(n => n.prioridad === 'alta');
  }

  get mediumPriorityNodos(): NodoPantalla[] {
    return this.nodos.filter(n => n.prioridad === 'media');
  }

  get lowPriorityNodos(): NodoPantalla[] {
    return this.nodos.filter(n => n.prioridad === 'baja');
  }

  openPropuestaConceptualModal(): void {
    // Asegurar que los puntajes de evaluación más recientes estén sincronizados antes de abrir el documento
    for (const wf of this.wireframes) {
      if (!wf.id) continue;
      const existing = this.wireframeEvaluationMap.get(wf.id);
      this.wireframeEvaluationMap.set(
        wf.id,
        this.buildWireframeProgressEntry(wf.id, existing?.completed || 0, existing?.total || 0, existing?.percent || 0)
      );
    }

    this.showPropuestaModal = true;
    document.body.classList.add('modal-propuesta-open');
  }

  closePropuestaConceptualModal(): void {
    this.showPropuestaModal = false;
    document.body.classList.remove('modal-propuesta-open');
  }

  ngOnDestroy(): void {
    document.body.classList.remove('modal-propuesta-open');
  }



  printPropuesta(): void {
    document.body.classList.add('modal-propuesta-open');
    setTimeout(() => {
      window.print();
    }, 100);
  }

  getModulesForScreen(screenName: string): NodoPantalla[] {
    return this.nodos.filter(n => n.tipo === 'modulo' && n.icono === screenName);
  }

  getComponentsForScreen(screenName: string): NodoPantalla[] {
    return this.nodos.filter(n => n.tipo === 'componente' && n.icono === screenName);
  }

  get globalComponents(): NodoPantalla[] {
    return this.nodos.filter(n => n.tipo === 'componente' && (!n.icono || n.icono === 'Global (Reusable)' || n.icono === 'General'));
  }

  get unassignedModules(): NodoPantalla[] {
    const screenNames = new Set(this.availableScreens.map(s => s.nombre));
    return this.nodos.filter(n => n.tipo === 'modulo' && (!n.icono || !screenNames.has(n.icono)));
  }

  // --- EVALUACIÓN MULTICRITERIO DE LAYOUT (REGRESIÓN & ENTROPÍA) ---
  evaluateMulticriteria(): void {
    if (!this.inspectingWireframe?.id) return;
    this.isLoadingMulticriteria = true;
    this.multicriteriaResult = null;
    this.multicriteriaError = null;

    this.disenoService.evaluateWireframeMulticriteria(this.projectId, this.inspectingWireframe.id).subscribe({
      next: (result) => {
        this.multicriteriaResult = result;
        this.isLoadingMulticriteria = false;
        if (this.inspectingWireframe?.id) {
          this.setWireframeSavedResult(
            this.inspectingWireframe.id,
            'multicriteria_result',
            `multicriteria_eval_${this.projectId}_${this.inspectingWireframe.id}`,
            result
          );
        }
      },
      error: (err) => {
        this.multicriteriaError = err?.error?.detail || 'Error al calcular la evaluación multicriterio.';
        this.isLoadingMulticriteria = false;
      }
    });
  }

  toggleMulticriteriaBoxes(): void {
    this.showMulticriteriaBoxes = !this.showMulticriteriaBoxes;
  }

  toggleMulticriteriaQuadrants(): void {
    this.showMulticriteriaQuadrants = !this.showMulticriteriaQuadrants;
  }

  getMulticriteriaMetricList(): MulticriteriaMetricaItem[] {
    if (!this.multicriteriaResult?.interpretaciones) return [];
    return Object.values(this.multicriteriaResult.interpretaciones);
  }

  getMulticriteriaQualityBadgeClass(level: string): string {
    switch (level) {
      case 'Óptima': return 'bg-success text-white';
      case 'Alta': return 'bg-primary text-white';
      case 'Media': return 'bg-warning text-dark';
      case 'Baja': return 'bg-danger text-white';
      default: return 'bg-secondary text-white';
    }
  }

  getMulticriteriaRelevancia(item: MulticriteriaMetricaItem): { label: string; badgeClass: string; icon: string } {
    if (item.nivel_relevancia === 'Alta' || item.codigo === 'VS' || item.codigo === 'SI' || item.codigo === 'PR') {
      return { label: 'Alta Relevancia', badgeClass: 'bg-primary-subtle text-primary border border-primary-subtle', icon: '⭐' };
    }
    if (item.nivel_relevancia === 'Media' || item.codigo === 'BA' || item.codigo === 'UN') {
      return { label: 'Relevancia Media', badgeClass: 'bg-warning-subtle text-warning-emphasis border border-warning-subtle', icon: '✦' };
    }
    return { label: 'Relevancia Secundaria', badgeClass: 'bg-light text-secondary border', icon: '•' };
  }

  getMulticriteriaMetricName(item: MulticriteriaMetricaItem): string {
    const names: Record<string, string> = {
      DE: 'Espacio Libre y Densidad',
      VS: 'Simetría Izquierda / Derecha',
      BA: 'Equilibrio Visual (Balance)',
      PR: 'Proporción y Formas',
      UN: 'Uniformidad de Márgenes',
      SI: 'Alineación en Filas y Columnas',
      SE: 'Secuencia de Lectura'
    };
    return names[item.codigo] || item.nombre;
  }

  getMulticriteriaMetricDescription(item: MulticriteriaMetricaItem): string {
    if (item.codigo === 'DE') {
      return 'Mide la proporción entre contenido y espacios vacíos. Lo ideal es que cerca del 50% sea contenido y el resto espacio libre para una lectura cómoda y descansada.';
    }
    return item.descripcion;
  }

  getPercepcionImpactText(item: MulticriteriaMetricaItem): string {
    const absVal = Math.abs(item.peso_regresion);
    if (item.codigo === 'VS' || item.codigo === 'SI') return `${absVal}% · Muy Alto`;
    if (item.codigo === 'PR') return `${absVal}% · Alto`;
    if (item.codigo === 'BA' || item.codigo === 'UN') return `${absVal}% · Moderado`;
    return `${absVal}% · Secundario`;
  }

  // --- SVG RADAR HELPERS ---
  getRadarPolygonPoints(radarData?: MulticriteriaRadarPoint[], center = 160, radius = 95): string {
    if (!radarData || radarData.length === 0) return '';
    const n = radarData.length;
    const angleStep = (Math.PI * 2) / n;
    return radarData.map((d, i) => {
      const angle = i * angleStep - Math.PI / 2;
      const r = Math.min(Math.max(d.valor || 0, 0), 1) * radius;
      const x = center + r * Math.cos(angle);
      const y = center + r * Math.sin(angle);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    }).join(' ');
  }

  getRadarGridPoints(fraction: number, center = 160, radius = 95): string {
    const n = 7;
    const angleStep = (Math.PI * 2) / n;
    const points: string[] = [];
    for (let i = 0; i < n; i++) {
      const angle = i * angleStep - Math.PI / 2;
      const r = fraction * radius;
      const x = center + r * Math.cos(angle);
      const y = center + r * Math.sin(angle);
      points.push(`${x.toFixed(1)},${y.toFixed(1)}`);
    }
    return points.join(' ');
  }

  getRadarAxisLine(index: number, total = 7, center = 160, radius = 95): { x1: number; y1: number; x2: number; y2: number } {
    const angleStep = (Math.PI * 2) / total;
    const angle = index * angleStep - Math.PI / 2;
    return {
      x1: center,
      y1: center,
      x2: Number((center + radius * Math.cos(angle)).toFixed(1)),
      y2: Number((center + radius * Math.sin(angle)).toFixed(1))
    };
  }

  getRadarLabelPosition(index: number, total = 7, center = 160, radius = 95, offset = 26): { x: number; y: number; anchor: string; dy: string } {
    const angleStep = (Math.PI * 2) / total;
    const angle = index * angleStep - Math.PI / 2;
    const r = radius + offset;
    const x = Number((center + r * Math.cos(angle)).toFixed(1));
    const y = Number((center + r * Math.sin(angle)).toFixed(1));
    let anchor = 'middle';
    if (Math.cos(angle) > 0.25) anchor = 'start';
    else if (Math.cos(angle) < -0.25) anchor = 'end';

    let dy = '0.35em';
    if (Math.sin(angle) < -0.7) dy = '0';
    else if (Math.sin(angle) > 0.7) dy = '0.8em';

    return { x, y, anchor, dy };
  }

  getRadarPointCoord(index: number, value: number, total = 7, center = 160, radius = 95): { x: number; y: number } {
    const angleStep = (Math.PI * 2) / total;
    const angle = index * angleStep - Math.PI / 2;
    const r = Math.min(Math.max(value || 0, 0), 1) * radius;
    return {
      x: Number((center + r * Math.cos(angle)).toFixed(1)),
      y: Number((center + r * Math.sin(angle)).toFixed(1))
    };
  }

  // --- AVANZAR A FASE 3 ---
  async completePhase(): Promise<void> {
    if (!this.projectId) return;

    if (this.nodos.length === 0) {
      this.dialogService.warning(
        'Por favor agrega al menos una pantalla en la arquitectura conceptual antes de avanzar.',
        'Arquitectura Incompleta'
      );
      return;
    }

    if (this.altaNodos.length === 0) {
      const confirmed = await this.dialogService.confirm({
        title: 'Sin pantallas de Alta Prioridad',
        message: 'No tienes ninguna pantalla clasificada con Prioridad Alta (MVP).\n¿Deseas continuar a la siguiente fase de todas formas?',
        confirmText: 'Continuar de todos modos',
        cancelText: 'Volver y revisar',
        type: 'warning'
      });
      if (!confirmed) {
        return;
      }
    }

    this.isCompleting = true;

    this.projectService.updateProject(this.projectId, { fase_actual_id: 3 }).subscribe({
      next: () => {
        this.isCompleting = false;
        this.router.navigate(['/framework/projects', this.projectId, 'visual']);
      },
      error: (err) => {
        console.error('Error al avanzar fase', err);
        this.isCompleting = false;
        this.dialogService.error('Ocurrió un error al intentar avanzar a la Fase 3.');
      }
    });
  }
}
