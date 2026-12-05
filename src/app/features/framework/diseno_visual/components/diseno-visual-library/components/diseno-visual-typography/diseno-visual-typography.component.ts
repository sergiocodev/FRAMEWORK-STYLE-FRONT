import { Component, Input, computed, effect, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  DisenoVisualService,
  TypographyItem,
  DisenoVisualConfig
} from '../../../../services/diseno-visual.service';
import {
  calculateOpticalTracking,
  calculateDynamicLineHeight,
  calculateFluidTypography,
  evaluateFontPairing,
  recommendOptimalPairings,
  validateSpatialLegibility,
  generateHarmonicScale,
  exportDesignTokens,
  resolveItemFluidClamp,
  isContinuousReadingStyle,
  LayoutDensity,
  TypographicArchetype,
  FontPairingEvaluation,
  loadGoogleFont,
  ensureGoogleFontsLoaded,
  isFontInMorphologyCatalog,
  resolveFontStatus,
  ResolvedFontStatus
} from '../../../../utils/typography-algorithms';

import { TypographyHeaderComponent } from './components/typography-header/typography-header.component';
import { TypographySpecTableComponent } from './components/typography-spec-table/typography-spec-table.component';

@Component({
  selector: 'app-diseno-visual-typography',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    TypographyHeaderComponent,
    TypographySpecTableComponent
  ],
  templateUrl: './diseno-visual-typography.component.html',
  styleUrls: ['./diseno-visual-typography.component.scss']
})
export class DisenoVisualTypographyComponent {
  @Input({ required: true }) proyectoId!: number;
  private _identidadMarca: any = null;
  @Input()
  set identidadMarca(value: any) {
    this._identidadMarca = value;
    this.preloadManualFonts();
  }
  get identidadMarca(): any {
    return this._identidadMarca;
  }

  brandFontFeedback = '';
  private fontLoadTick = signal<number>(0);

  private disenoVisualService = inject(DisenoVisualService);
  config = this.disenoVisualService.config;
  tipografias = this.disenoVisualService.tipografias;
  tipografiasPreview = signal<TypographyItem[] | null>(null);
  private lastSyncedSignature = '';

  // Estados de control algorítmico y matemático
  layoutDensity = signal<LayoutDensity>('normal');
  baselineGridStep = signal<number>(4);
  enableFluidClamp = signal<boolean>(true);
  selectedArchetype = signal<TypographicArchetype>('saas');

  gridModes = [
    { label: 'Rejilla 4px (Recomendada UI)', value: 4 },
    { label: 'Rejilla 8px (Espaciado amplio)', value: 8 },
    { label: 'Ratio Proporcional (Editorial)', value: 0 }
  ];

  setBaselineGridStep(step: number | string) {
    const parsed = Number(step);
    this.baselineGridStep.set(Number.isFinite(parsed) ? parsed : 4);
    this.previewEscala();
    this.persistirMetadatosConfiguracion();
  }

  setEscalaBase(val: number) {
    this.escalaBase = val;
    this.previewEscala();
  }

  setEscalaRatio(val: number) {
    this.escalaRatio = val;
    this.previewEscala();
  }

  setLayoutDensity(val: LayoutDensity) {
    this.layoutDensity.set(val);
    this.previewEscala();
  }

  setEnableFluidClamp(val: boolean) {
    this.enableFluidClamp.set(val);
    this.previewEscala();
  }

  isReadingStyle(tipo: TypographyItem): boolean {
    return isContinuousReadingStyle(tipo);
  }

  usesUnitlessLineHeightExport(): boolean {
    return this.enableFluidClamp() || this.baselineGridStep() <= 0;
  }

  arquetipos: Array<{ id: TypographicArchetype; label: string; desc: string }> = [
    { id: 'saas', label: 'SaaS / Pro', desc: 'Interfaces corporativas y funcionales' },
    { id: 'tech', label: 'Tech / Modern', desc: 'Startups, Web3 y productos digitales' },
    { id: 'dashboard', label: 'Dashboard', desc: 'Alta densidad de información y métricas' },
    { id: 'editorial', label: 'Editorial', desc: 'Publicaciones, elegancia y autoridad' },
    { id: 'friendly', label: 'Amigable', desc: 'B2C, apps de consumo y calidez' },
    { id: 'minimalist', label: 'Minimalista', desc: 'Diseño sobrio, suizo y estructurado' }
  ];

