import { Component, Input, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DisenoVisualService, ColorItem } from '../../../../../../services/diseno-visual.service';
import { contrastRatio, suggestAccessibleColor } from '../../../../../../utils/color-utils';

export interface WcagSemanticPair {
  id: string;
  categoria: 'Acción / Botón' | 'Superficie / Lectura' | 'Contenedor / Tarjeta' | 'Estado / Alerta' | 'Contorno / Borde';
  contexto: string;
  fg: ColorItem;
  bg: ColorItem;
  ratio: string;
  ratioNum: number;
  wcagLevel: 'AAA' | 'AA' | 'AA 18pt+' | 'Fail';
  badgeClass: string;
  isCompliant: boolean;
  sugerenciaHex: string | null;
}

@Component({
  selector: 'app-wcag-standard',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './wcag-standard.component.html',
  styleUrls: ['./wcag-standard.component.scss']
})
export class WcagStandardComponent {
  @Input({ required: true }) proyectoId!: number;

  private disenoVisualService = inject(DisenoVisualService);
  colores = this.disenoVisualService.colores;

  contrastRatio = contrastRatio;

  filtroEstado = signal<'todos' | 'aprobados' | 'fallos'>('todos');
  copiadoExitoso = signal<boolean>(false);

  // Estado del Modal de Corrección
  showContrastFixModal = false;
  colorToFix: ColorItem | null = null;
  suggestedHex = '';

