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
  mssboaWcagTarget: string = 'AA';
  mssboaPopulationSize: number = 30;
  mssboaIterations: number = 50;
  mssboaResult: MSSBOAOptimizeResponse | null = null;
  mssboaApplyMode: 'replace' | 'append' = 'replace';
  mssboaFeedbackMessage: string = '';

  // Colores fijos opcionales del Manual de Marca (Anclaje / Pinning)
  usePinnedManualColors = false;
  pinnedSecondaryHex = '';
  pinnedSurfaceHex = '';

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
  myActiveTab: 'tokens' | 'tonal' = 'tokens';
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
    const brandColors = this.identidadMarca?.colores;
    if (typeof brandColors === 'string') {
      const match = brandColors.match(/#(?:[0-9a-fA-F]{3}){1,2}\b/);
      if (match) return match[0];
    } else if (Array.isArray(brandColors) && brandColors.length > 0) {
      const brandCol = brandColors[0];
      const hex = typeof brandCol === 'string' ? brandCol : brandCol?.hex || brandCol?.codigo;
      if (hex) return hex;
    }

    const primaryCol = this.colores().find((c: ColorItem) => c.uso === 'Principal');
    return primaryCol?.hex_code || (this.colores().length > 0 ? this.colores()[0].hex_code : '#2563EB');
  }

  abrirModalMSSBOA() {
    this.showGeneradoresDropdown = false;
    this.showMssboaModal = true;
    this.mssboaFeedbackMessage = '';
    this.mssboaBaseHex = this.resolveBaseHex();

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
      wcag_target: this.mssboaWcagTarget,
      population_size: this.mssboaPopulationSize,
      max_iterations: this.mssboaIterations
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
      }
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
        image_base64: this.myImageBase64 || undefined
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
        }
      );
    }

    /**
     * Aplica anclaje opcional de colores del manual de marca (secundario y superficie)
     * sobre la paleta generada antes de persistirla.
     */
    private applyPinnedManualColors(colores: ColorItem[]): ColorItem[] {
      if (!this.usePinnedManualColors) return colores;

      const isValidHex = (hex: string) => /^#[0-9A-Fa-f]{6}$/.test(hex.trim());
      const pinnedRules: Array<{
        hex: string;
        tokenNames: string[];
        usoKeywords: string[];
        fallback: Omit<ColorItem, 'proyecto_id' | 'orden'>;
      }> = [
        {
          hex: this.pinnedSecondaryHex.trim(),
          tokenNames: ['secondary', 'color-secondary', '--md-sys-color-secondary'],
          usoKeywords: ['secundario', 'secondary'],
          fallback: {
            hex_code: this.pinnedSecondaryHex.trim(),
            nombre: 'Secundario (Manual)',
            token_name: 'secondary',
            uso: 'Color secundario del manual de marca'
          }
        },
        {
          hex: this.pinnedSurfaceHex.trim(),
          tokenNames: ['surface', 'background', 'color-surface', 'color-background', '--md-sys-color-surface', '--md-sys-color-background'],
          usoKeywords: ['superficie', 'fondo', 'surface', 'background'],
          fallback: {
            hex_code: this.pinnedSurfaceHex.trim(),
            nombre: 'Superficie (Manual)',
            token_name: 'surface',
            uso: 'Color de superficie/fondo del manual de marca'
          }
        }
      ];

      const result = colores.map((c) => ({ ...c }));
      for (const rule of pinnedRules) {
        if (!isValidHex(rule.hex)) continue;
        const idx = result.findIndex((c) => {
          const token = (c.token_name || '').toLowerCase();
          const uso = (c.uso || '').toLowerCase();
          return rule.tokenNames.includes(token) || rule.usoKeywords.some((kw) => uso.includes(kw));
        });
        if (idx >= 0) {
          result[idx] = { ...result[idx], hex_code: rule.hex };
        } else {
          result.push({ ...rule.fallback, proyecto_id: this.proyectoId, orden: result.length });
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
      onError: (err: unknown) => void
    ): void {
      const coloresConAnclaje = this.applyPinnedManualColors(nuevosColores);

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
    }