  setArchetype(arch: TypographicArchetype) {
    this.selectedArchetype.set(arch);
    this.persistirMetadatosConfiguracion();
  }

  // Modals state
  showTypographyModal = false;
  isNewTypography = false;
  editingTypography: Partial<TypographyItem> = {};

  // Modo de visualización (Especificaciones vs Vista Técnica)
  modoAvanzado = false;
  mostrarGridOverlay = false;
  textoMuestra = 'El veloz murciélago hindú comía feliz cardillo y kiwi.';
  copiedTokenId: number | string | null = null;

  toggleModoAvanzado() {
    this.modoAvanzado = !this.modoAvanzado;
  }

  // Agrupaciones reactivas para la Vista Básica (Fuente Principal y Secundaria)
  tipografiasPrincipales = computed<TypographyItem[]>(() => {
    const lista = this.tipografiasPreview() || this.tipografias();
    return lista.filter(t => t.tipo_fuente === 'Principal');
  });

  tipografiasSecundarias = computed<TypographyItem[]>(() => {
    const lista = this.tipografiasPreview() || this.tipografias();
    return lista.filter(t => t.tipo_fuente === 'Secundaria');
  });

  estiloTitularPreview = computed<TypographyItem | undefined>(() => {
    const lista = this.tipografiasPrincipales();
    return lista.find(t => t.estilo === 'Display') || lista.find(t => t.estilo === 'H1') || lista[0];
  });

  estiloCuerpoPreview = computed<TypographyItem | undefined>(() => {
    const lista = this.tipografiasSecundarias();
    return lista.find(t => t.estilo === 'Body') || lista[0];
  });

  // Progresión ordenada de menor a mayor para el visualizador gráfico (Equalizer/Stepper)
  progresionAscendente = computed(() => {
    const lista = this.tipografiasPreview() || this.tipografias();
    return [...lista].sort((a, b) => a.tamano_px - b.tamano_px);
  });

  // Tamaño máximo para calcular las alturas relativas del ecualizador
  maxTamanoPx = computed(() => {
    const lista = this.progresionAscendente();
    if (lista.length === 0) return 64;
    return Math.max(...lista.map(t => t.tamano_px));
  });

  getBarHeightPercentage(tamanoPx: number): number {
    const max = this.maxTamanoPx();
    if (max <= 0) return 30;
    const raw = (tamanoPx / max) * 100;
    return Math.max(16, Math.min(100, Math.round(raw)));
  }

  escalaBase = 16;
  escalaRatio = 1.25;

  fuentesDisponibles = [
    'Inter', 'Roboto', 'Outfit', 'Poppins', 'Montserrat',
    'Open Sans', 'Lato', 'Oswald', 'Raleway', 'Playfair Display',
    'Nunito', 'Merriweather', 'Rubik', 'Ubuntu', 'Lora',
    'Work Sans', 'Fira Sans', 'Quicksand', 'Karla', 'Space Grotesk'
  ];

  ratios = [
    { nombre: 'Minor Second (1.067) · Móvil / Tablas', valor: 1.067 },
    { nombre: 'Major Second (1.125) · Dashboards', valor: 1.125 },
    { nombre: 'Minor Third (1.200) · UI Compacta', valor: 1.200 },
    { nombre: 'Major Third (1.250) · SaaS / Recomendado', valor: 1.250 },
    { nombre: 'Perfect Fourth (1.333) · Editorial', valor: 1.333 },
    { nombre: 'Augmented Fourth (1.414) · Landing', valor: 1.414 },
    { nombre: 'Golden Ratio (1.618) · Hero / Display', valor: 1.618 }
  ];

