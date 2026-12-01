import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterModule, Router, ParamMap } from '@angular/router';
import { AssessmentService } from '../../../services/assessment.service';
import { ProjectService } from '../../../../../core/services/project.service';
import { DialogService } from '../../../../../core/services/dialog.service';
import { environment } from '../../../../../../environments/environment';
import {
  EvaluacionEsteticaResponse,
  VisawiMetrica,
  HallazgoCreateRequest,
  VisawiEncuestaResponse,
  VisawiEncuestaRespuestaInput
} from '../../../../../models/assessment.model';
import { AssessmentHeaderComponent } from '../shared/assessment-header/assessment-header.component';
import { NavTabsComponent } from '../../../../../shared/components/nav-tabs/nav-tabs.component';
import {
  VisawiShareToolbarComponent,
  VisawiOverviewStripComponent,
  VisawiRadarCardComponent,
  VisawiSubscalesCardComponent,
  VisawiHistoryTableComponent,
  VisawiGoalsModalComponent,
  VisawiSurveyModalComponent,
  VisawiDetailsModalComponent,
  VisawiQuotaModalComponent,
  VisawiShareModalComponent
} from './components';

@Component({
  selector: 'app-assessment-visawi',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterModule,
    AssessmentHeaderComponent,
    NavTabsComponent,
    VisawiShareToolbarComponent,
    VisawiOverviewStripComponent,
    VisawiRadarCardComponent,
    VisawiSubscalesCardComponent,
    VisawiHistoryTableComponent,
    VisawiGoalsModalComponent,
    VisawiSurveyModalComponent,
    VisawiDetailsModalComponent,
    VisawiQuotaModalComponent,
    VisawiShareModalComponent
  ],
  templateUrl: './assessment-visawi.component.html',
  styleUrl: './assessment-visawi.component.scss'
})
export class AssessmentVisawiComponent implements OnInit {
  private route: ActivatedRoute = inject(ActivatedRoute);
  private router: Router = inject(Router);
  private assessmentService: AssessmentService = inject(AssessmentService);
  private projectService: ProjectService = inject(ProjectService);
  private dialogService: DialogService = inject(DialogService);

  projectId: number = 1;
  project: any = null;
  assessment: EvaluacionEsteticaResponse | null = null;
  isLoading: boolean = true;
  isSaving: boolean = false;

  phases: any[] = [
    { number: 1, name: 'Investigación', subtext: 'Entradas del proyecto', status: 'completed' },
    { number: 2, name: 'Diseño Conceptual', subtext: 'Estructura y flujo', status: 'completed' },
    { number: 3, name: 'Diseño Visual', subtext: 'Estilo y componentes', status: 'completed' },
    { number: 4, name: 'Diseño Detallado', subtext: 'Prototipo de alta fidelidad', status: 'completed' },
    { number: 5, name: 'Evaluación Estética', subtext: 'Validación y ajustes', status: 'active' }
  ];

  // Toast message
  toastMessage: string | null = null;
  private toastTimeout: any;
  isTogglingSurvey: boolean = false;
  isRegeneratingLink: boolean = false;

  // Modals state
  isQuotaModalOpen: boolean = false;
  isSavingQuota: boolean = false;
  isShareModalOpen: boolean = false;
  isVisawiModalOpen: boolean = false;
  tempVisawiMetrics: VisawiMetrica[] = [];
  isSurveyModalOpen: boolean = false;
  isSavingSurvey: boolean = false;
  isVisawiQuestionsOpen: boolean = false;
  selectedSurveyDetails: VisawiEncuestaResponse | null = null;
  isDeletingSurveyId: number | null = null;

  ngOnInit(): void {
    this.route.paramMap.subscribe((params: ParamMap) => {
      const idParam = params.get('id');
      if (idParam) {
        this.projectId = Number(idParam);
      }
      this.loadProject();
      this.loadAssessment();
    });
  }

  loadProject(): void {
    this.projectService.getProjectById(this.projectId).subscribe({
      next: (res: any) => {
        this.project = res;
      },
      error: (err: any) => {
        console.error('Error al cargar proyecto:', err);
      }
    });
  }

