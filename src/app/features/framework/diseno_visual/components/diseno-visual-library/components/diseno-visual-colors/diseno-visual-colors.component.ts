import { Component, Input, computed, inject, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  DisenoVisualService,
  ColorItem,
  MSSBOAOptimizeRequest,
  MSSBOAOptimizeResponse,
  MaterialYouGenerateRequest,
  MaterialYouGenerateResponse,
  MaterialYouColorToken
} from '../../../../services/diseno-visual.service';
import {
  contrastRatio,
  hexToHsl,
  hslToHex
} from '../../../../utils/color-utils';

@Component({
  selector: 'app-diseno-visual-colors',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './diseno-visual-colors.component.html',
  styleUrls: ['./diseno-visual-colors.component.scss']
})
export class DisenoVisualColorsComponent {
  @Input({ required: true }) proyectoId!: number;
  @Input() identidadMarca: any = null;

  private disenoVisualService = inject(DisenoVisualService);
  colores = this.disenoVisualService.colores;

  rolesDisponibles = [
    'Principal', 'Secundario', 'Acento', 'Fondo', 'Superficie',
    'Texto principal', 'Texto secundario', 'Borde', 'Éxito',
    'Advertencia', 'Error', 'Información', 'Personalizado'
  ];

  // Modals and Generator State
  showColorModal = false;
  showDeleteModal = false;
  showGeneradoresDropdown = false;
  editingColor: Partial<ColorItem> = {};
  colorToDelete: ColorItem | null = null;
  isNewColor = false;

  toggleGeneradoresDropdown() {
    this.showGeneradoresDropdown = !this.showGeneradoresDropdown;
  }

  cerrarGeneradoresDropdown() {
    this.showGeneradoresDropdown = false;
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent) {
    const target = event.target as HTMLElement;
    if (!target.closest('.dropdown')) {
      this.showGeneradoresDropdown = false;
    }
  }

  // MSSBOA Optimizer State
  showMssboaModal = false;
  mssboaIsOptimizing = false;
  mssboaBaseHex = '#2563EB';
  mssboaHarmonyType = 'Complementary';
  mssboaHarmonyTypes = [
    { id: 'Complementary', label: 'Complementaria (Equilibrio opuesto)' },
    { id: 'Analogous', label: 'Análoga (Armonía vecina serena)' },
    { id: 'Triadic', label: 'Triádica (3 colores dinámicos)' },
    { id: 'SplitComplementary', label: 'Complementaria Dividida (Contraste fino)' },
    { id: 'Tetradic', label: 'Tetrádica (Doble complementaria rica)' },
    { id: 'Matsuda_V', label: 'Plantilla Matsuda Tipo V (Doble foco)' },
    { id: 'Matsuda_Y', label: 'Plantilla Matsuda Tipo Y (Tríada extendida)' }
  ];
  mssboaThemeMode: string = 'light';
  mssboaPopulationSize: number = 30;
  mssboaIterations: number = 50;
  mssboaResult: MSSBOAOptimizeResponse | null = null;
  mssboaApplyMode: 'replace' | 'append' = 'replace';
  mssboaFeedbackMessage: string = '';
  mssboaActiveTab: 'tokens' | 'preview' = 'tokens';

  // Colores fijos opcionales del Manual de Marca (Anclaje / Pinning)
  usePinnedManualColors = false;
  pinnedManualColors: Array<{ rol: string; hex: string; enabled: boolean; nombre?: string }> = [];
  brandImportFeedback = '';