  constructor() {
    // Sincronización reactiva de Google Fonts y metadatos desde DisenoVisualConfig
    effect(() => {
      const cfg = this.config();
      if (cfg) {
        this.ensureFontInList(cfg.fuente_principal);
        this.ensureFontInList(cfg.fuente_secundaria);
        this.loadGoogleFont(cfg.fuente_principal);
        this.loadGoogleFont(cfg.fuente_secundaria);

        // 1. Cargar metadatos tipográficos persistidos desde el backend
        if (cfg.escala_base !== undefined && cfg.escala_base !== null && cfg.escala_base > 0) {
          this.escalaBase = cfg.escala_base;
        }
        if (cfg.escala_ratio !== undefined && cfg.escala_ratio !== null && cfg.escala_ratio > 1) {
          this.escalaRatio = cfg.escala_ratio;
        }
        if (cfg.baseline_grid_step !== undefined && cfg.baseline_grid_step !== null) {
          this.baselineGridStep.set(cfg.baseline_grid_step);
        }
        if (cfg.arquetipo) {
          this.selectedArchetype.set(cfg.arquetipo as TypographicArchetype);
        }
      }
    });

    // 2. Respaldo heurístico automático únicamente para proyectos antiguos sin metadatos persistidos
    effect(() => {
      const cfg = this.config();
      const hasPersistedScale = cfg?.escala_base && cfg?.escala_ratio;
      if (hasPersistedScale) return;

      const lista = this.tipografias();
      if (lista && lista.length > 0 && !this.tipografiasPreview()) {
        const sig = lista.map(t => `${t.estilo}:${t.tamano_px}`).join('|');
        if (sig !== this.lastSyncedSignature) {
          this.lastSyncedSignature = sig;
          const bodyItem = lista.find(t => t.estilo.toUpperCase() === 'BODY');
          if (bodyItem && bodyItem.tamano_px >= 12) {
            this.escalaBase = bodyItem.tamano_px;
          }

          const base = this.escalaBase || 16;
          const h2Item = lista.find(t => t.estilo.toUpperCase() === 'H2');
          const h1Item = lista.find(t => t.estilo.toUpperCase() === 'H1');
          let estimatedRatio = 1.25;
          if (h2Item && h2Item.tamano_px > base) {
            estimatedRatio = Math.pow(h2Item.tamano_px / base, 1 / 4);
          } else if (h1Item && h1Item.tamano_px > base) {
            estimatedRatio = Math.pow(h1Item.tamano_px / base, 1 / 5);
          }

          let closest = this.ratios[3]; // 1.250 por defecto
          let minDiff = Infinity;
          for (const r of this.ratios) {
            const diff = Math.abs(r.valor - estimatedRatio);
            if (diff < minDiff) {
              minDiff = diff;
              closest = r;
            }
          }
          this.escalaRatio = closest.valor;
        }
      }
    });
  }

  loadGoogleFont(fontFamily: string) {
    loadGoogleFont(fontFamily);
  }

  private ensureFontInList(fontName?: string): void {
    const clean = (fontName || '').trim();
    if (!clean) return;
    const exists = this.fuentesDisponibles.some((f) => f.toLowerCase() === clean.toLowerCase());
    if (!exists) {
      this.fuentesDisponibles = [clean, ...this.fuentesDisponibles];
    }
  }

  get manualFontPrimary(): string {
    return (this.identidadMarca?.tipografia?.principal || '').trim();
  }

  get manualFontSecondary(): string {
    return (this.identidadMarca?.tipografia?.secundaria || '').trim();
  }

  isCatalogFont(fontName?: string): boolean {
    return isFontInMorphologyCatalog(fontName);
  }

  private preloadManualFonts(): void {
    for (const font of [this.manualFontPrimary, this.manualFontSecondary]) {
      if (font) {
        loadGoogleFont(font, () => this.fontLoadTick.update((n) => n + 1));
      }
    }
  }

