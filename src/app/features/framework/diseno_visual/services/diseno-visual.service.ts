import { Injectable, signal, computed, effect, inject, NgZone } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { environment } from '../../../../../environments/environment';
import { ensureGoogleFontsLoaded } from '../utils/typography-algorithms';

export type VisualDesignStep = 'colors' | 'typography' | 'icons' | 'layout';

export interface DisenoVisualConfig {
  id?: number;
  proyecto_id: number;
  fuente_principal: string;
  fuente_secundaria: string;
  estilo_iconos: string;
  libreria_iconos: string;
  grosor_iconos: number;
  escala_espaciado_base: number;
  radio_borde_base: number;
  grid_columnas: number;
  grid_gutter: number;
  escala_base?: number;
  escala_ratio?: number;
  baseline_grid_step?: number;
  arquetipo?: string;
  pasos_completados?: Partial<Record<VisualDesignStep, boolean>> | null;
}

export interface ColorItem {
  id?: number;
  proyecto_id: number;
  hex_code: string;
  nombre: string;
  token_name?: string;
  uso: string;
  orden?: number;
  usos_count?: number; // Simulando cantidad de usos para la UI
}

export interface IconItem {
  id?: number;
  proyecto_id: number;
  nombre: string;
  token_name: string;
  svg_content: string;
  estilo?: string;
}

export interface TypographyItem {
  id?: number;
  proyecto_id: number;
  estilo: string;
  tamano_px: number;
  peso: string;
  interlineado: number;
  tipo_fuente?: string;
  orden?: number;
  letter_spacing?: number;
  line_height_px?: number;
}

export interface DisenoVisualCompleto {
  config: DisenoVisualConfig;
  colores: ColorItem[];
  tipografias: TypographyItem[];
  iconos: IconItem[];
}

export interface MSSBOAOptimizeRequest {
  base_hex: string;
  harmony_type?: string;
  mode?: string;
  population_size?: number;
  max_iterations?: number;
  seed?: number;
  pinned_colors?: Record<string, string>;
}

export interface MSSBOAOptimizedColor {
  hex_code: string;
  nombre: string;
  token_name: string;
  uso: string;
  orden: number;
}

export interface MSSBOAAestheticMetrics {
  harmony_score: number;
  diversity_score: number;
  fitness_score: number;
  harmony_template: string;
  theme_mode: string;
}

export interface MSSBOAOptimizeResponse {
  colores: MSSBOAOptimizedColor[];
  metrics: MSSBOAAestheticMetrics;
  iterations: number;
  population_size: number;
  execution_time_ms: number;
  convergence_history: number[];
}

export interface MaterialYouGenerateRequest {
  base_hex: string;
  variant?: string; // TONAL_SPOT, VIBRANT, EXPRESSIVE, FIDELITY, CONTENT, NEUTRAL, MONOCHROME, FRUIT_SALAD, RAINBOW
  mode?: string; // light, dark
  contrast_level?: number; // -1.0 to 1.0
  image_base64?: string;
  pinned_colors?: Record<string, string>;
}

export interface MaterialYouColorToken {
  hex_code: string;
  nombre: string;
  token_name: string;
  uso: string;
  orden: number;
  group?: string;
}

export interface MaterialYouHCT {
  hue: number;
  chroma: number;
  tone: number;
}

export interface MaterialYouGenerateResponse {
  source_hex: string;
  hct: MaterialYouHCT;
  variant: string;
  mode: string;
  contrast_level: number;
  colores: MaterialYouColorToken[];
  tokens?: { [key: string]: string };
  tonal_palettes?: { [paletteName: string]: { [tone: number]: string } };
}

export interface LayoutRecommendationValues {
  escala_espaciado_base: number;
  radio_borde_base: number;
  grid_columnas: number;
  grid_gutter: number;
}

export interface LayoutRecommendationAxis {
  id: string;
  label: string;
  score: number;
  status: 'optimal' | 'acceptable' | 'warning';
  rationale: string;
}

export interface LayoutWireframeMetricsSummary {
  count: number;
  avg_density: number;
  avg_uniformity: number;
  avg_simplicity: number;
}

