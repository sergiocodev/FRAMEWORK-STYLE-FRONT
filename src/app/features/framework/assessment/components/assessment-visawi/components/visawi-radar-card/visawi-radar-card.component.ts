import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { EvaluacionEsteticaResponse, VisawiMetrica } from '../../../../../../../models/assessment.model';
import { VISAWI_POSITIVE_THRESHOLD } from '../visawi-data.constants';

@Component({
  selector: 'app-visawi-radar-card',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './visawi-radar-card.component.html',
  styleUrls: ['./visawi-radar-card.component.scss']
})
export class VisawiRadarCardComponent {
  @Input() assessment: EvaluacionEsteticaResponse | null = null;
  @Input() averageVisawi: number = 0;

  @Output() convertToFinding = new EventEmitter<{ dimension: string; puntaje: number; recommendation: string }>();

  readonly positiveThreshold = VISAWI_POSITIVE_THRESHOLD;

  get radarPolygonPoints(): string {
    const points = this.radarDataPoints;
    return points.map(p => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
  }

  get radarDataPoints(): { x: number; y: number; label: string; score: number }[] {
    const metricas = this.assessment?.visawi_metricas || [];
    const center = { x: 200, y: 185 };
    const maxRadius = 125;
    const n = metricas.length || 4;

    return metricas.map((m: VisawiMetrica, idx: number) => {
      const rawScore = Number(m.puntaje || 0);
      const currentScore = rawScore <= 0 ? 0 : Math.max(1, Math.min(7, rawScore));
      const r = (currentScore / 7) * maxRadius;
      const angleRad = (idx * (360 / n)) * (Math.PI / 180);
      const x = center.x + r * Math.sin(angleRad);
      const y = center.y - r * Math.cos(angleRad);
      return { x, y, label: m.dimension, score: currentScore };
    });
  }

  get radarThresholdPolygonPoints(): string {
    const points = this.radarThresholdDataPoints;
    return points.map(p => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
  }

  get radarThresholdDataPoints(): { x: number; y: number; label: string; score: number }[] {
    const metricas = this.assessment?.visawi_metricas || [];
    const center = { x: 200, y: 185 };
    const maxRadius = 125;
    const n = metricas.length || 4;
    const r = (this.positiveThreshold / 7) * maxRadius;

    return metricas.map((m: VisawiMetrica, idx: number) => {
      const angleRad = (idx * (360 / n)) * (Math.PI / 180);
      const x = center.x + r * Math.sin(angleRad);
      const y = center.y - r * Math.cos(angleRad);
      return { x, y, label: m.dimension, score: this.positiveThreshold };
    });
  }

  get lowestVisawiMetric(): { dimension: string; puntaje: number; threshold: number; gap: number; recommendation: string } | null {
    const metricas = (this.assessment?.visawi_metricas || []).filter(m => Number(m.puntaje || 0) > 0);
    if (!metricas.length) return null;

    let lowest = metricas[0];
    for (const m of metricas) {
      if (m.puntaje < lowest.puntaje) {
        lowest = m;
      }
    }

    const gap = Number((this.positiveThreshold - lowest.puntaje).toFixed(1));

    return {
      dimension: lowest.dimension,
      puntaje: lowest.puntaje,
      threshold: this.positiveThreshold,
      gap: gap > 0 ? gap : 0,
      recommendation: ''
    };
  }

  onConvertFinding(metric: { dimension: string; puntaje: number; recommendation: string }, event: MouseEvent): void {
    event.stopPropagation();
    this.convertToFinding.emit(metric);
  }
}