  getManualFontEntries(): Array<{
    role: 'principal' | 'secundaria';
    label: string;
    name: string;
    status: ResolvedFontStatus;
    suggestion: string | null;
  }> {
    this.fontLoadTick(); // subscribe template to async Google Font load/error events
    const entries: Array<{ role: 'principal' | 'secundaria'; label: string; name: string }> = [
      { role: 'principal', label: 'Principal', name: this.manualFontPrimary },
      { role: 'secundaria', label: 'Secundaria', name: this.manualFontSecondary }
    ];
    return entries
      .filter((e) => Boolean(e.name))
      .map((e) => {
        const resolved = resolveFontStatus(e.name);
        return { ...e, ...resolved };
      });
  }

  applyManualFontCorrection(role: 'principal' | 'secundaria', correctedFont: string): void {
    if (!this._identidadMarca) return;
    this._identidadMarca = {
      ...this._identidadMarca,
      tipografia: {
        ...(this._identidadMarca.tipografia || {}),
        [role]: correctedFont
      }
    };
    this.preloadManualFonts();
    this.aplicarTipografiaManual();
  }

  aplicarTipografiaManual(): void {
    const cfg = this.config();
    if (!cfg) return;

    const primary = this.manualFontPrimary;
    let secondary = this.manualFontSecondary;

    if (primary) {
      this.ensureFontInList(primary);
      this.loadGoogleFont(primary);
      cfg.fuente_principal = primary;

      // Si el manual solo define fuente principal, sugerir la mejor secundaria del catálogo
      if (!secondary) {
        const recs = recommendOptimalPairings(primary, this.selectedArchetype(), cfg.fuente_secundaria || '');
        if (recs.length > 0) {
          secondary = recs[0].secondaryFont;
        }
      }
    }

    if (secondary) {
      this.ensureFontInList(secondary);
      this.loadGoogleFont(secondary);
      cfg.fuente_secundaria = secondary;
    }

    if (primary || secondary) {
      this.actualizarConfiguracion();
      this.brandFontFeedback = 'Fuentes del manual de marca aplicadas al sistema tipográfico.';
      setTimeout(() => { this.brandFontFeedback = ''; }, 3500);
    }
  }

  // =========================================================================
  // MODELO 4: EVALUACIÓN DE EMPAREJAMIENTO TIPOGRÁFICO (NMF / CHOI & HYUN 2024)
  // =========================================================================
  isPrimaryInCatalog = computed<boolean>(() => {
    const principal = this.config()?.fuente_principal || 'Inter';
    return isFontInMorphologyCatalog(principal);
  });

  isSecondaryInCatalog = computed<boolean>(() => {
    const secundaria = this.config()?.fuente_secundaria || 'Inter';
    return isFontInMorphologyCatalog(secundaria);
  });

  canEvaluatePairing = computed<boolean>(() => {
    return this.isPrimaryInCatalog() && this.isSecondaryInCatalog();
  });

  pairingEvaluation = computed<FontPairingEvaluation>(() => {
    const cfg = this.config();
    const principal = cfg?.fuente_principal || 'Inter';
    const secundaria = cfg?.fuente_secundaria || 'Inter';
    return evaluateFontPairing(principal, secundaria);
  });

  recommendedPairings = computed(() => {
    if (!this.isPrimaryInCatalog()) return [];
    const cfg = this.config();
    const principal = cfg?.fuente_principal || 'Inter';
    const secundaria = cfg?.fuente_secundaria || '';
    const recommendations = recommendOptimalPairings(principal, this.selectedArchetype(), secundaria);
    return recommendations.filter(
      r => r.secondaryFont.toLowerCase() !== secundaria.toLowerCase() &&
           r.secondaryFont.toLowerCase() !== principal.toLowerCase()
    );
  });

  aplicarParejaRecomendada(fontName: string) {
    const currentConfig = this.config();
    if (currentConfig) {
      currentConfig.fuente_secundaria = fontName;
      this.actualizarConfiguracion();
    }
  }