export interface LayoutRecommendationContext {
  plataforma: string;
  arquetipo: string;
  arquetipo_label: string;
  baseline_grid_step: number;
  escala_base: number;
  fuente_principal: string;
  font_category: string;
  estilo_iconos: string;
  theme_mode: 'light' | 'dark';
  wireframe_metrics?: LayoutWireframeMetricsSummary | null;
}

export interface LayoutRecommendationResponse {
  recommended: LayoutRecommendationValues;
  overall_score: number;
  axes: LayoutRecommendationAxis[];
  context: LayoutRecommendationContext;
}


@Injectable({
  providedIn: 'root'
})
export class DisenoVisualService {
  private apiUrl = `${environment.apiUrl}/api/diseno-visual`;
  private ngZone = inject(NgZone);

  // Signals for state management
  public config = signal<DisenoVisualConfig | null>(null);
  public colores = signal<ColorItem[]>([]);
  public tipografias = signal<TypographyItem[]>([]);
  public iconos = signal<IconItem[]>([]);

  // Live Preview Cross-Tab Sync
  private activeProjectId: number | null = null;
  private isLiveReceiver = false;
  private lastReceivedSnapshotTs = 0;
  private senderChannel: BroadcastChannel | null = null;

  constructor(private http: HttpClient) {
    // Emite automáticamente cualquier cambio en los tokens/configuración hacia otras pestañas abiertas
    effect(() => {
      const cfg = this.config();
      const cols = this.colores();
      const typos = this.tipografias();
      const icons = this.iconos();

      if (!this.isLiveReceiver && this.activeProjectId && cfg) {
        this.emitLiveSnapshot(this.activeProjectId, cfg, cols, typos, icons);
      }
    });
  }

  private ensureSenderChannel(proyectoId: number): void {
    if (this.activeProjectId === proyectoId && this.senderChannel) return;
    this.activeProjectId = proyectoId;
    if (typeof BroadcastChannel === 'undefined') return;

    if (this.senderChannel) {
      this.senderChannel.close();
    }
    this.senderChannel = new BroadcastChannel(`style_ui_preview_${proyectoId}`);
    this.senderChannel.onmessage = (event) => {
      if (event?.data?.type === 'REQUEST_SYNC' && !this.isLiveReceiver) {
        const cfg = this.config();
        if (cfg) {
          this.emitLiveSnapshot(proyectoId, cfg, this.colores(), this.tipografias(), this.iconos());
        }
      }
    };
  }

  private emitLiveSnapshot(
    proyectoId: number,
    config: DisenoVisualConfig | null,
    colores: ColorItem[],
    tipografias: TypographyItem[],
    iconos: IconItem[]
  ): void {
    const payload = {
      type: 'STATE_UPDATE',
      proyectoId,
      config,
      colores,
      tipografias,
      iconos,
      ts: Date.now()
    };

    try {
      this.ensureSenderChannel(proyectoId);
      this.senderChannel?.postMessage(payload);
    } catch {
      // Ignorar errores de BroadcastChannel
    }

    try {
      localStorage.setItem(`style_ui_preview_${proyectoId}`, JSON.stringify(payload));
    } catch {
      // Ignorar si supera cuota de almacenamiento local
    }
  }

  public enableLivePreviewReceiver(proyectoId: number): () => void {
    this.isLiveReceiver = true;
    this.activeProjectId = proyectoId;
    this.lastReceivedSnapshotTs = 0;

    const applyPayload = (data: any) => {
      if (!data || data.type !== 'STATE_UPDATE' || Number(data.proyectoId) !== Number(proyectoId)) return;
      this.lastReceivedSnapshotTs = data.ts || Date.now();
      this.ngZone.run(() => {
        if (data.config) {
          this.config.set({ ...data.config });
          ensureGoogleFontsLoaded([data.config.fuente_principal, data.config.fuente_secundaria]);
        }
        if (Array.isArray(data.colores)) {
          this.colores.set([...data.colores]);
        }
        if (Array.isArray(data.tipografias)) {
          this.tipografias.set([...data.tipografias]);
        }
        if (Array.isArray(data.iconos)) {
          this.iconos.set([...data.iconos]);
        }
      });
    };

    let rxChannel: BroadcastChannel | null = null;
    if (typeof BroadcastChannel !== 'undefined') {
      rxChannel = new BroadcastChannel(`style_ui_preview_${proyectoId}`);
      rxChannel.onmessage = (event) => applyPayload(event.data);
      // Solicitar el estado en vivo actual a la pestaña editora si está abierta
      rxChannel.postMessage({ type: 'REQUEST_SYNC', proyectoId });
    }

    const storageHandler = (event: StorageEvent) => {
      if (event.key === `style_ui_preview_${proyectoId}` && event.newValue) {
        try {
          applyPayload(JSON.parse(event.newValue));
        } catch {
          // Ignorar JSON inválido
        }
      }
    };
    window.addEventListener('storage', storageHandler);

    return () => {
      this.isLiveReceiver = false;
      rxChannel?.close();
      window.removeEventListener('storage', storageHandler);
    };
  }