  // Material You (Material Design 3 / HCT) State
  showMaterialYouModal = false;
  myIsGenerating = false;
  myBaseHex = '#2563EB';
  myVariant = 'TONAL_SPOT';
  myVariants = [
    { id: 'TONAL_SPOT', label: 'Tonal Spot (Equilibrado / Android M3 Estándar)' },
    { id: 'VIBRANT', label: 'Vibrante (Máxima saturación y dinamismo visual)' },
    { id: 'EXPRESSIVE', label: 'Expresivo (Complementarios lúdicos y cálidos)' },
    { id: 'FIDELITY', label: 'Fidelidad (Estricto apego al color de marca)' },
    { id: 'CONTENT', label: 'Contenido (Alineado finamente a la fuente)' },
    { id: 'NEUTRAL', label: 'Neutral (Elegante y sutileza cromática)' },
    { id: 'MONOCHROME', label: 'Monocromático (Escala de grises minimalista)' },
    { id: 'FRUIT_SALAD', label: 'Fruit Salad (Contraste fresco y audaz)' },
    { id: 'RAINBOW', label: 'Rainbow (Cromática diversa y viva)' }
  ];
  myThemeMode: 'light' | 'dark' = 'light';
  myContrastLevel: number = 0.0;
  myContrastOptions = [
    { val: 0.0, label: 'Normal (0.0)' },
    { val: 0.5, label: 'Medio (+0.5)' },
    { val: 1.0, label: 'Alto Contraste (+1.0)' },
    { val: -0.5, label: 'Suave (-0.5)' }
  ];
  myResult: MaterialYouGenerateResponse | null = null;
  myApplyMode: 'replace' | 'append' = 'replace';
  myFeedbackMessage = '';
  myImageFileName = '';
  myImageBase64: string | null = null;
  myActiveTab: 'tokens' | 'tonal' | 'preview' = 'tokens';
  myTonalKeys: number[] = [0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 95, 99, 100];

  // Color utilities re-exposed for templates
  contrastRatio = contrastRatio;

  // Color CRUD
  abrirModalColor(color?: ColorItem) {
    if (color) {
      this.isNewColor = false;
      this.editingColor = { ...color };
    } else {
      this.isNewColor = true;
      this.editingColor = {
        proyecto_id: this.proyectoId,
        nombre: 'Nuevo Color',
        token_name: 'color.nuevo',
        hex_code: '#000000',
        uso: 'Principal'
      };
    }
    this.showColorModal = true;
  }

  cerrarModalColor() {
    this.showColorModal = false;
    this.editingColor = {};
  }

  guardarColor() {
    if (this.isNewColor) {
      const nuevoColor = { ...this.editingColor, orden: this.colores().length } as ColorItem;
      this.disenoVisualService.agregarColor(nuevoColor).subscribe(() => {
        this.cerrarModalColor();
      });
    } else {
      this.disenoVisualService.actualizarColor(this.editingColor as ColorItem).subscribe(() => {
        this.cerrarModalColor();
      });
    }
  }

  actualizarUsoColor(color: ColorItem) {
    this.disenoVisualService.actualizarColor(color).subscribe();
  }

  abrirModalEliminar(color: ColorItem) {
    this.colorToDelete = color;
    if (this.colorToDelete && !this.colorToDelete.usos_count) {
      this.colorToDelete.usos_count = Math.floor(Math.random() * 5);
    }
    this.showDeleteModal = true;
  }

  cerrarModalEliminar() {
    this.showDeleteModal = false;
    this.colorToDelete = null;
  }

  confirmarEliminarColor() {
    if (this.colorToDelete?.id) {
      this.disenoVisualService.eliminarColor(this.colorToDelete.id).subscribe(() => {
        this.cerrarModalEliminar();
      });
    }
  }

  // --- Validación Estética (Temperatura/Saturación) ---
  promedioSaturacion(): number {
    const cols = this.colores();
    if (!cols || cols.length === 0) return 0;

    let sum = 0;
    let count = 0;
    for (const c of cols) {
      if (
        c.uso === 'Fondo' ||
        c.uso === 'Superficie' ||
        c.hex_code.toUpperCase() === '#FFFFFF' ||
        c.hex_code.toUpperCase() === '#000000'
      ) {
        continue;
      }
      const hsl = hexToHsl(c.hex_code);
      if (hsl) {
        sum += hsl.s;
        count++;
      }
    }
    return count > 0 ? sum / count : 0;
  }