  // =========================================================================
  // MODELO 7 & 1 & 2: GENERADOR DE ESCALA ARMÓNICA INTEGRADA (GRID 4PX + TRACKING)
  // =========================================================================
  previewEscala() {
    const scaleItems = generateHarmonicScale(this.escalaBase, this.escalaRatio, {
      gridStep: this.baselineGridStep(),
      density: this.layoutDensity(),
      includeFluid: this.enableFluidClamp(),
      archetype: this.selectedArchetype()
    });

    const nuevasTipografias: TypographyItem[] = scaleItems.map(item => ({
      proyecto_id: this.proyectoId,
      estilo: item.estilo,
      tamano_px: item.tamano_px,
      peso: item.peso,
      interlineado: item.interlineado,
      tipo_fuente: item.tipo_fuente,
      orden: item.orden,
      letter_spacing: item.letter_spacing,
      line_height_px: item.line_height_px
    }));

    this.tipografiasPreview.set(nuevasTipografias);
  }

  guardarEscalaPreview() {
    const preview = this.tipografiasPreview();
    if (preview) {
      this.disenoVisualService.reemplazarTipografias(this.proyectoId, preview).subscribe(() => {
        this.tipografiasPreview.set(null);
        this.persistirMetadatosConfiguracion();
      });
    }
  }

  cancelarEscalaPreview() {
    this.tipografiasPreview.set(null);
  }

  // =========================================================================
  // MODELO 1: TRACKING ÓPTICO PARA RENDERIZADO
  // =========================================================================
  getTracking(size: number, weight: string): string {
    return calculateOpticalTracking(size, weight).cssValue;
  }

  // =========================================================================
  // MODELO 2: RITMO VERTICAL A 4PX
  // =========================================================================
  getLineHeightPx(size: number, interlineado?: number): number {
    if (interlineado) {
      return Math.round(size * interlineado);
    }
    return calculateDynamicLineHeight(size, this.baselineGridStep(), this.layoutDensity()).snappedPx;
  }

  // =========================================================================
  // MODELO 5: FRECUENCIA ESPACIAL Y LEGIBILIDAD
  // =========================================================================
  get advertenciaProporciones(): string | null {
    if (!this.editingTypography || !this.editingTypography.tamano_px) return null;
    const size = this.editingTypography.tamano_px;
    const lh = this.editingTypography.interlineado;
    const weight = this.editingTypography.peso || 'Regular (400)';
    const estilo = this.editingTypography.estilo || '';

    const spatialValidation = validateSpatialLegibility(size, weight, estilo);
    if (!spatialValidation.isCompliant && spatialValidation.warnings.length > 0) {
      return spatialValidation.warnings.join(' ') + (spatialValidation.recommendation ? ` Sugerencia: ${spatialValidation.recommendation}` : '');
    }

    // Regla 1: Titulares grandes necesitan interlineado corto
    if (size > 32 && lh && lh > 1.3) {
      return `Los textos grandes (${size}px) se ven desconectados con tanto interlineado (${lh}). Te sugerimos reducirlo a 1.1 o 1.2.`;
    }

    // Regla 2: Textos de párrafo necesitan interlineado amplio
    if (size <= 18 && lh && lh < 1.4) {
      return `Los textos pequeños para lectura requieren más "aire". Un interlineado de ${lh} dificulta la lectura. Sugerido: 1.5 o mayor.`;
    }

    return null;
  }

  // =========================================================================
  // EXPORTACIÓN DE TOKENS
  // =========================================================================
  tokensExport = computed(() => {
    const lista = this.tipografiasPreview() || this.tipografias();
    const cfg = this.config();
    return exportDesignTokens(
      lista,
      cfg?.fuente_principal || 'Inter',
      cfg?.fuente_secundaria || 'Inter',
      {
        includeFluid: this.enableFluidClamp(),
        gridStep: this.baselineGridStep(),
        basePx: this.escalaBase,
        ratio: this.escalaRatio
      }
    );
  });

  // Modal de Exportación Global de Design Tokens
  showTokensModal = false;
  activeTokenTab: 'css' | 'tailwind' | 'json' = 'css';
  copiedTokens = false;

