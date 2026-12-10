import { Component, Input, Output, EventEmitter, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  EvaluacionEsteticaResponse,
  PantallaFase4Item,
  VisawiEncuestaRespuestaInput,
  VisawiQuestionnaireItem
} from '../../../../../../../../models/assessment.model';
import { ModalComponent } from '../../../../../../../../shared/components/modal/modal.component';
import {
  VISAWI_DIMENSIONS,
  VISAWI_OFFICIAL_ITEMS,
  LIKERT_SCALE_7,
  VisawiDimensionInfo,
  LikertOption
} from '../../visawi-data.constants';
import { environment } from '../../../../../../../../../environments/environment';

@Component({
  selector: 'app-visawi-survey-modal',
  standalone: true,
  imports: [CommonModule, FormsModule, ModalComponent],
  templateUrl: './visawi-survey-modal.component.html',
  styleUrls: ['./visawi-survey-modal.component.scss']
})
export class VisawiSurveyModalComponent implements OnChanges {
  @Input() isOpen: boolean = false;
  @Input() assessment: EvaluacionEsteticaResponse | null = null;
  @Input() isSavingSurvey: boolean = false;

  @Output() close = new EventEmitter<void>();
  @Output() submitSurvey = new EventEmitter<VisawiEncuestaRespuestaInput>();

  readonly visawiDimensions: VisawiDimensionInfo[] = VISAWI_DIMENSIONS;
  readonly visawiOfficialItems: VisawiQuestionnaireItem[] = VISAWI_OFFICIAL_ITEMS;
  readonly likertScale7: LikertOption[] = LIKERT_SCALE_7;

  surveyItemAnswers: Record<number, number> = {};
  selectedScreenId: number | null = null;
  screenViewerMode: 'contain' | 'width' = 'contain';
  isScreenZoomModalOpen: boolean = false;

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['isOpen'] && this.isOpen) {
      this.surveyItemAnswers = {};
      if (this.assessment?.pantallas_fase4?.length && !this.selectedScreenId) {
        this.selectedScreenId = this.assessment.pantallas_fase4[0].id;
      }
    }
  }

  get selectedScreen(): PantallaFase4Item | undefined {
    if (!this.assessment?.pantallas_fase4?.length) return undefined;
    if (!this.selectedScreenId) return this.assessment.pantallas_fase4[0];
    return this.assessment.pantallas_fase4.find(s => s.id === this.selectedScreenId) || this.assessment.pantallas_fase4[0];
  }

  onScreenChange(screenId: number): void {
    this.selectedScreenId = screenId;
  }

  setScreenViewerMode(mode: 'contain' | 'width'): void {
    this.screenViewerMode = mode;
  }

  toggleScreenZoomModal(open: boolean): void {
    this.isScreenZoomModalOpen = open;
  }

  getImageUrl(url?: string | null): string {
    if (!url) return '';
    if (url.startsWith('http://') || url.startsWith('https://')) return url;
    return `${environment.apiUrl}${url.startsWith('/') ? '' : '/'}${url}`;
  }

  getItemsByDimension(dim: string): VisawiQuestionnaireItem[] {
    return this.visawiOfficialItems.filter((i: VisawiQuestionnaireItem) => i.dimension.toLowerCase() === dim.toLowerCase());
  }

  get totalAnsweredCount(): number {
    return this.visawiOfficialItems.filter((it: VisawiQuestionnaireItem) => this.surveyItemAnswers[it.id] !== undefined && this.surveyItemAnswers[it.id] !== null).length;
  }

  calculateLiveDimensionScore(dimension: string): number {
    const items = this.getItemsByDimension(dimension);
    if (!items.length) return 0;
    const answered = items.filter((it: VisawiQuestionnaireItem) => this.surveyItemAnswers[it.id] !== undefined && this.surveyItemAnswers[it.id] !== null);
    if (!answered.length) return 0;
    let sum = 0;
    for (const it of answered) {
      const raw = this.surveyItemAnswers[it.id];
      const score = it.inverso ? (8 - raw) : raw;
      sum += score;
    }
    return Number((sum / answered.length).toFixed(1));
  }

  get liveSurveySimplicidad(): number {
    return this.calculateLiveDimensionScore('Simplicidad');
  }

  get liveSurveyDiversidad(): number {
    return this.calculateLiveDimensionScore('Diversidad');
  }

  get liveSurveyColorido(): number {
    return this.calculateLiveDimensionScore('Colorido');
  }

  get liveSurveyArtesania(): number {
    return this.calculateLiveDimensionScore('Artesanía');
  }

  get liveSurveyGlobal(): number {
    if (this.totalAnsweredCount === 0) return 0;
    const s = this.liveSurveySimplicidad;
    const d = this.liveSurveyDiversidad;
    const c = this.liveSurveyColorido;
    const a = this.liveSurveyArtesania;
    const scores = [s, c, d, a].filter(v => v > 0);
    if (!scores.length) return 0;
    return Number((scores.reduce((acc, curr) => acc + curr, 0) / scores.length).toFixed(1));
  }

  onClose(): void {
    this.close.emit();
  }

  onSubmit(): void {
    if (this.totalAnsweredCount < 18) return;
    this.submitSurvey.emit({
      evaluador_nombre: 'Participante Anónimo',
      evaluador_rol: 'Participante Anónimo',
      respuestas: this.surveyItemAnswers
    });
  }
}
