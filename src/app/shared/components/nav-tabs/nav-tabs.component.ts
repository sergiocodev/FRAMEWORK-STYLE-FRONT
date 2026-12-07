import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

export interface NavTabItem {
  id: string;
  label: string;
  icon?: string;
  routerLink?: string | any[];
  exact?: boolean;
  active?: boolean;
  badge?: string | number;
  badgeClass?: string;
  disabled?: boolean;
}

@Component({
  selector: 'app-nav-tabs, app-assessment-nav-tabs',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './nav-tabs.component.html',
  styleUrls: ['./nav-tabs.component.scss']
})
export class NavTabsComponent {
  /** Lista personalizada de pestañas a mostrar */
  @Input() tabs: NavTabItem[] = [];

  /** ID de la pestaña actualmente activa (opcional si se usa routerLinkActive) */
  @Input() activeTab: string = '';

  /** ID del proyecto (usado para autogenerar las rutas del preset de evaluación) */
  @Input() projectId?: number | string;

  /** Si debe centrar las pestañas horizontalmente (por defecto: true) */
  @Input() centered: boolean = true;

  /** Clases CSS aplicadas al contenedor exterior */
  @Input() containerClass: string = 'container-fluid px-4 mb-2';

  /** Clases CSS aplicadas a la tarjeta interior */
  @Input() cardClass: string = 'eval-nav-tabs-card bg-white rounded-3 border px-3 py-2 shadow-xs';

  /** Evento emitido cuando el usuario hace clic en una pestaña */
  @Output() tabChange = new EventEmitter<NavTabItem>();

  get effectiveTabs(): NavTabItem[] {
    if (this.tabs && this.tabs.length > 0) {
      return this.tabs;
    }
    if (this.projectId !== undefined && this.projectId !== null) {
      return this.getDefaultAssessmentTabs(this.projectId);
    }
    return [];
  }

  isTabActive(tab: NavTabItem): boolean {
    if (this.activeTab) {
      return this.activeTab === tab.id;
    }
    return !!tab.active;
  }

  onTabClick(tab: NavTabItem, event?: MouseEvent): void {
    if (tab.disabled) {
      if (event) event.preventDefault();
      return;
    }
    this.tabChange.emit(tab);
  }

  private getDefaultAssessmentTabs(projectId: number | string): NavTabItem[] {
    return [
      {
        id: 'resumen',
        label: 'Resumen de Evaluación de Interfaz',
        icon: 'bi bi-speedometer2',
        routerLink: ['/framework/projects', projectId, 'evaluacion'],
        exact: true
      },
      {
        id: 'revision-heuristica',
        label: 'Revisión Heurística Gestalt',
        icon: 'bi bi-check2-circle',
        routerLink: ['/framework/projects', projectId, 'evaluacion', 'revision-heuristica']
      },
      {
        id: 'topologia-gestalt',
        label: 'Topología Gestalt (TDA)',
        icon: 'bi bi-diagram-3',
        routerLink: ['/framework/projects', projectId, 'evaluacion', 'topologia-gestalt']
      },
      {
        id: 'visawi',
        label: 'Psicométrico VisAWI',
        icon: 'bi bi-star',
        routerLink: ['/framework/projects', projectId, 'evaluacion', 'visawi']
      },
      {
        id: 'calista',
        label: 'Modelo Calista (AI)',
        icon: 'bi bi-cpu-fill',
        routerLink: ['/framework/projects', projectId, 'evaluacion', 'calista']
      }
    ];
  }
}
