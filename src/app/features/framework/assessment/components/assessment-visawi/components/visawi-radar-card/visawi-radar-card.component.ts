import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { EvaluacionEsteticaResponse, VisawiMetrica } from '../../../../../../../models/assessment.model';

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
  @Input() averageBenchmark: number = 6.0;

  @Output() openGoals = new EventEmitter<void>();
  @Output() convertToFinding = new EventEmitter<{ dimension: string; puntaje: number; recommendation: string }>();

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
      const currentScore = Math.max(1, Math.min(7, m.puntaje || 0));
      const r = (currentScore / 7) * maxRadius;
      const angleRad = (idx * (360 / n)) * (Math.PI / 180);
      const x = center.x + r * Math.sin(angleRad);
      const y = center.y - r * Math.cos(angleRad);
      return { x, y, label: m.dimension, score: currentScore };
    });
  }

  get radarBenchmarkPolygonPoints(): string {
    const points = this.radarBenchmarkDataPoints;
    return points.map(p => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
  }

  get radarBenchmarkDataPoints(): { x: number; y: number; label: string; score: number }[] {
    const metricas = this.assessment?.visawi_metricas || [];
    const center = { x: 200, y: 185 };
    const maxRadius = 125;
    const n = metricas.length || 4;

    return metricas.map((m: VisawiMetrica, idx: number) => {
      const targetScore = Math.max(1, Math.min(7, m.target || 6.0));
      const r = (targetScore / 7) * maxRadius;
      const angleRad = (idx * (360 / n)) * (Math.PI / 180);
      const x = center.x + r * Math.sin(angleRad);
      const y = center.y - r * Math.cos(angleRad);
      return { x, y, label: m.dimension, score: targetScore };
    });
  }

  get lowestVisawiMetric(): { dimension: string; puntaje: number; target: number; gap: number; recommendation: string } | null {
    const metricas = this.assessment?.visawi_metricas || [];
    if (!metricas.length) return null;

    let lowest = metricas[0];
    for (const m of metricas) {
      if (m.puntaje < lowest.puntaje) {
        lowest = m;
      }
    }

    const recommendations: Record<string, string> = {
      'Simplicidad': 'Reducir la sobrecarga cognitiva: eliminar elementos redundantes o innecesarios, aumentar el espaciado (whitespace) y simplificar la disposición de controles para que la pantalla no se perciba saturada.',
      'Claridad': 'Transmitir apariencia profesional y estructura limpia: ordenar los bloques temáticos de forma comprensible a primera vista y renovar estilos visuales que puedan percibirse anticuados.',
      'Diversidad': 'Aumentar el dinamismo y atractivo visual: incorporar ritmo visual interactivo, variedad estética y creatividad en componentes destacados para evitar monotonía visual.',
      'Armonía': 'Armonizar la paleta cromática: garantizar que los colores convivan en equilibrio armónico, no choquen entre sí y transmitan una sensación agradable y cohesiva.'
    };

    const target = lowest.target || 6.0;
    const gap = Number((target - lowest.puntaje).toFixed(1));

    return {
      dimension: lowest.dimension,
      puntaje: lowest.puntaje,
      target: target,
      gap: gap > 0 ? gap : 0,
      recommendation: recommendations[lowest.dimension] || 'Revisar la coherencia visual, espaciados y armonía de la interfaz.'
    };
  }

  onConvertFinding(metric: { dimension: string; puntaje: number; recommendation: string }, event: MouseEvent): void {
    event.stopPropagation();
    this.convertToFinding.emit(metric);
  }
}
