import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PantallaFase4Item } from '../../../../../../../models/assessment.model';
import { environment } from '../../../../../../../../environments/environment';

@Component({
  selector: 'app-heuristic-screen-viewer',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './heuristic-screen-viewer.component.html',
  styleUrls: ['./heuristic-screen-viewer.component.scss']
})
export class HeuristicScreenViewerComponent {
  @Input() activeScreen: PantallaFase4Item | null = null;
  @Input() activeScreenId: number | null = null;
  @Input() pantallasFase4: PantallaFase4Item[] = [];
  @Input() viewerMode: 'contain' | 'width' | 'natural' = 'contain';

  @Output() setViewerMode = new EventEmitter<'contain' | 'width' | 'natural'>();
  @Output() inspectScreen = new EventEmitter<PantallaFase4Item>();
  @Output() setActiveScreen = new EventEmitter<PantallaFase4Item>();
  @Output() screenSelectChange = new EventEmitter<any>();

  getImageUrl(url?: string | null): string {
    if (!url) return '';
    if (url.startsWith('http://') || url.startsWith('https://')) return url;
    return `${environment.apiUrl}${url.startsWith('/') ? '' : '/'}${url}`;
  }
}