  // Evaluación de Pares Semánticos y Tokens Intencionados de Sistema
  paresSemanticos = computed(() => {
    const cols: ColorItem[] = this.colores() || [];
    if (cols.length === 0) return [];

    const pares: WcagSemanticPair[] = [];
    const addedKeys = new Set<string>();

    const addPair = (
      id: string,
      categoria: WcagSemanticPair['categoria'],
      contexto: string,
      fg: ColorItem,
      bg: ColorItem
    ) => {
      const key = `${fg.hex_code.toLowerCase()}__${bg.hex_code.toLowerCase()}__${contexto}`;
      if (addedKeys.has(key)) return;
      addedKeys.add(key);

      const ratio = contrastRatio(fg.hex_code, bg.hex_code);
      const isAAA = ratio >= 7.0;
      const isAA = ratio >= 4.5;
      const isAALarge = ratio >= 3.0;

      let wcagLevel: WcagSemanticPair['wcagLevel'] = 'Fail';
      let badgeClass = 'bg-danger text-white border border-danger';

      if (isAAA) {
        wcagLevel = 'AAA';
        badgeClass = 'bg-success text-white border border-success';
      } else if (isAA) {
        wcagLevel = 'AA';
        badgeClass = 'bg-success bg-opacity-75 text-white border border-success';
      } else if (isAALarge) {
        wcagLevel = 'AA 18pt+';
        badgeClass = 'bg-warning text-dark border border-warning';
      }

      const sugerenciaHex = !isAA ? suggestAccessibleColor(fg.hex_code, bg.hex_code, 4.5) : null;

      pares.push({
        id,
        categoria,
        contexto,
        fg,
        bg,
        ratio: ratio.toFixed(2),
        ratioNum: ratio,
        wcagLevel,
        badgeClass,
        isCompliant: isAA,
        sugerenciaHex
      });
    };

    // 1. Detección Inteligente de Tokens (Material Design 3 y MSSBOA / Estándar)
    const findByToken = (pattern: string) =>
      cols.find((c) => (c.token_name || '').toLowerCase().includes(pattern.toLowerCase()));

    // Primarios
    const onPrimary = findByToken('on-primary') || cols.find((c) => c.nombre.toLowerCase().includes('sobre primario'));
      const primary = cols.find((c) => c.uso === 'Principal') || findByToken('primary');
      if (primary) {
        if (onPrimary && onPrimary !== primary) {
          addPair('btn-primary', 'Acción / Botón', 'Botón y Elementos Primarios', onPrimary, primary);
        } else {
          const bestTextHex = contrastRatio('#FFFFFF', primary.hex_code) >= 4.5 ? '#FFFFFF' : '#0F172A';
          const buttonText: ColorItem = {
            hex_code: bestTextHex,
            nombre: bestTextHex === '#FFFFFF' ? 'Texto Blanco' : 'Texto Oscuro',
            uso: 'Texto principal',
            token_name: 'color.text.btn-primary',
            proyecto_id: this.proyectoId
          };
          addPair('btn-primary', 'Acción / Botón', 'Texto sobre Botón Primario', buttonText, primary);
        }
      }

      const onPrimaryContainer = findByToken('on-primary-container');
      const primaryContainer = findByToken('primary-container');
      if (onPrimaryContainer && primaryContainer) {
        addPair('card-primary-container', 'Contenedor / Tarjeta', 'Contenedor de Énfasis Primario', onPrimaryContainer, primaryContainer);
      }

      // Secundarios
      const onSecondary = findByToken('on-secondary');
        const secondary = cols.find((c) => c.uso === 'Secundario') || findByToken('secondary');
        if (secondary) {
          if (onSecondary && onSecondary !== secondary) {
            addPair('btn-secondary', 'Acción / Botón', 'Botón y Elementos Secundarios', onSecondary, secondary);
          } else {
            const bestSecTextHex = contrastRatio('#FFFFFF', secondary.hex_code) >= 4.5 ? '#FFFFFF' : '#0F172A';
            const secButtonText: ColorItem = {
              hex_code: bestSecTextHex,
              nombre: bestSecTextHex === '#FFFFFF' ? 'Texto Blanco' : 'Texto Oscuro',
              uso: 'Texto principal',
              token_name: 'color.text.btn-secondary',
              proyecto_id: this.proyectoId
            };
            addPair('btn-secondary', 'Acción / Botón', 'Texto sobre Botón Secundario', secButtonText, secondary);
          }
        }

        const onSecondaryContainer = findByToken('on-secondary-container');
        const secondaryContainer = findByToken('secondary-container');
        if (onSecondaryContainer && secondaryContainer) {
          addPair('card-secondary-container', 'Contenedor / Tarjeta', 'Contenedor de Énfasis Secundario', onSecondaryContainer, secondaryContainer);
        }

        // Terciarios / Acentos
        const onTertiary = findByToken('on-tertiary');
        const tertiary = findByToken('tertiary') || cols.find((c) => c.uso === 'Acento');
        if (onTertiary && tertiary) {
          addPair('alert-tertiary', 'Estado / Alerta', 'Alerta / Acento Terciario', onTertiary, tertiary);
        }

        // Superficie y Fondos Generales
        const onSurface = findByToken('on-surface') || cols.find((c) => c.token_name?.includes('text.primary')) || cols.find((c) => c.uso === 'Texto principal');
        const surface = cols.find((c) => c.uso === 'Superficie') || findByToken('surface');
        const surfaceContainer = findByToken('surface-container');
        const background = cols.find((c) => c.uso === 'Fondo') || findByToken('background');

        if (onSurface && surface) {
          addPair('surface-text', 'Superficie / Lectura', 'Texto Principal sobre Superficie', onSurface, surface);
        }
        if (onSurface && surfaceContainer) {
          addPair('surface-container-text', 'Superficie / Lectura', 'Texto sobre Contenedor Elevado', onSurface, surfaceContainer);
        }
        if (onSurface && background) {
          addPair('bg-text', 'Superficie / Lectura', 'Texto Principal sobre Fondo General', onSurface, background);
        }

        const onSurfaceVariant = findByToken('on-surface-variant') || cols.find((c) => c.token_name?.includes('text.secondary')) || cols.find((c) => c.uso === 'Texto secundario');
        if (onSurfaceVariant && surface) {
          addPair('surface-secondary-text', 'Superficie / Lectura', 'Texto Secundario sobre Superficie', onSurfaceVariant, surface);
        }

        // Estados / Error
        const onError = findByToken('on-error');
        const errorColor = findByToken('error') || cols.find((c) => c.uso === 'Error');
        if (onError && errorColor) {
          addPair('error-alert', 'Estado / Alerta', 'Mensaje de Error / Alerta Crítica', onError, errorColor);
        } else if (errorColor && surface) {
          addPair('error-text', 'Estado / Alerta', 'Texto de Error sobre Superficie', errorColor, surface);
        }

        // Estados / Éxito (Success)
        const onSuccess = findByToken('on-success');
        const successColor = findByToken('success') || cols.find((c) => c.uso === 'Éxito');
        if (onSuccess && successColor) {
          addPair('success-alert', 'Estado / Alerta', 'Mensaje de Éxito / Confirmación', onSuccess, successColor);
        } else if (successColor && surface) {
          addPair('success-text', 'Estado / Alerta', 'Texto de Éxito sobre Superficie', successColor, surface);
        }

        // Estados / Advertencia (Warning)
        const onWarning = findByToken('on-warning');
        const warningColor = findByToken('warning') || cols.find((c) => c.uso === 'Advertencia');
        if (onWarning && warningColor) {
          addPair('warning-alert', 'Estado / Alerta', 'Mensaje de Advertencia / Alerta Media', onWarning, warningColor);
        } else if (warningColor && surface) {
          addPair('warning-text', 'Estado / Alerta', 'Texto de Advertencia sobre Superficie', warningColor, surface);
        }

        // Estados / Información (Info)
        const onInfo = findByToken('on-info');
        const infoColor = findByToken('info') || cols.find((c) => c.uso === 'Información');
        if (onInfo && infoColor) {
          addPair('info-alert', 'Estado / Alerta', 'Mensaje de Información / Notificación', onInfo, infoColor);
        } else if (infoColor && surface) {
          addPair('info-text', 'Estado / Alerta', 'Texto de Información sobre Superficie', infoColor, surface);
        }

        // Bordes sobre superficie
        const outline = findByToken('outline') || cols.find((c) => c.uso === 'Borde');
        if (outline && surface) {
          addPair('outline-surface', 'Contorno / Borde', 'Borde / Divisor sobre Superficie', outline, surface);
        }

        // 2. Fallbacks de pairings para paletas estándar o manuales si aún no hay tokens
        if (pares.length < 3) {
          const textos = cols.filter((c) => c.uso.includes('Texto'));
          const fondos = cols.filter((c) => c.uso === 'Fondo' || c.uso === 'Superficie');
          const principales = cols.filter((c) => c.uso === 'Principal');

          textos.forEach((txt) => {
            fondos.forEach((fnd) => {
              addPair(`txt-${txt.hex_code}-${fnd.hex_code}`, 'Superficie / Lectura', `${txt.nombre} sobre ${fnd.nombre}`, txt, fnd);
            });
          });

          principales.forEach((p) => {
            const white: ColorItem = {
              hex_code: '#FFFFFF',
              nombre: 'Texto Blanco',
              uso: 'Texto principal',
              token_name: 'color.white',
              proyecto_id: this.proyectoId
            };
            addPair(`btn-${p.hex_code}`, 'Acción / Botón', `Texto Blanco sobre ${p.nombre}`, white, p);
          });
        }

        // Filtrado según estado (todos, aprobados, fallos)
        const filtro = this.filtroEstado();
        if (filtro === 'aprobados') {
          return pares.filter((p) => p.isCompliant);
        } else if (filtro === 'fallos') {
          return pares.filter((p) => !p.isCompliant);
        }
        return pares;
      });

