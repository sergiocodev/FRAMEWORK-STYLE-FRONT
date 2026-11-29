import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { EvaluacionEsteticaResponse } from '../../../../../../../models/assessment.model';

@Component({
  selector: 'app-visawi-share-toolbar',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './visawi-share-toolbar.component.html',
  styleUrls: ['./visawi-share-toolbar.component.scss']
})
export class VisawiShareToolbarComponent {
  @Input() assessment: EvaluacionEsteticaResponse | null = null;
  @Input() isSurveyActive: boolean = true;
  @Input() isTogglingSurvey: boolean = false;
  @Input() isRegeneratingLink: boolean = false;
  @Input() isSharingViaNetworkIp: boolean = false;
  @Input() publicSurveyUrl: string = '';

  @Output() toggleSurvey = new EventEmitter<void>();
  @Output() openQuota = new EventEmitter<void>();
  @Output() copyUrl = new EventEmitter<void>();
  @Output() openShare = new EventEmitter<void>();
  @Output() regenerateLink = new EventEmitter<void>();
  @Output() openPublicSurvey = new EventEmitter<void>();
}