  get saturacionInconsistente(): { isWarning: boolean; suggestedHex: string; currentSat: number; avgSat: number } {
    if (!this.editingColor || !this.editingColor.hex_code) {
      return { isWarning: false, suggestedHex: '', currentSat: 0, avgSat: 0 };
    }

    if (this.colores().length < 3) {
      return { isWarning: false, suggestedHex: '', currentSat: 0, avgSat: 0 };
    }

    const hsl = hexToHsl(this.editingColor.hex_code);
    if (!hsl) {
      return { isWarning: false, suggestedHex: '', currentSat: 0, avgSat: 0 };
    }

    if (hsl.l > 0.95 || hsl.l < 0.05 || hsl.s < 0.05) {
      return { isWarning: false, suggestedHex: '', currentSat: 0, avgSat: 0 };
    }

    const avgSat = this.promedioSaturacion();
    const diff = Math.abs(hsl.s - avgSat);
    if (diff > 0.35) {
      const suggestedHex = hslToHex(hsl.h, avgSat, hsl.l);
      return {
        isWarning: true,
        suggestedHex,
        currentSat: Math.round(hsl.s * 100),
        avgSat: Math.round(avgSat * 100)
      };
    }

    return { isWarning: false, suggestedHex: '', currentSat: 0, avgSat: 0 };
  }

  aplicarSaturacionSugerida() {
    const warn = this.saturacionInconsistente;
    if (warn.isWarning) {
      this.editingColor.hex_code = warn.suggestedHex;
    }
  }


  // --- MSSBOA Optimizer ---
  private resolveBaseHex(): string {
    const manualColors = this.getManualBrandColors();
    if (manualColors.length > 0) {
      const principal = manualColors.find((c) => c.rol === 'Principal');
      return (principal || manualColors[0]).hex;
    }

    const primaryCol = this.colores().find((c: ColorItem) => c.uso === 'Principal');
    return primaryCol?.hex_code || (this.colores().length > 0 ? this.colores()[0].hex_code : '#2563EB');
  }

  abrirModalMSSBOA() {
    this.showGeneradoresDropdown = false;
    this.showMssboaModal = true;
    this.mssboaFeedbackMessage = '';
    this.mssboaBaseHex = this.resolveBaseHex();
    this.prefillPinnedManualColors();

    if (!this.mssboaResult) {
      this.ejecutarMSSBOA();
    }
  }

  cerrarModalMSSBOA() {
    this.showMssboaModal = false;
  }

  ejecutarMSSBOA() {
    this.mssboaIsOptimizing = true;
    this.mssboaFeedbackMessage = '';

    const req: MSSBOAOptimizeRequest = {
      base_hex: this.mssboaBaseHex,
      harmony_type: this.mssboaHarmonyType,
      mode: this.mssboaThemeMode,
      population_size: this.mssboaPopulationSize,
      max_iterations: this.mssboaIterations,
      pinned_colors: this.usePinnedManualColors ? this.buildPinnedColorsMap() : undefined
    };

    this.disenoVisualService.optimizarConMSSBOA(req).subscribe({
      next: (res) => {
        this.mssboaResult = res;
        this.mssboaIsOptimizing = false;
      },
      error: (err) => {
        console.error('Error optimizando paleta con MSSBOA:', err);
        this.mssboaIsOptimizing = false;
        this.mssboaFeedbackMessage = 'Ocurrió un error al ejecutar el algoritmo MSSBOA.';
      }
    });
  }

  aplicarPaletaMSSBOA() {
    if (!this.mssboaResult || !this.mssboaResult.colores) return;

    const nuevosColores: ColorItem[] = this.mssboaResult.colores.map((c, idx) => ({
      proyecto_id: this.proyectoId,
      hex_code: c.hex_code,
      nombre: c.nombre,
      token_name: c.token_name,
      uso: c.uso,
      orden: idx
    }));

    this.persistGeneratedPalette(
      nuevosColores,
      this.mssboaApplyMode,
      () => {
        this.mssboaFeedbackMessage =
          this.mssboaApplyMode === 'replace'
            ? '¡Paleta cromática optimizada con MSSBOA aplicada con éxito al Design System!'
            : '¡Tokens cromáticos fusionados y actualizados en el Design System!';
        setTimeout(() => this.cerrarModalMSSBOA(), 1200);
      },
      (err) => {
        console.error('Error aplicando paleta MSSBOA:', err);
        this.mssboaFeedbackMessage = 'Error al persistir los colores en el servidor.';
      },
      false
    );
  }

