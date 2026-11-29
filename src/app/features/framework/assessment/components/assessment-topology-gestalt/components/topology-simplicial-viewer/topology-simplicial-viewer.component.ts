import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  GestaltTdaResponse,
  SimplexVertex,
  SimplexEdge,
  SimplexCycle
} from '../../../../../../../models/gestalt-tda.model';
import { PantallaFase4Item } from '../../../../../../../models/assessment.model';
import { environment } from '../../../../../../../../environments/environment';

@Component({
  selector: 'app-topology-simplicial-viewer',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './topology-simplicial-viewer.component.html',
  styleUrls: ['./topology-simplicial-viewer.component.scss']
})
export class TopologySimplicialViewerComponent {
  @Input() tdaResult!: GestaltTdaResponse;
  @Input() pantallasFase4: PantallaFase4Item[] = [];
  @Input() selectedTdaScreenId: number | null = null;
  @Input() isLoadingTda: boolean = false;
  @Input() showVrEdges: boolean = true;
  @Input() showContinuation: boolean = true;
  @Input() showH1Cycles: boolean = true;

  @Output() screenChange = new EventEmitter<string>();
  @Output() recalculateTda = new EventEmitter<number | null>();
  @Output() showVrEdgesChange = new EventEmitter<boolean>();
  @Output() showContinuationChange = new EventEmitter<boolean>();
  @Output() showH1CyclesChange = new EventEmitter<boolean>();

  onScreenChange(val: string): void {
    this.screenChange.emit(val);
  }

  onRecalculate(): void {
    this.recalculateTda.emit(this.selectedTdaScreenId);
  }

  onShowVrEdgesChange(val: boolean): void {
    this.showVrEdges = val;
    this.showVrEdgesChange.emit(val);
  }

  onShowContinuationChange(val: boolean): void {
    this.showContinuation = val;
    this.showContinuationChange.emit(val);
  }

  onShowH1CyclesChange(val: boolean): void {
    this.showH1Cycles = val;
    this.showH1CyclesChange.emit(val);
  }

  getImageUrl(path?: string): string {
    if (!path) return '';
    if (path.startsWith('http://') || path.startsWith('https://')) return path;
    const cleanPath = path.startsWith('/') ? path : `/${path}`;
    return `${environment.apiUrl}${cleanPath}`;
  }

  getVertexById(id: number): SimplexVertex | undefined {
    return this.tdaResult?.vertices.find((v: SimplexVertex) => v.id === id);
  }

  getSvgLineCoords(edge: SimplexEdge): { x1: number; y1: number; x2: number; y2: number } | null {
    const v1 = this.getVertexById(edge.source);
    const v2 = this.getVertexById(edge.target);
    if (!v1 || !v2) return null;
    return {
      x1: v1.x * 100,
      y1: v1.y * 100,
      x2: v2.x * 100,
      y2: v2.y * 100
    };
  }

  getCyclePointsSvg(cycle: SimplexCycle): string {
    return cycle.vertices
      .map((id: number) => {
        const v = this.getVertexById(id);
        return v ? `${v.x * 100},${v.y * 100}` : '';
      })
      .filter((p: string) => !!p)
      .join(' ');
  }
}
