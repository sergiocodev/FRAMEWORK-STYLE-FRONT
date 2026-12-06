import { Component, DestroyRef, Input, OnChanges, OnInit, SimpleChanges, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Subject, EMPTY } from 'rxjs';
import { catchError, debounceTime, switchMap, tap } from 'rxjs/operators';
import {
  DisenoVisualConfig,
  DisenoVisualService,
  LayoutRecommendationResponse,
  LayoutRecommendationValues
} from '../../../../services/diseno-visual.service';

interface LayoutSaveRequest {
  updated: DisenoVisualConfig;
  previous: DisenoVisualConfig;
}

@Component({
  selector: 'app-diseno-visual-layout',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './diseno-visual-layout.component.html',
  styleUrls: ['./diseno-visual-layout.component.scss']
})
export class DisenoVisualLayoutComponent implements OnInit, OnChanges {
  @Input({ required: true }) proyectoId!: number;

  private disenoVisualService = inject(DisenoVisualService);
  private destroyRef = inject(DestroyRef);
  private saveQueue$ = new Subject<LayoutSaveRequest>();
  private recommendationQueue$ = new Subject<Partial<LayoutRecommendationValues> | undefined>();

  config = this.disenoVisualService.config;
  saveError: string | null = null;
  recommendation: LayoutRecommendationResponse | null = null;
  loadingRecommendation = false;