    onSelectMSSBOABase(hex: string) {
      this.mssboaBaseHex = hex;
      this.ejecutarMSSBOA();
    }

    // --- Material Design 3 (Material You / HCT) ---
    abrirModalMaterialYou() {
      this.showGeneradoresDropdown = false;
      this.showMaterialYouModal = true;
      this.myFeedbackMessage = '';
      this.myBaseHex = this.resolveBaseHex();
      this.prefillPinnedManualColors();

      if (!this.myResult) {
        this.ejecutarMaterialYou();
      }
    }

    cerrarModalMaterialYou() {
      this.showMaterialYouModal = false;
    }

    ejecutarMaterialYou() {
      this.myIsGenerating = true;
      this.myFeedbackMessage = '';

      const req: MaterialYouGenerateRequest = {
        base_hex: this.myBaseHex,
        variant: this.myVariant,
        mode: this.myThemeMode,
        contrast_level: this.myContrastLevel,
        image_base64: this.myImageBase64 || undefined,
        pinned_colors: this.usePinnedManualColors ? this.buildPinnedColorsMap() : undefined
      };

      this.disenoVisualService.generarConMaterialYou(req).subscribe({
        next: (res) => {
          this.myResult = res;
          if (res.source_hex && this.myImageBase64) {
            this.myBaseHex = res.source_hex;
          }
          this.myIsGenerating = false;
        },
        error: (err) => {
          console.error('Error generando paleta con Material You:', err);
          this.myIsGenerating = false;
          this.myFeedbackMessage = 'Ocurrió un error al contactar al motor de Material You en el servidor.';
        }
      });
    }

    onSelectMaterialYouBase(hex: string) {
      this.myBaseHex = hex;
      this.myImageBase64 = null;
      this.myImageFileName = '';
      this.ejecutarMaterialYou();
    }

    onUploadBrandImage(event: Event) {
      const input = event.target as HTMLInputElement;
      if (input.files && input.files.length > 0) {
        const file = input.files[0];
        this.myImageFileName = file.name;
        const reader = new FileReader();
        reader.onload = (e: ProgressEvent<FileReader>) => {
          this.myImageBase64 = e.target?.result as string;
          this.ejecutarMaterialYou();
        };
        reader.readAsDataURL(file);
      }
    }

    limpiarImagen() {
      this.myImageBase64 = null;
      this.myImageFileName = '';
      this.ejecutarMaterialYou();
    }

    aplicarPaletaMaterialYou() {
      if (!this.myResult || !this.myResult.colores) return;

      const nuevosColores: ColorItem[] = this.myResult.colores.map((c, idx) => ({
        proyecto_id: this.proyectoId,
        hex_code: c.hex_code,
        nombre: c.nombre,
        token_name: c.token_name,
        uso: c.uso,
        orden: idx
      }));

      this.persistGeneratedPalette(
        nuevosColores,
        this.myApplyMode,
        () => {
          this.myFeedbackMessage =
            this.myApplyMode === 'replace'
              ? '¡Paleta de tokens Material Design 3 (Material You) aplicada con éxito al Design System!'
              : '¡Tokens Material Design 3 fusionados y actualizados en el Design System!';
          setTimeout(() => this.cerrarModalMaterialYou(), 1200);
        },
        (err) => {
          console.error('Error aplicando paleta Material You:', err);
          this.myFeedbackMessage = 'Error al persistir los colores en el servidor.';
        },
        false
      );
    }

    /**
     * Combina los colores del manual de marca (Fase 1) y los de la paleta activa (Fase 3)
     * eliminando duplicados por código HEX.
     */
    get suggestedBrandColors(): Array<{ hex: string; title: string; isManual: boolean }> {
      const seen = new Set<string>();
      const result: Array<{ hex: string; title: string; isManual: boolean }> = [];

      for (const mc of this.getManualBrandColors()) {
        const hex = this.normalizeHex6(mc.hex);
        if (!hex || seen.has(hex)) continue;
        seen.add(hex);
        result.push({ hex, title: `Manual (${mc.rol}): ${hex}`, isManual: true });
      }

      for (const c of this.colores()) {
        const hex = this.normalizeHex6(c.hex_code);
        if (!hex || seen.has(hex)) continue;
        seen.add(hex);
        result.push({ hex, title: `${c.nombre} (${hex})`, isManual: false });
        if (result.length >= 6) break;
      }

      return result;
    }