  cargarDisenoVisualCompleto(proyectoId: number): Observable<DisenoVisualCompleto> {
    if (!this.isLiveReceiver) {
      this.ensureSenderChannel(proyectoId);
    }
    return this.http.get<DisenoVisualCompleto>(`${this.apiUrl}/${proyectoId}/completo`).pipe(
      tap(res => {
        if (!res.config) {
          // Initialize default config if null
          res.config = {
            proyecto_id: proyectoId,
            fuente_principal: 'Inter',
            fuente_secundaria: 'Roboto',
            estilo_iconos: 'Lineal',
            libreria_iconos: 'Bootstrap Icons',
            grosor_iconos: 1.5,
            escala_espaciado_base: 8,
            radio_borde_base: 8,
            grid_columnas: 12,
            grid_gutter: 16,
            pasos_completados: {}
          };
          // Try to save it immediately
          if (!this.isLiveReceiver) {
            this.actualizarConfig(res.config).subscribe();
          }
        }
        if (this.isLiveReceiver && this.lastReceivedSnapshotTs > 0) {
          return;
        }
        this.config.set(res.config);
        this.colores.set(res.colores || []);
        this.tipografias.set(res.tipografias || []);
        this.iconos.set(res.iconos || []);

        // Precargar inmediatamente las fuentes tipográficas en el documento HTML
        if (res.config) {
          ensureGoogleFontsLoaded([res.config.fuente_principal, res.config.fuente_secundaria]);
        }
      })
    );
  }

  actualizarConfig(config: DisenoVisualConfig): Observable<DisenoVisualConfig> {
    // Actualización optimista inmediata para sincronización instantánea en tiempo real
    this.config.set({ ...config });
    if (config) {
      ensureGoogleFontsLoaded([config.fuente_principal, config.fuente_secundaria]);
    }
    return this.http.put<DisenoVisualConfig>(`${this.apiUrl}/config`, config).pipe(
      tap(res => {
        this.config.set(res);
        if (res) {
          ensureGoogleFontsLoaded([res.fuente_principal, res.fuente_secundaria]);
        }
      })
    );
  }

  agregarColor(color: ColorItem): Observable<ColorItem> {
    return this.http.post<ColorItem>(`${this.apiUrl}/colores`, color).pipe(
      tap(res => {
        this.colores.update(cols => [...cols, res]);
      })
    );
  }

  actualizarColor(color: ColorItem): Observable<ColorItem> {
    return this.http.put<ColorItem>(`${this.apiUrl}/colores/${color.id}`, color).pipe(
      tap(res => {
        this.colores.update(cols => cols.map(c => c.id === res.id ? res : c));
      })
    );
  }