  // Métricas de Certificación de Pares Semánticos
  metricasPares = computed(() => {
    const pares = this.paresSemanticos();
    if (pares.length === 0) {
      return { total: 0, aaa: 0, aa: 0, aaLarge: 0, fail: 0, porcentajeAprobado: 0 };
    }

    let aaa = 0;
    let aa = 0;
    let aaLarge = 0;
    let fail = 0;

    for (const p of pares) {
      if (p.wcagLevel === 'AAA') aaa++;
      else if (p.wcagLevel === 'AA') aa++;
      else if (p.wcagLevel === 'AA 18pt+') aaLarge++;
      else fail++;
    }

    const aprobados = aaa + aa;
    const porcentajeAprobado = Math.round((aprobados / pares.length) * 100);

    return {
      total: pares.length,
      aaa,
      aa,
      aaLarge,
      fail,
      porcentajeAprobado
    };
  });

  setFiltro(nuevoFiltro: 'todos' | 'aprobados' | 'fallos'): void {
    this.filtroEstado.set(nuevoFiltro);
  }

  copiarReporteAccesibilidad(): void {
    const m = this.metricasPares();

    let reporte = `📋 INFORME DE ACCESIBILIDAD CROMÁTICA (WCAG 2.1)\n`;
    reporte += `Proyecto ID: ${this.proyectoId}\n`;
    reporte += `Modo: Pares Semánticos de Sistema de Diseño\n`;
    reporte += `Tasa de Aprobación: ${m.porcentajeAprobado}%\n`;
    reporte += `Componentes y Pares Evaluados: ${m.total}\n`;
    reporte += `  - Nivel AAA (> 7.0:1): ${m.aaa}\n`;
    reporte += `  - Nivel AA (> 4.5:1): ${m.aa}\n`;
    reporte += `  - Nivel AA Texto Grande (> 3.0:1): ${m.aaLarge}\n`;
    reporte += `  - Requieren Atención (< 4.5:1): ${m.fail}\n\n`;

    reporte += `DETALLE DE PARES INTENCIONADOS:\n`;
    for (const p of this.paresSemanticos()) {
      reporte += `• [${p.wcagLevel}] ${p.contexto}: ${p.fg.nombre} (${p.fg.hex_code}) sobre ${p.bg.nombre} (${p.bg.hex_code}) -> Ratio: ${p.ratio}:1\n`;
    }

    if (navigator.clipboard) {
      navigator.clipboard.writeText(reporte).then(() => {
        this.copiadoExitoso.set(true);
        setTimeout(() => this.copiadoExitoso.set(false), 2500);
      });
    }
  }

  // Modal de Corrección de Contraste
  abrirModalContraste(fg: ColorItem, sugerenciaHex: string): void {
    this.colorToFix = fg;
    this.suggestedHex = sugerenciaHex;
    this.showContrastFixModal = true;
  }

  cerrarModalContraste(): void {
    this.showContrastFixModal = false;
    this.colorToFix = null;
    this.suggestedHex = '';
  }

  sobreescribirColorContraste(): void {
    if (this.colorToFix && this.suggestedHex) {
      const colorActualizado = { ...this.colorToFix, hex_code: this.suggestedHex };
      this.disenoVisualService.actualizarColor(colorActualizado).subscribe(() => {
        this.cerrarModalContraste();
      });
    }
  }

  guardarComoVarianteContraste(): void {
    if (this.colorToFix && this.suggestedHex) {
      const nuevoColor: ColorItem = {
        proyecto_id: this.proyectoId,
        nombre: `${this.colorToFix.nombre} (Accesible)`,
        token_name: `${this.colorToFix.token_name || 'color'}.acc`,
        hex_code: this.suggestedHex,
        uso: this.colorToFix.uso,
        orden: (this.colores() || []).length
      };
      this.disenoVisualService.agregarColor(nuevoColor).subscribe(() => {
        this.cerrarModalContraste();
      });
    }
  }
}