  loadAssessment(): void {
    this.isLoading = true;
    this.assessmentService.getAssessment(this.projectId).subscribe({
      next: (data: EvaluacionEsteticaResponse) => {
        this.assessment = data;
        this.isLoading = false;
      },
      error: (err: any) => {
        console.error('Error al cargar evaluación:', err);
        this.isLoading = false;
      }
    });
  }

  get averageVisawi(): number {
    const metricas = this.assessment?.visawi_metricas || [];
    if (!metricas.length) return 0;
    const sum = metricas.reduce((acc, curr) => acc + (curr.puntaje || 0), 0);
    return Number((sum / metricas.length).toFixed(1));
  }

  get averageBenchmark(): number {
    const metricas = this.assessment?.visawi_metricas || [];
    if (!metricas.length) return 6.0;
    const sum = metricas.reduce((acc, curr) => acc + (curr.target || 6.0), 0);
    return Number((sum / metricas.length).toFixed(1));
  }

  // --- Modals Handlers ---
  openVisawiModal(): void {
    const list = this.assessment?.visawi_metricas || [
      { dimension: 'Simplicidad', puntaje: 5.8, target: 6.0, reactivo: 'Evaluación de la facilidad de uso y la ausencia de elementos innecesarios.' },
      { dimension: 'Claridad', puntaje: 6.1, target: 6.0, reactivo: 'Evaluación del grado en el que el diseño es claro y comprensible.' },
      { dimension: 'Diversidad', puntaje: 5.2, target: 5.5, reactivo: 'Evaluación de la variedad y dinamismo en el diseño.' },
      { dimension: 'Armonía', puntaje: 5.9, target: 6.0, reactivo: 'Evaluación de la cohesión y coherencia de los elementos visuales.' }
    ];
    this.tempVisawiMetrics = JSON.parse(JSON.stringify(list));
    this.isVisawiModalOpen = true;
  }

  closeVisawiModal(): void {
    this.isVisawiModalOpen = false;
  }

  onSaveVisawiMetrics(metrics: VisawiMetrica[]): void {
    if (!this.assessment) return;
    this.isSaving = true;
    this.assessmentService.updateAssessment(this.projectId, { visawi_metricas: metrics }).subscribe({
      next: (res: EvaluacionEsteticaResponse) => {
        this.assessment = res;
        this.isSaving = false;
        this.closeVisawiModal();
        this.showToast('Métricas VisAWI actualizadas exitosamente');
      },
      error: (err: any) => {
        console.error('Error al actualizar métricas VisAWI:', err);
        this.isSaving = false;
        this.dialogService.error('Hubo un error al guardar las métricas VisAWI.');
      }
    });
  }

  toggleVisawiQuestions(): void {
    this.isVisawiQuestionsOpen = !this.isVisawiQuestionsOpen;
  }

  openSurveyModal(): void {
    this.isSurveyModalOpen = true;
  }

  closeSurveyModal(): void {
    this.isSurveyModalOpen = false;
  }

  submitSurvey(payload: VisawiEncuestaRespuestaInput): void {
    if (this.isSavingSurvey) return;
    this.isSavingSurvey = true;

    this.assessmentService.submitVisawiSurvey(this.projectId, payload).subscribe({
      next: (updated: EvaluacionEsteticaResponse) => {
        this.assessment = updated;
        this.isSavingSurvey = false;
        this.closeSurveyModal();
        this.showToast('¡Encuesta VisAWI guardada en la base de datos! Métricas actualizadas.');
      },
      error: (err: any) => {
        console.error('Error al guardar encuesta VisAWI:', err);
        this.isSavingSurvey = false;
        this.dialogService.error('Hubo un error al guardar la encuesta en la base de datos.');
      }
    });
  }

  async deleteSurvey(surveyId: number, event?: MouseEvent): Promise<void> {
    if (event) event.stopPropagation();
    const confirmed = await this.dialogService.confirm({
      title: '¿Eliminar evaluación?',
      message: '¿Deseas eliminar esta evaluación registrada de la base de datos?\nSe recalcularán los promedios globales.',
      confirmText: 'Sí, eliminar',
      cancelText: 'Cancelar',
      type: 'danger'
    });
    if (!confirmed) {
      return;
    }

    this.isDeletingSurveyId = surveyId;
    this.assessmentService.deleteVisawiSurvey(this.projectId, surveyId).subscribe({
      next: (updated: EvaluacionEsteticaResponse) => {
        this.assessment = updated;
        this.isDeletingSurveyId = null;
        if (this.selectedSurveyDetails?.id === surveyId) {
          this.selectedSurveyDetails = null;
        }
        this.showToast('Evaluación eliminada de la base de datos. Métricas actualizadas.');
      },
      error: (err: any) => {
        console.error('Error al eliminar evaluación:', err);
        this.isDeletingSurveyId = null;
        this.dialogService.error('No se pudo eliminar la evaluación.');
      }
    });
  }