  eliminarColor(colorId: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/colores/${colorId}`).pipe(
      tap(() => {
        this.colores.update(cols => cols.filter(c => c.id !== colorId));
      })
    );
  }

  agregarTipografia(tipo: TypographyItem): Observable<TypographyItem> {
    return this.http.post<TypographyItem>(`${this.apiUrl}/tipografias`, tipo).pipe(
      tap(res => {
        this.tipografias.update(tipos => [...tipos, res]);
      })
    );
  }

  actualizarTipografia(tipo: TypographyItem): Observable<TypographyItem> {
    return this.http.put<TypographyItem>(`${this.apiUrl}/tipografias/${tipo.id}`, tipo).pipe(
      tap(res => {
        this.tipografias.update(tipos => tipos.map(t => t.id === res.id ? res : t));
      })
    );
  }

  eliminarTipografia(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/tipografias/${id}`).pipe(
      tap(() => {
        const current = this.tipografias();
        this.tipografias.set(current.filter(t => t.id !== id));
      })
    );
  }

  reemplazarTipografias(proyectoId: number, tipos: TypographyItem[]): Observable<TypographyItem[]> {
    return this.http.post<TypographyItem[]>(`${this.apiUrl}/${proyectoId}/tipografias/batch`, tipos).pipe(
      tap(res => {
        this.tipografias.set(res);
      })
    );
  }

  // ---- Iconos Personalizados ----
  subirIconoPersonalizado(icono: IconItem): Observable<IconItem> {
    return this.http.post<IconItem>(`${this.apiUrl}/iconos`, icono).pipe(
      tap(newIcon => {
        const current = this.iconos();
        this.iconos.set([...current, newIcon]);
      })
    );
  }

  eliminarIcono(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/iconos/${id}`).pipe(
      tap(() => {
        const current = this.iconos();
        this.iconos.set(current.filter(i => i.id !== id));
      })
    );
  }

  // ---- MSSBOA Optimizer (Bio-inspired Aesthetic Color Harmony) ----
  optimizarConMSSBOA(request: MSSBOAOptimizeRequest): Observable<MSSBOAOptimizeResponse> {
    return this.http.post<MSSBOAOptimizeResponse>(`${this.apiUrl}/optimizador/mssboa`, request);
  }

  // ---- Material Design 3 (Material You / HCT) ----
  generarConMaterialYou(request: MaterialYouGenerateRequest): Observable<MaterialYouGenerateResponse> {
    return this.http.post<MaterialYouGenerateResponse>(`${this.apiUrl}/optimizador/material-you`, request);
  }

  // ---- Recomendación Inteligente de Layout ----
  obtenerRecomendacionLayout(
    proyectoId: number,
    params?: Partial<LayoutRecommendationValues>
  ): Observable<LayoutRecommendationResponse> {
    const query = new URLSearchParams();
    if (params?.escala_espaciado_base !== undefined) {
      query.set('escala_espaciado_base', String(params.escala_espaciado_base));
    }
    if (params?.radio_borde_base !== undefined) {
      query.set('radio_borde_base', String(params.radio_borde_base));
    }
    if (params?.grid_columnas !== undefined) {
      query.set('grid_columnas', String(params.grid_columnas));
    }
    if (params?.grid_gutter !== undefined) {
      query.set('grid_gutter', String(params.grid_gutter));
    }
    const qs = query.toString();
    const url = `${this.apiUrl}/${proyectoId}/layout/recomendacion${qs ? `?${qs}` : ''}`;
    return this.http.get<LayoutRecommendationResponse>(url);
  }

  // ---- Progreso y Pasos Completados ----
  private readonly allSteps: VisualDesignStep[] = ['colors', 'typography', 'icons', 'layout'];

  public completedStepsCount = computed<number>(() => {
    return this.allSteps.filter(step => this.isStepCompleted(step)).length;
  });

  public progressPercentage = computed<number>(() => {
    return Math.round((this.completedStepsCount() / this.allSteps.length) * 100);
  });

  isStepCompleted(step: VisualDesignStep): boolean {
    if (this.config()?.pasos_completados?.[step]) {
      return true;
    }
    switch (step) {
      case 'colors':
        return (this.colores() || []).length > 0;
      case 'typography':
        return (this.tipografias() || []).length > 0;
      case 'icons':
        return (this.iconos() || []).length > 0;
      case 'layout':
        return false;
      default:
        return false;
    }
  }

  markStepCompleted(step: VisualDesignStep, persist: boolean = true): void {
    const current = this.config();
    if (!current) return;
    if (current.pasos_completados?.[step]) return;

    const updated: DisenoVisualConfig = {
      ...current,
      pasos_completados: {
        ...(current.pasos_completados || {}),
        [step]: true
      }
    };
    this.config.set(updated);

    if (persist && !this.isLiveReceiver) {
      this.actualizarConfig(updated).subscribe({
        error: err => console.error(`Error al persistir paso completado (${step}):`, err)
      });
    }
  }

  reemplazarColoresBatch(proyectoId: number, colores: ColorItem[]): Observable<ColorItem[]> {
    return this.http.post<ColorItem[]>(`${this.apiUrl}/${proyectoId}/colores/batch`, colores).pipe(
      tap(res => {
        this.colores.set(res);
      })
    );
  }
}