  abrirModalTokens() {
    this.showTokensModal = true;
    this.copiedTokens = false;
  }

  cerrarModalTokens() {
    this.showTokensModal = false;
  }

  setActiveTokenTab(tab: 'css' | 'tailwind' | 'json') {
    this.activeTokenTab = tab;
    this.copiedTokens = false;
  }

  getCurrentTokenCode(): string {
    const tokens = this.tokensExport();
    switch (this.activeTokenTab) {
      case 'css':
        return tokens.cssVariables;
      case 'tailwind':
        return `// tailwind.config.js\nmodule.exports = ${JSON.stringify(tokens.tailwindConfig, null, 2)};\n`;
      case 'json':
        return tokens.w3cTokensJson;
    }
  }

  copiarTokensActuales() {
    const code = this.getCurrentTokenCode();
    if (navigator?.clipboard?.writeText) {
      navigator.clipboard.writeText(code).then(() => {
        this.copiedTokens = true;
        setTimeout(() => {
          this.copiedTokens = false;
        }, 2200);
      }).catch(err => console.warn('Error al copiar tokens:', err));
    }
  }

  descargarArchivoTokens() {
    const code = this.getCurrentTokenCode();
    let filename = 'typography-tokens.css';
    let mimeType = 'text/css';

    if (this.activeTokenTab === 'tailwind') {
      filename = 'tailwind.typography.config.js';
      mimeType = 'application/javascript';
    } else if (this.activeTokenTab === 'json') {
      filename = 'tokens.typography.json';
      mimeType = 'application/json';
    }

    const blob = new Blob([code], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  abrirModalTipografia(tipo?: TypographyItem) {
    if (tipo) {
      this.isNewTypography = false;
      this.editingTypography = { ...tipo };
    } else {
      this.isNewTypography = true;
      const lhDefault = calculateDynamicLineHeight(16, this.baselineGridStep(), this.layoutDensity());
      const trackingDefault = calculateOpticalTracking(16, 'Regular (400)');
      this.editingTypography = {
        proyecto_id: this.proyectoId,
        estilo: 'Nuevo Estilo',
        tamano_px: 16,
        peso: 'Regular (400)',
        interlineado: lhDefault.ratio,
        tipo_fuente: 'Principal',
        orden: this.tipografias().length,
        letter_spacing: trackingDefault.trackingEm,
        line_height_px: lhDefault.snappedPx
      };
    }
    this.showTypographyModal = true;
  }

  cerrarModalTipografia() {
    this.showTypographyModal = false;
  }

  guardarTipografia() {
    // Recalcular siempre letter_spacing y line_height_px según el tamaño, peso e interlineado actuales
    if (this.editingTypography.tamano_px) {
      const size = this.editingTypography.tamano_px;
      const weight = this.editingTypography.peso || 'Regular (400)';
      this.editingTypography.letter_spacing = calculateOpticalTracking(size, weight).trackingEm;
      if (this.editingTypography.interlineado) {
        this.editingTypography.line_height_px = Math.round(size * this.editingTypography.interlineado);
      }
    }

    if (this.isNewTypography) {
      this.disenoVisualService.agregarTipografia(this.editingTypography as TypographyItem).subscribe(() => {
        this.cerrarModalTipografia();
      });
    } else {
      this.disenoVisualService.actualizarTipografia(this.editingTypography as TypographyItem).subscribe(() => {
        this.cerrarModalTipografia();
      });
    }
  }

  eliminarTipografia(id: number | undefined) {
    if (id) {
      this.disenoVisualService.eliminarTipografia(id).subscribe();
    }
  }

  persistirMetadatosConfiguracion() {
    const currentConfig = this.config();
    if (currentConfig) {
      currentConfig.escala_base = this.escalaBase;
      currentConfig.escala_ratio = this.escalaRatio;
      currentConfig.baseline_grid_step = this.baselineGridStep();
      currentConfig.arquetipo = this.selectedArchetype();
      this.actualizarConfiguracion();
    }
  }

  actualizarConfiguracion() {
    const currentConfig = this.config();
    if (currentConfig) {
      this.disenoVisualService.actualizarConfig(currentConfig).subscribe();
    }
  }

  // =========================================================================
  // UI/UX HELPERS: PRESETS, CONVERSIÓN DE PESO Y COPIADO DE CSS
  // =========================================================================
  setPresetTexto(preset: 'pangram' | 'headline' | 'numbers') {
    switch (preset) {
      case 'headline':
        this.textoMuestra = 'Diseño de Interfaces Modernas y Sistemas Escalables';
        break;
      case 'numbers':
        this.textoMuestra = '0123456789 • +34 912 345 678 • $1,280,450.00 USD';
        break;
      case 'pangram':
      default:
        this.textoMuestra = 'El veloz murciélago hindú comía feliz cardillo y kiwi.';
        break;
    }
  }

  getFontWeightNumber(peso: string | undefined): number {
    if (!peso) return 400;
    if (peso.includes('800')) return 800;
    if (peso.includes('700')) return 700;
    if (peso.includes('600')) return 600;
    if (peso.includes('500')) return 500;
    if (peso.includes('300')) return 300;
    return 400;
  }

  copiarTokenCSS(tipo: TypographyItem) {
    const fontFamily = tipo.tipo_fuente === 'Principal'
      ? this.config()?.fuente_principal || 'Inter'
      : this.config()?.fuente_secundaria || 'Inter';
    const tracking = this.getTracking(tipo.tamano_px, tipo.peso);
    const lhPx = this.getLineHeightPx(tipo.tamano_px, tipo.interlineado);
    const weightNum = this.getFontWeightNumber(tipo.peso);
    const basePx = this.escalaBase > 0 ? this.escalaBase : 16;
    const remValue = (tipo.tamano_px / basePx).toFixed(3);
    const unitlessRatio = Number((tipo.interlineado || lhPx / Math.max(1, tipo.tamano_px)).toFixed(3));

    let cssSnippet: string;
    if (this.enableFluidClamp()) {
      const clampCss = resolveItemFluidClamp(tipo, basePx, this.escalaRatio);
      cssSnippet = `/* Token Tipográfico: ${tipo.estilo} (Fluido clamp) */\nfont-family: '${fontFamily}', sans-serif;\nfont-size: ${clampCss}; /* desktop: ${tipo.tamano_px}px (${remValue}rem) */\nline-height: ${unitlessRatio}; /* ratio adimensional para escalado fluido (~${lhPx}px en desktop) */\nfont-weight: ${weightNum};\nletter-spacing: ${tracking};`;
    } else if (this.baselineGridStep() <= 0) {
      cssSnippet = `/* Token Tipográfico: ${tipo.estilo} (Editorial / Ratio Libre) */\nfont-family: '${fontFamily}', sans-serif;\nfont-size: ${remValue}rem; /* ${tipo.tamano_px}px */\nline-height: ${unitlessRatio}; /* ratio prioritario para lectura continua (~${lhPx}px) */\nfont-weight: ${weightNum};\nletter-spacing: ${tracking};`;
    } else {
      cssSnippet = `/* Token Tipográfico: ${tipo.estilo} (Rejilla ${this.baselineGridStep()}px UI) */\nfont-family: '${fontFamily}', sans-serif;\nfont-size: ${tipo.tamano_px}px; /* ${remValue}rem */\nline-height: ${lhPx}px; /* rejilla ${this.baselineGridStep()}px (ratio: ${unitlessRatio}) */\nfont-weight: ${weightNum};\nletter-spacing: ${tracking};`;
    }

    if (navigator?.clipboard?.writeText) {
      navigator.clipboard.writeText(cssSnippet).then(() => {
        const idKey = tipo.id ?? tipo.estilo;
        this.copiedTokenId = idKey;
        setTimeout(() => {
          if (this.copiedTokenId === idKey) {
            this.copiedTokenId = null;
          }
        }, 2200);
      }).catch(err => {
        console.warn('Error al copiar CSS:', err);
      });
    }
  }
}