  viewSurveyDetails(survey: VisawiEncuestaResponse): void {
    this.selectedSurveyDetails = survey;
  }

  closeSurveyDetails(): void {
    this.selectedSurveyDetails = null;
  }

  // --- Public survey distribution ---
  get publicSurveyUrl(): string {
    const token = (this.assessment as any)?.encuesta_token || this.projectId;
    if (typeof window !== 'undefined') {
      const isLocalhost = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
      const ip = (this.assessment as any)?.server_network_ip;
      if (isLocalhost && ip && ip !== '127.0.0.1') {
        const port = window.location.port ? `:${window.location.port}` : '';
        return `${window.location.protocol}//${ip}${port}/survey/visawi/${token}`;
      }
      return `${window.location.origin}/survey/visawi/${token}`;
    }
    return `http://localhost:4200/survey/visawi/${token}`;
  }

  get isSharingViaNetworkIp(): boolean {
    if (typeof window === 'undefined') return false;
    const isLocalhost = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
    return isLocalhost && !!(this.assessment as any)?.server_network_ip && (this.assessment as any)?.server_network_ip !== '127.0.0.1';
  }

  copySurveyUrl(): void {
    const url = this.publicSurveyUrl;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(url).then(() => {
        this.showToast('¡Enlace de encuesta pública copiado al portapapeles!');
      }).catch(() => {
        this.showToast('Enlace listo para compartir');
      });
    } else {
      this.showToast('Enlace listo para compartir');
    }
  }

  get isSurveyActive(): boolean {
    return (this.assessment as any)?.encuesta_activa !== false;
  }

  openShareModal(): void {
    if (!this.isSurveyActive) {
      this.showToast('Activa la recepción de la encuesta para poder compartirla');
      return;
    }
    this.isShareModalOpen = true;
  }

  closeShareModal(): void {
    this.isShareModalOpen = false;
  }

  shareViaWhatsApp(): void {
    const title = this.project?.title || 'STYLE Framework';
    const text = encodeURIComponent(
      `¡Hola! Te invito a evaluar la percepción estética visual de la interfaz del proyecto *${title}* (Instrumento psicométrico VisAWI).\n\nEs 100% anónimo y toma solo 2 minutos:\n${this.publicSurveyUrl}`
    );
    window.open(`https://api.whatsapp.com/send?text=${text}`, '_blank');
  }

  shareViaEmail(): void {
    const title = this.project?.title || 'STYLE Framework';
    const subject = encodeURIComponent(`Evaluación Estética Visual de Interfaz - ${title}`);
    const body = encodeURIComponent(
      `Hola,\n\nTe invito a participar en la evaluación estética visual de las pantallas de nuestro proyecto "${title}" mediante el instrumento psicométrico oficial VisAWI.\n\nEs 100% anónimo y requiere aproximadamente 2 minutos:\n${this.publicSurveyUrl}\n\n¡Muchas gracias por tu colaboración!`
    );
    window.open(`mailto:?subject=${subject}&body=${body}`, '_blank');
  }

  copyShareInvitation(): void {
    const title = this.project?.title || 'STYLE Framework';
    const msg = `¡Hola! Te invito a participar en la evaluación estética visual de la interfaz del proyecto "${title}". Es 100% anónimo y toma solo 2 minutos:\n${this.publicSurveyUrl}`;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(msg).then(() => {
        this.showToast('¡Mensaje de invitación copiado al portapapeles!');
      });
    } else {
      this.copySurveyUrl();
    }
  }

  openQuotaModal(): void {
    this.isQuotaModalOpen = true;
  }

  closeQuotaModal(): void {
    this.isQuotaModalOpen = false;
  }

  onSaveQuota(evt: { quota: number; autoClose: boolean }): void {
    if (!this.assessment) return;
    this.isSavingQuota = true;
    this.assessmentService.updateAssessment(this.projectId, {
      total_respuestas: evt.quota,
      auto_cerrar_cupo: evt.autoClose
    } as any).subscribe({
      next: (res: EvaluacionEsteticaResponse) => {
        this.assessment = res;
        this.isSavingQuota = false;
        this.closeQuotaModal();
        this.showToast(`Cupo límite configurado a ${evt.quota} participantes`);
      },
      error: (err: any) => {
        console.error('Error al actualizar configuración de cupo:', err);
        this.isSavingQuota = false;
        this.dialogService.error('Hubo un error al guardar la configuración del cupo.');
      }
    });
  }

  async regenerateSurveyLink(): Promise<void> {
    if (this.isRegeneratingLink) return;
    const confirmed = await this.dialogService.confirm({
      title: '¿Regenerar enlace público?',
      message: '¿Estás seguro de generar un nuevo enlace?\nEl enlace actual quedará revocado e invalidado inmediatamente, y nadie podrá volver a usarlo.',
      confirmText: 'Sí, regenerar',
      cancelText: 'Cancelar',
      type: 'warning'
    });
    if (!confirmed) return;

    this.isRegeneratingLink = true;
    this.assessmentService.regenerateSurveyToken(this.projectId).subscribe({
      next: (updatedAssessment) => {
        this.assessment = updatedAssessment;
        this.isRegeneratingLink = false;
        this.showToast('¡Nuevo enlace seguro generado! El enlace anterior ha sido revocado.');
      },
      error: (err) => {
        console.error('Error al regenerar enlace:', err);
        this.isRegeneratingLink = false;
        this.showToast('No se pudo regenerar el enlace');
      }
    });
  }

  toggleSurveyActive(): void {
    if (this.isTogglingSurvey) return;
    this.isTogglingSurvey = true;
    this.assessmentService.togglePublicSurvey(this.projectId).subscribe({
      next: (updatedAssessment) => {
        this.assessment = updatedAssessment;
        this.isTogglingSurvey = false;
        const statusText = (updatedAssessment as any).encuesta_activa !== false ? 'habilitada y recibiendo respuestas' : 'pausada / cerrada';
        this.showToast(`Encuesta pública ${statusText}`);
      },
      error: (err) => {
        console.error('Error al cambiar estado de la encuesta pública:', err);
        this.isTogglingSurvey = false;
        this.showToast('No se pudo cambiar el estado de la encuesta');
      }
    });
  }

  openPublicSurvey(): void {
    if (typeof window !== 'undefined') {
      window.open(this.publicSurveyUrl, '_blank');
    }
  }

  convertVisawiToFinding(metric: { dimension: string; puntaje: number; recommendation: string }): void {
    const severidad: 'critico' | 'mayor' | 'menor' = metric.puntaje < 4.0 ? 'critico' : (metric.puntaje < 5.0 ? 'mayor' : 'menor');
    let faseOrigen = 3;
    let faseNombre = 'Diseño Visual';
    if (metric.dimension === 'Simplicidad') {
      faseOrigen = 2;
      faseNombre = 'Diseño Conceptual';
    } else if (metric.dimension === 'Claridad') {
      faseOrigen = 3;
      faseNombre = 'Diseño Visual';
    }

    const finding: HallazgoCreateRequest = {
      problema: `[VisAWI - ${metric.dimension}] Calificación baja en percepción de usuarios (${metric.puntaje}/7.0). ${metric.recommendation}`,
      severidad: severidad,
      fase_origen: faseOrigen,
      fase_origen_nombre: faseNombre
    };

    this.assessmentService.addFinding(this.projectId, finding).subscribe({
      next: () => {
        this.showToast(`Hallazgo agregado a la matriz: [VisAWI - ${metric.dimension}]`);
      },
      error: (err: any) => {
        console.error('Error al agregar hallazgo desde VisAWI:', err);
        this.dialogService.error('No se pudo registrar el hallazgo.');
      }
    });
  }

  exportReport(): void {
    this.router.navigate(['/framework/projects', this.projectId, 'evaluacion'], { queryParams: { openReport: 'true' } });
  }

  showToast(msg: string): void {
    this.toastMessage = msg;
    if (this.toastTimeout) clearTimeout(this.toastTimeout);
    this.toastTimeout = setTimeout(() => {
      this.toastMessage = null;
    }, 3000);
  }
}