  constructor() {
    this.saveQueue$
      .pipe(
        debounceTime(200),
        switchMap(({ updated, previous }) =>
          this.disenoVisualService.actualizarConfig(updated).pipe(
            tap(() => {
              this.saveError = null;
              this.refreshRecommendation(updated);
            }),
            catchError(() => {
              this.disenoVisualService.config.set(previous);
              this.saveError = 'No se pudieron guardar los cambios de layout. Se restauró la configuración anterior.';
              return EMPTY;
            })
          )
        ),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe();

    this.recommendationQueue$
      .pipe(
        debounceTime(120),
        switchMap((params) => {
          if (!this.proyectoId) return EMPTY;
          this.loadingRecommendation = true;
          return this.disenoVisualService.obtenerRecomendacionLayout(this.proyectoId, params).pipe(
            tap((res) => {
              this.recommendation = res;
              this.loadingRecommendation = false;
            }),
            catchError(() => {
              this.loadingRecommendation = false;
              return EMPTY;
            })
          );
        }),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe();
  }

  ngOnInit(): void {
    this.refreshRecommendation(this.config() || undefined);
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['proyectoId'] && !changes['proyectoId'].firstChange) {
      this.refreshRecommendation(this.config() || undefined);
    }
  }

  get isRecommendedApplied(): boolean {
    const cfg = this.config();
    const rec = this.recommendation?.recommended;
    if (!cfg || !rec) return false;
    return (
      cfg.escala_espaciado_base === rec.escala_espaciado_base &&
      cfg.radio_borde_base === rec.radio_borde_base &&
      cfg.grid_columnas === rec.grid_columnas &&
      cfg.grid_gutter === rec.grid_gutter
    );
  }

  get scoreBadgeClass(): string {
    const score = this.recommendation?.overall_score ?? 0;
    if (score >= 85) return 'bg-success';
    if (score >= 65) return 'bg-warning text-dark';
    return 'bg-danger';
  }

  get escalaEspaciado() {
    const base = this.config()?.escala_espaciado_base ?? 8;
    return [
      { token: 'xs', mult: 0.5, valor: Math.round(base * 0.5) },
      { token: 'sm', mult: 1, valor: base },
      { token: 'md', mult: 2, valor: Math.round(base * 2) },
      { token: 'lg', mult: 3, valor: Math.round(base * 3) },
      { token: 'xl', mult: 4, valor: Math.round(base * 4) }
    ];
  }

  get arrayColumnas() {
    const columnas = this.clampInt(this.config()?.grid_columnas, 1, 24, 12);
    return new Array(columnas);
  }

  aplicarRecomendacionInteligente(): void {
    const rec = this.recommendation?.recommended;
    if (!rec) return;
    this.actualizarCamposLayout({
      escala_espaciado_base: rec.escala_espaciado_base,
      radio_borde_base: rec.radio_borde_base,
      grid_columnas: rec.grid_columnas,
      grid_gutter: rec.grid_gutter
    });
  }

  onEspaciadoChange(rawValue: unknown): void {
    const current = this.config()?.escala_espaciado_base ?? 8;
    const escala_espaciado_base = this.clampInt(rawValue, 1, 128, current);
    this.actualizarCamposLayout({ escala_espaciado_base });
  }

  onRadioBordeChange(rawValue: unknown): void {
    const current = this.config()?.radio_borde_base ?? 8;
    const radio_borde_base = this.clampInt(rawValue, 0, 9999, current);
    this.actualizarCamposLayout({ radio_borde_base });
  }

  seleccionarRadioPreset(radio: number): void {
    this.actualizarCamposLayout({ radio_borde_base: this.clampInt(radio, 0, 9999, 8) });
  }

  onColumnasChange(rawValue: unknown): void {
    const current = this.config()?.grid_columnas ?? 12;
    const grid_columnas = this.clampInt(rawValue, 1, 24, current);
    this.actualizarCamposLayout({ grid_columnas });
  }

  onGutterChange(rawValue: unknown): void {
    const current = this.config()?.grid_gutter ?? 16;
    const grid_gutter = this.clampInt(rawValue, 0, 128, current);
    this.actualizarCamposLayout({ grid_gutter });
  }

  aplicarProporcionAurea(): void {
    this.actualizarCamposLayout({
      grid_columnas: 8,
      grid_gutter: 24,
      escala_espaciado_base: 16
    });
  }

  aplicarReglaTercios(): void {
    this.actualizarCamposLayout({
      grid_columnas: 12,
      grid_gutter: 16,
      escala_espaciado_base: 8
    });
  }

  get advertenciaSistemaOchoPuntos(): string | null {
    const cfg = this.config();
    if (!cfg) return null;

    const espaciado = cfg.escala_espaciado_base;
    const radio = cfg.radio_borde_base;

    if (espaciado !== undefined && espaciado !== null && espaciado % 4 !== 0) {
      const sugerido = Math.round(espaciado / 4) * 4 || 4;
      return `El espaciado base de ${espaciado}px no es múltiplo de 4 u 8. Esto puede romper el ritmo vertical de la UI. Sugerimos ajustarlo a ${sugerido}px.`;
    }

    if (radio !== undefined && radio !== null && radio !== 0 && radio !== 999 && radio % 4 !== 0) {
      const sugerido = Math.round(radio / 4) * 4 || 4;
      return `El radio de borde de ${radio}px no sigue el sistema de 8 puntos. Sugerimos ajustarlo a ${sugerido}px para mayor simetría visual.`;
    }

    return null;
  }

  get scoreDensidadVisual() {
    const cfg = this.config();
    if (!cfg) return null;

    const espaciado = cfg.escala_espaciado_base;
    const gutter = cfg.grid_gutter;

    if (espaciado === undefined || espaciado === null || gutter === undefined || gutter === null) {
      return null;
    }

    if (espaciado <= 4 || (espaciado <= 8 && gutter < 16)) {
      return {
        nivel: 'Compacta',
        color: 'primary',
        icono: 'bi-grid-3x3-gap-fill',
        mensaje: 'Alta densidad. Ideal para dashboards complejos o tablas de datos.'
      };
    } else if (espaciado >= 12 || gutter >= 24) {
      return {
        nivel: 'Relajada',
        color: 'info',
        icono: 'bi-wind',
        mensaje: 'Baja densidad. Ideal para landing pages o diseño editorial.'
      };
    } else {
      return {
        nivel: 'Equilibrada',
        color: 'success',
        icono: 'bi-layout-text-window-reverse',
        mensaje: 'Densidad estándar. Perfecta para aplicaciones web generales.'
      };
    }
  }

  get advertenciaArmoniaEstilistica() {
    const rec = this.recommendation;
    const axis = rec?.axes.find((a) => a.id === 'morphological_harmony');
    if (!rec || !axis || axis.status === 'optimal') return null;

    const isWarning = axis.status === 'warning';
    return {
      tipo: isWarning ? 'warning' : 'info',
      icono: isWarning ? 'bi-exclamation-triangle-fill' : 'bi-info-circle-fill',
      mensaje: `${axis.rationale} Sugerimos ajustarlo a ${rec.recommended.radio_borde_base}px.`
    };
  }

  private clampInt(rawValue: unknown, min: number, max: number, fallback: number): number {
    if (rawValue === null || rawValue === undefined || rawValue === '') {
      return fallback;
    }
    const parsed = Number(rawValue);
    if (!Number.isFinite(parsed)) {
      return fallback;
    }
    return Math.min(max, Math.max(min, Math.round(parsed)));
  }

  private refreshRecommendation(cfg?: Partial<DisenoVisualConfig>): void {
    if (!this.proyectoId) return;
    this.recommendationQueue$.next(
      cfg
        ? {
            escala_espaciado_base: cfg.escala_espaciado_base,
            radio_borde_base: cfg.radio_borde_base,
            grid_columnas: cfg.grid_columnas,
            grid_gutter: cfg.grid_gutter
          }
        : undefined
    );
  }

  private actualizarCamposLayout(patch: Partial<DisenoVisualConfig>): void {
    const currentConfig = this.config();
    if (!currentConfig) return;
    if (this.proyectoId && currentConfig.proyecto_id !== this.proyectoId) return;

    this.saveError = null;
    const updated: DisenoVisualConfig = {
      ...currentConfig,
      ...patch,
      pasos_completados: {
        ...(currentConfig.pasos_completados || {}),
        layout: true
      }
    };

    // Actualización optimista inmediata en el signal sin mutar el objeto previo
    this.disenoVisualService.config.set(updated);
    this.saveQueue$.next({ updated, previous: currentConfig });
  }
}
