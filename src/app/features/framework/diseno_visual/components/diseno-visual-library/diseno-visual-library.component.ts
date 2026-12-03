import { Component, OnInit, inject, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DisenoVisualService, VisualDesignStep } from '../../services/diseno-visual.service';
import { InvestigationService } from '../../../services/investigation.service';
import { DisenoVisualColorsComponent } from './components/diseno-visual-colors/diseno-visual-colors.component';
import { DisenoVisualTypographyComponent } from './components/diseno-visual-typography/diseno-visual-typography.component';
import { DisenoVisualWcagComponent } from './components/diseno-visual-wcag/diseno-visual-wcag.component';
import { DisenoVisualIconsComponent } from './components/diseno-visual-icons/diseno-visual-icons.component';
import { DisenoVisualLayoutComponent } from './components/diseno-visual-layout/diseno-visual-layout.component';

export type SystemTab = VisualDesignStep;

export interface FlowStep {
  id: SystemTab;
  stepNumber: number;
  label: string;
  icon: string;
  description: string;
}

@Component({
  selector: 'app-diseno-visual-library',
  standalone: true,
  imports: [
    CommonModule,
    DisenoVisualColorsComponent,
    DisenoVisualTypographyComponent,
    DisenoVisualWcagComponent,
    DisenoVisualIconsComponent,
    DisenoVisualLayoutComponent
  ],
  templateUrl: './diseno-visual-library.component.html',
  styleUrls: ['./diseno-visual-library.component.scss']
})
export class DisenoVisualLibraryComponent implements OnInit {
  @Input({ required: true }) proyectoId!: number;
  @Output() complete = new EventEmitter<void>();
  @Output() openPreview = new EventEmitter<void>();

  private disenoVisualService = inject(DisenoVisualService);
  private investigationService = inject(InvestigationService);

  identidadMarca: any = null;
  activeTab: SystemTab = 'colors';

  // Flujo secuencial estructurado (5 sistemas de diseño visual)
  steps: FlowStep[] = [
    {
      id: 'colors',
      stepNumber: 1,
      label: 'Color',
      icon: 'palette',
      description: 'Paleta cromática y roles'
    },
    {
      id: 'typography',
      stepNumber: 2,
      label: 'Tipografía',
      icon: 'type',
      description: 'Jerarquía y Fuentes'
    },
    {
      id: 'wcag',
      stepNumber: 3,
      label: 'Contraste',
      icon: 'contrast',
      description: 'Matriz y Accesibilidad'
    },
    {
      id: 'icons',
      stepNumber: 4,
      label: 'Iconografía',
      icon: 'icons',
      description: 'Librerías y SVG'
    },
    {
      id: 'layout',
      stepNumber: 5,
      label: 'Espaciado & Layout',
      icon: 'grid',
      description: 'Grilla de 8pt y Formas'
    }
  ];

  isStepCompleted(tab: SystemTab): boolean {
    return this.disenoVisualService.isStepCompleted(tab);
  }

  get currentStepIndex(): number {
    return this.steps.findIndex((s) => s.id === this.activeTab);
  }

  get currentStep(): FlowStep {
    return this.steps[this.currentStepIndex] || this.steps[0];
  }

  get nextStep(): FlowStep | null {
    const nextIdx = this.currentStepIndex + 1;
    return nextIdx < this.steps.length ? this.steps[nextIdx] : null;
  }

  get previousStep(): FlowStep | null {
    const prevIdx = this.currentStepIndex - 1;
    return prevIdx >= 0 ? this.steps[prevIdx] : null;
  }

  get completedStepsCount(): number {
    return this.disenoVisualService.completedStepsCount();
  }

  get progressPercentage(): number {
    return this.disenoVisualService.progressPercentage();
  }

  ngOnInit(): void {
    this.cargarDatos();
  }

  cargarDatos(): void {
    if (this.proyectoId) {
      if (this.disenoVisualService.config()?.proyecto_id !== this.proyectoId) {
        this.disenoVisualService.cargarDisenoVisualCompleto(this.proyectoId).subscribe();
      }
      this.investigationService.getInforme(this.proyectoId).subscribe({
        next: (informe: any) => {
          if (informe && informe.identidad_marca) {
            this.identidadMarca = informe.identidad_marca;
          }
        }
      });
    }
  }

  /**
   * Permite acceder a un paso solo si todos los pasos anteriores están completos.
   */
  canAccessStep(tab: SystemTab): boolean {
    const targetIndex = this.steps.findIndex((s) => s.id === tab);
    if (targetIndex <= 0) return true;
    return this.steps.slice(0, targetIndex).every((s) => this.isStepCompleted(s.id));
  }

  setTab(tab: SystemTab): void {
    if (!this.canAccessStep(tab)) return;
    this.activeTab = tab;
  }

  goToNextStep(): void {
    this.disenoVisualService.markStepCompleted(this.activeTab);

    if (this.nextStep) {
      this.activeTab = this.nextStep.id;
      window.scrollTo({ top: 120, behavior: 'smooth' });
    }
  }

  goToPreviousStep(): void {
    if (this.previousStep) {
      this.activeTab = this.previousStep.id;
      window.scrollTo({ top: 120, behavior: 'smooth' });
    }
  }

  markFlowCompleted(): void {
    this.disenoVisualService.markStepCompleted('layout');
    this.complete.emit();
  }

  onTriggerPreview(): void {
    this.openPreview.emit();
  }
}