    /**
     * Normaliza un código HEX (#RGB o #RRGGBB) a formato #RRGGBB en mayúsculas.
     */
    private normalizeHex6(raw?: string): string | null {
      if (!raw || typeof raw !== 'string') return null;
      const trimmed = raw.trim();
      const m6 = trimmed.match(/^#([0-9a-fA-F]{6})$/);
      if (m6) return `#${m6[1].toUpperCase()}`;
      const m3 = trimmed.match(/^#([0-9a-fA-F]{3})$/);
      if (m3) {
        const [r, g, b] = m3[1].split('');
        return `#${r}${r}${g}${g}${b}${b}`.toUpperCase();
      }
      return null;
    }

    /**
     * Infiere el rol de UI a partir de una etiqueta textual del manual de marca.
     */
    private inferRoleFromLabel(label: string): string | null {
      const norm = label.toLowerCase();
      if (/principal|primario|primary|base|marca/.test(norm)) return 'Principal';
      if (/secundario|secondary/.test(norm)) return 'Secundario';
      if (/acento|terciario|accent|tertiary/.test(norm)) return 'Acento';
      if (/texto\s*secundario|text\s*secondary/.test(norm)) return 'Texto secundario';
      if (/texto|text/.test(norm)) return 'Texto principal';
      if (/fondo|background|\bbg\b/.test(norm)) return 'Fondo';
      if (/superficie|surface|tarjeta|card/.test(norm)) return 'Superficie';
      if (/borde|border/.test(norm)) return 'Borde';
      if (/éxito|exito|success/.test(norm)) return 'Éxito';
      if (/advertencia|warning/.test(norm)) return 'Advertencia';
      if (/error|danger/.test(norm)) return 'Error';
      if (/información|informacion|info/.test(norm)) return 'Información';
      return null;
    }

    /**
     * Extrae todos los colores definidos en el manual de marca (Fase 1),
     * soportando tanto `paleta_manual` estructurada como texto libre en `colores`.
     */
    getManualBrandColors(): Array<{ rol: string; hex: string; enabled: boolean; nombre?: string }> {
      const paletaManual = this.identidadMarca?.paleta_manual;
      if (Array.isArray(paletaManual) && paletaManual.length > 0) {
        const parsed: Array<{ rol: string; hex: string; enabled: boolean; nombre?: string }> = [];
        for (const item of paletaManual) {
          const hex = this.normalizeHex6(item?.hex || item?.hex_code || item?.codigo);
          if (!hex) continue;
          parsed.push({
            rol: item?.rol || item?.uso || 'Personalizado',
            hex,
            enabled: true,
            nombre: item?.nombre
          });
        }
        if (parsed.length > 0) return parsed;
      }

      const rawColors = this.identidadMarca?.colores;
      const defaultPositionalRoles = ['Principal', 'Secundario', 'Acento', 'Fondo', 'Superficie'];
      const results: Array<{ rol: string; hex: string; enabled: boolean; nombre?: string }> = [];
      const seenHexes = new Set<string>();

      if (typeof rawColors === 'string' && rawColors.trim()) {
        const segments = rawColors.split(/[,;\n]+/);
        for (const seg of segments) {
          const hexMatches = seg.match(/#(?:[0-9a-fA-F]{6}|[0-9a-fA-F]{3})\b/g);
          if (!hexMatches) continue;
          const inferredRole = this.inferRoleFromLabel(seg);
          for (const rawHex of hexMatches) {
            const hex = this.normalizeHex6(rawHex);
            if (!hex || seenHexes.has(hex)) continue;
            seenHexes.add(hex);
            const fallbackRole = defaultPositionalRoles[results.length] || 'Personalizado';
            results.push({
              rol: inferredRole || fallbackRole,
              hex,
              enabled: true
            });
          }
        }
      } else if (Array.isArray(rawColors)) {
        for (const item of rawColors) {
          const rawHex = typeof item === 'string' ? item : item?.hex || item?.codigo;
          const hex = this.normalizeHex6(rawHex);
          if (!hex || seenHexes.has(hex)) continue;
          seenHexes.add(hex);
          const rol = typeof item === 'object' ? (item?.rol || item?.uso) : null;
          results.push({
            rol: rol || defaultPositionalRoles[results.length] || 'Personalizado',
            hex,
            enabled: true
          });
        }
      }

      return results;
    }

    /**
     * Prellena los colores anclados del manual de marca (incluyendo Principal para fidelidad exacta).
     */
    private prefillPinnedManualColors(): void {
      if (this.pinnedManualColors.length > 0) return;

      const manualColors = this.getManualBrandColors();
      if (manualColors.length > 0) {
        this.pinnedManualColors = manualColors.map((c) => ({ ...c, enabled: true }));
        this.usePinnedManualColors = true;
      }
    }

    /**
     * Detecta si un color estructural del manual contradice la polaridad del tema (light/dark).
     */
    isPolarityConflict(rol: string, hex: string, mode: string): boolean {
      const norm = this.normalizeHex6(hex);
      if (!norm) return false;
      const hsl = hexToHsl(norm);
      if (!hsl) return false;

      const isDark = mode === 'dark';
      if (rol === 'Fondo' || rol === 'Superficie') {
        return (isDark && hsl.l > 0.55) || (!isDark && hsl.l < 0.40);
      }
      if (rol === 'Borde') {
        return (isDark && hsl.l > 0.65) || (!isDark && hsl.l < 0.35);
      }
      if (rol === 'Texto principal' || rol === 'Texto secundario') {
        return (isDark && hsl.l < 0.45) || (!isDark && hsl.l > 0.60);
      }
      return false;
    }

    addPinnedManualColor(): void {
      this.usePinnedManualColors = true;
      this.pinnedManualColors.push({
        rol: 'Secundario',
        hex: '#7C3AED',
        enabled: true
      });
    }

    removePinnedManualColor(index: number): void {
      this.pinnedManualColors.splice(index, 1);
      if (this.pinnedManualColors.length === 0) {
        this.usePinnedManualColors = false;
      }
    }

    private buildPinnedColorsMap(): Record<string, string> | undefined {
      const map: Record<string, string> = {};
      for (const item of this.pinnedManualColors) {
        if (!item.enabled) continue;
        const hex = this.normalizeHex6(item.hex);
        if (!hex || !item.rol) continue;
        map[item.rol] = hex;
      }
      return Object.keys(map).length > 0 ? map : undefined;
    }

    /**
     * Importa directamente los colores del manual de marca de la Fase 1 al Design System,
     * fusionándolos por rol sin alterar sus códigos HEX originales.
     */
    importarColoresManual(): void {
      const manualColors = this.getManualBrandColors();
      if (manualColors.length === 0) return;

      const roleToToken: Record<string, string> = {
        'Principal': 'color.primary',
        'Secundario': 'color.secondary',
        'Acento': 'color.accent',
        'Fondo': 'color.background',
        'Superficie': 'color.surface',
        'Borde': 'color.border',
        'Texto principal': 'color.text.primary',
        'Texto secundario': 'color.text.secondary',
        'Éxito': 'color.success',
        'Advertencia': 'color.warning',
        'Error': 'color.error',
        'Información': 'color.info'
      };

      const nuevos: ColorItem[] = manualColors.map((c, idx) => ({
        proyecto_id: this.proyectoId,
        hex_code: c.hex,
        nombre: c.nombre || `${c.rol} (Manual)`,
        token_name: roleToToken[c.rol] || `color.brand.${idx + 1}`,
        uso: c.rol,
        orden: idx
      }));

      this.persistGeneratedPalette(
        nuevos,
        'append',
        () => {
          this.brandImportFeedback = `Se importaron ${nuevos.length} color(es) del manual de marca.`;
          setTimeout(() => { this.brandImportFeedback = ''; }, 3500);
        },
        (err) => {
          console.error('Error importando colores del manual:', err);
          this.brandImportFeedback = 'Error al importar los colores del manual.';
        },
        false
      );
    }

    /**
     * Aplica anclaje opcional de colores del manual de marca en cliente (usado por Material You).
     */
    private applyPinnedManualColors<
      T extends { hex_code: string; token_name?: string; uso?: string }
    >(colores: T[]): T[] {
      if (!this.usePinnedManualColors) return colores;

      const pinnedMap = this.buildPinnedColorsMap();
      if (!pinnedMap) return colores;

      const result = colores.map((c) => ({ ...c }));
      for (const [rol, hex] of Object.entries(pinnedMap)) {
        const rolLower = rol.toLowerCase();
        const idx = result.findIndex((c) => {
          const uso = (c.uso || '').toLowerCase();
          const token = (c.token_name || '').toLowerCase();
          return uso === rolLower || uso.includes(rolLower) || token.includes(rolLower);
        });
        if (idx >= 0) {
          result[idx] = { ...result[idx], hex_code: hex };
        } else {
          result.push({
            hex_code: hex,
            nombre: `${rol} (Manual)`,
            token_name: `color.manual.${rolLower.replace(/\s+/g, '-')}`,
            uso: rol,
            proyecto_id: this.proyectoId,
            orden: result.length
          } as unknown as T);
        }
      }
      return result;
    }

    /**
     * Persiste una paleta generada en modo reemplazo total o fusión inteligente por token.
     */
    private persistGeneratedPalette(
      nuevosColores: ColorItem[],
      applyMode: 'replace' | 'append',
      onSuccess: () => void,
      onError: (err: unknown) => void,
      applyClientPinning: boolean = true
    ): void {
      const coloresConAnclaje = applyClientPinning ? this.applyPinnedManualColors(nuevosColores) : nuevosColores;

      if (applyMode === 'replace') {
        this.disenoVisualService.reemplazarColoresBatch(this.proyectoId, coloresConAnclaje).subscribe({
          next: onSuccess,
          error: onError
        });
        return;
      }

      const actuales = [...(this.colores() || [])];
      coloresConAnclaje.forEach((nuevo) => {
        const existenteIdx = actuales.findIndex(
          (c) =>
            (nuevo.token_name && c.token_name && nuevo.token_name.toLowerCase() === c.token_name.toLowerCase()) ||
            (!nuevo.token_name && nuevo.uso === c.uso)
        );
        if (existenteIdx >= 0) {
          actuales[existenteIdx] = { ...actuales[existenteIdx], hex_code: nuevo.hex_code, nombre: nuevo.nombre };
        } else {
          actuales.push({ ...nuevo, orden: actuales.length });
        }
      });

      this.disenoVisualService.reemplazarColoresBatch(this.proyectoId, actuales).subscribe({
        next: onSuccess,
        error: onError
      });
    }

      getTonalPalettesKeys(): string[] {
        return this.myResult?.tonal_palettes ? Object.keys(this.myResult.tonal_palettes) : [];
      }

      getTokenHex(id: string, fallback: string = '#000000'): string {
        if (this.myResult?.tokens && this.myResult.tokens[id]) {
          return this.myResult.tokens[id];
        }
        const cleanId = id.replace(/_/g, '-');
        const found = this.myResult?.colores.find(
          c => c.token_name === `md.sys.color.${cleanId}` || c.token_name.endsWith(cleanId)
        );
        return found?.hex_code || fallback;
      }

      getMssboaTokenHex(tokenName: string, fallback: string = '#000000'): string {
        const found = this.mssboaResult?.colores?.find(
          c => c.token_name === tokenName || c.uso.toLowerCase() === tokenName.toLowerCase()
        );
        return found?.hex_code || fallback;
      }

      getContrastText(bgHex: string): string {
        return this.contrastRatio(bgHex, '#ffffff') >= 3.0 ? '#ffffff' : '#0f172a';
      }
    }

