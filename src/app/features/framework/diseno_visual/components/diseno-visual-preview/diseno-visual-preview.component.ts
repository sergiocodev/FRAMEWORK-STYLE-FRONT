import { Component, inject, computed, effect, signal, OnInit, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { DisenoVisualService } from '../../services/diseno-visual.service';
import { ICON_LIBRARIES } from '../../utils/icon-libraries';
import { hexToRgb, hexToHsl, hslToHex, contrastRatio } from '../../utils/color-utils';
import { ensureGoogleFontsLoaded, loadGoogleFont, calculateOpticalTracking, extractNumericWeight } from '../../utils/typography-algorithms';

@Component({
  selector: 'app-diseno-visual-preview',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './diseno-visual-preview.component.html',
  styleUrls: ['./diseno-visual-preview.component.scss']
})
export class DisenoVisualPreviewComponent implements OnInit {
  private disenoVisualService = inject(DisenoVisualService);
  sanitizer = inject(DomSanitizer);

  @Input() set initialView(val: 'tokens' | 'ui') {
    if (val) {
      this.currentView = val;
    }
  }
  @Input() project: any;
  today = new Date();

  colores = this.disenoVisualService.colores;
  tipografias = this.disenoVisualService.tipografias;
  config = this.disenoVisualService.config;
  iconosPersonales = this.disenoVisualService.iconos;

  constructor() {
    // Garantiza que las fuentes Google Fonts estén cargadas en el documento de forma inmediata
    effect(() => {
      const cfg = this.config();
      if (cfg) {
        ensureGoogleFontsLoaded([cfg.fuente_principal, cfg.fuente_secundaria]);
      }
    });
  }

  // View state
  currentView: 'tokens' | 'ui' = 'tokens';
  copiedHex: string | null = null;
  colorCategoryFilter = signal<'all' | 'brand' | 'surface' | 'text' | 'semantic'>('all');

  setColorCategoryFilter(filter: 'all' | 'brand' | 'surface' | 'text' | 'semantic') {
    this.colorCategoryFilter.set(filter);
  }

  private getColorCategory(c: any): 'brand' | 'surface' | 'text' | 'semantic' {
    const uso = (c.uso || '').toLowerCase();
    const token = (c.token_name || '').toLowerCase();

    if (uso.includes('texto') || token.includes('on-') || token.includes('text')) {
      return 'text';
    }
    if (
      uso === 'éxito' ||
      uso === 'exito' ||
      uso === 'advertencia' ||
      uso === 'error' ||
      uso === 'información' ||
      uso === 'informacion' ||
      token.includes('success') ||
      token.includes('warning') ||
      token.includes('error') ||
      token.includes('info')
    ) {
      return 'semantic';
    }
    if (
      uso === 'superficie' ||
      uso === 'fondo' ||
      uso === 'borde' ||
      token.includes('surface') ||
      token.includes('background') ||
      token.includes('outline') ||
      token.includes('border')
    ) {
      return 'surface';
    }
    return 'brand';
  }

  colorCategoryCounts = computed(() => {
    const cols = this.colores() || [];
    const counts = { all: cols.length, brand: 0, surface: 0, text: 0, semantic: 0 };
    for (const c of cols) {
      counts[this.getColorCategory(c)]++;
    }
    return counts;
  });

  // Identificador dinámico del motor cromático activo en el Design System
  motorColorActivo = computed(() => {
    const cols = this.colores() || [];
    if (cols.length === 0) return 'Sin Paleta';
    const hasM3 = cols.some((c: any) => (c.token_name || '').startsWith('md.sys.color'));
    const hasMssboa = cols.some((c: any) => (c.token_name || '').startsWith('color.'));
    if (hasM3 && hasMssboa) return 'Híbrido (M3 + MSSBOA)';
    if (hasM3) return 'Material Design 3 (HCT)';
    if (hasMssboa) return 'MSSBOA Bioinspirado';
    return 'Tokens Personalizados';
  });

  // Filtro de tokens por capa de diseño para visualización fluida
  coloresFiltrados = computed(() => {
    const cols = this.colores() || [];
    const f = this.colorCategoryFilter();
    if (f === 'all') return cols;
    return cols.filter((c: any) => this.getColorCategory(c) === f);
  });

  // SaaS Dashboard Interactive States (Elements 01 - 11)
  saasViewportMode: 'desktop' | 'tablet' | 'mobile' = 'desktop';
  saasShowGridOverlay: boolean = false;
  saasSearchQuery: string = '';
  saasTimeRange: string = '30d';
  saasLiveSync: boolean = true;
  saasActiveNav: 'dashboard' | 'settings' | 'pricing' = 'dashboard';
  saasSelectedFilter: string = 'all';
  saasSelectedBtn: boolean = true;
  saasSelectedInput: boolean = true;
  saasSelectedSwitch: boolean = false;
  saasSelectedBadge: boolean = true;

  // Settings Screen State (FinTech B2B)
  saasSettingsName: string = 'NovaPay Financial Operations Inc.';
  saasSettingsSlug: string = 'novapay-enterprise';
  saasSettingsEmail: string = 'treasury@novapay.io';
  saasSettingsRole: string = 'Jefe de Tesorería & Pagos';
  saasSettingsPhone: string = '+1 (555) 839-2041';
  saasSettingsTaxId: string = 'US-EIN 94-829104';
  saasSettingsBankName: string = 'Silicon Valley Commercial Bank';
  saasSettingsAccountNum: string = 'US89 SVBK 0210 0002 1849 2011';
  saasSettingsCurrency: string = 'USD';
  saasSettingsApiKey: string = 'pk_live_51Msz92KLe901VbXa093';
  saasSettingsWebhookUrl: string = 'https://api.empresa.com/v1/payments/webhook';
  saasSettingsTimezone: string = 'America/New_York (UTC-5)';
  saasSettingsLanguage: string = 'es';
  saasSettingsBio: string = 'Infraestructura empresarial para procesamiento de cobros B2B, transferencias internacionales y liquidación instantánea.';
  saas2FAEnabled: boolean = true;
  saasEmailAlerts: boolean = true;
  saasStrictSSO: boolean = true;
  saasNotifySlack: boolean = true;
  saasNotifyEmail: boolean = true;
  saasNotifySMS: boolean = false;
  saasSettingsSaved: boolean = false;

  // Pricing Screen State
  saasBillingCycle: 'monthly' | 'yearly' = 'yearly';

  setSaasViewport(mode: 'desktop' | 'tablet' | 'mobile') {
    this.saasViewportMode = mode;
  }

  toggleGridOverlay() {
    this.saasShowGridOverlay = !this.saasShowGridOverlay;
  }

  setSaasNav(nav: 'dashboard' | 'settings' | 'pricing') {
    this.saasActiveNav = nav;
  }

  setSaasBilling(cycle: 'monthly' | 'yearly') {
    this.saasBillingCycle = cycle;
  }

  saveSaasSettings() {
    this.saasSettingsSaved = true;
    setTimeout(() => {
      this.saasSettingsSaved = false;
    }, 2500);
  }

  get saasSelectedCount(): number {
    return (this.saasSelectedBtn ? 1 : 0) +
      (this.saasSelectedInput ? 1 : 0) +
      (this.saasSelectedSwitch ? 1 : 0) +
      (this.saasSelectedBadge ? 1 : 0);
  }

  toggleAllSaasRows(event: Event) {
    const checked = (event.target as HTMLInputElement).checked;
    this.saasSelectedBtn = checked;
    this.saasSelectedInput = checked;
    this.saasSelectedSwitch = checked;
    this.saasSelectedBadge = checked;
  }

  isAllSaasRowsSelected(): boolean {
    return this.saasSelectedBtn && this.saasSelectedInput && this.saasSelectedSwitch && this.saasSelectedBadge;
  }

  // Interactive Typography Playpen
  customPreviewText: string = 'Tu identidad visual construida con precisión, ritmo y armonía.';
  defaultPreviewText: string = 'Tu identidad visual construida con precisión, ritmo y armonía.';

  // Token Inspector
  selectedColorForInspector: any = null;
  inspectorCopiedKey: string | null = null;

  // Export Modal
  showExportModal: boolean = false;
  exportTab: 'css' | 'tailwind' | 'json' | 'scss' = 'css';
  exportCopied: boolean = false;

  ngOnInit() { }

  // --- View Mode Controls ---
  setView(view: 'tokens' | 'ui') {
    this.currentView = view;
  }

  // --- Spotlight Effect ---
  onCardMouseMove(event: MouseEvent) {
    const card = event.currentTarget as HTMLElement;
    if (card) {
      const rect = card.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      card.style.setProperty('--mouse-x', `${x}px`);
      card.style.setProperty('--mouse-y', `${y}px`);
    }
  }

  // --- Copy Hex Utility ---
  copyHex(hex: string) {
    if (navigator?.clipboard) {
      navigator.clipboard.writeText(hex);
      this.copiedHex = hex;
      setTimeout(() => {
        if (this.copiedHex === hex) {
          this.copiedHex = null;
        }
      }, 1500);
    }
  }

  // --- Chromatic Ramp Generator (50 to 900) ---
  getRamp(hex: string): { step: number; hex: string }[] {
    const hsl = hexToHsl(hex);
    if (!hsl) return [];

    const steps = [
      { step: 50, l: 0.95 },
      { step: 100, l: 0.89 },
      { step: 200, l: 0.79 },
      { step: 300, l: 0.67 },
      { step: 400, l: 0.55 },
      { step: 500, l: hsl.l },
      { step: 600, l: Math.max(0.06, hsl.l * 0.78) },
      { step: 700, l: Math.max(0.05, hsl.l * 0.60) },
      { step: 800, l: Math.max(0.04, hsl.l * 0.42) },
      { step: 900, l: Math.max(0.03, hsl.l * 0.25) }
    ];

    return steps.map(s => ({
      step: s.step,
      hex: hslToHex(hsl.h, hsl.s, s.l).toUpperCase()
    }));
  }

  // --- Token Inspector Methods ---
  openColorInspector(color: any, event?: MouseEvent) {
    if (event) {
      event.stopPropagation();
    }
    this.selectedColorForInspector = color;
  }

  closeColorInspector() {
    this.selectedColorForInspector = null;
    this.inspectorCopiedKey = null;
  }

  copyInspectorFormat(key: string, value: string) {
    if (navigator?.clipboard) {
      navigator.clipboard.writeText(value);
      this.inspectorCopiedKey = key;
      setTimeout(() => {
        if (this.inspectorCopiedKey === key) {
          this.inspectorCopiedKey = null;
        }
      }, 1500);
    }
  }

  getInspectorTokenName(color: any): string {
    if (color?.token_name && typeof color.token_name === 'string' && color.token_name.trim()) {
      return color.token_name;
    }
    const slug = (color?.uso || color?.nombre || 'color').toLowerCase().replace(/\s+/g, '-');
    return `color.${slug}`;
  }

  getInspectorCssVar(color: any): string {
    let slug = '';
    if (color?.token_name && typeof color.token_name === 'string' && color.token_name.trim()) {
      slug = color.token_name
        .trim()
        .replace(/^md\.sys\.color\./i, 'md-')
        .replace(/^color\./i, '')
        .replace(/[\._\s]+/g, '-');
    } else {
      slug = (color?.uso || color?.nombre || 'color').toLowerCase().replace(/\s+/g, '-');
    }
    return `--color-${slug}: ${color?.hex_code};`;
  }

  getInspectorRgb(color: any): string {
    const rgb = hexToRgb(color.hex_code);
    return rgb ? `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})` : color.hex_code;
  }

  getInspectorHsl(color: any): string {
    const hsl = hexToHsl(color.hex_code);
    return hsl ? `hsl(${Math.round(hsl.h * 360)}, ${Math.round(hsl.s * 100)}%, ${Math.round(hsl.l * 100)}%)` : color.hex_code;
  }

  getInspectorTailwind(color: any): string {
    let slug = '';
    if (color?.token_name && typeof color.token_name === 'string' && color.token_name.trim()) {
      slug = color.token_name
        .trim()
        .replace(/^md\.sys\.color\./i, 'md_')
        .replace(/^color\./i, '')
        .replace(/[\.\-\s]+/g, '_');
    } else {
      slug = (color?.uso || color?.nombre || 'color').toLowerCase().replace(/\s+/g, '_');
    }
    return `'${slug}': '${color?.hex_code}',`;
  }

  getInspectorDtcg(color: any): string {
    const tokenName = this.getInspectorTokenName(color);
    return JSON.stringify({
      [tokenName]: {
        $value: color?.hex_code,
        $type: 'color',
        $description: `Token de diseño para ${color?.nombre || color?.uso || tokenName}`
      }
    }, null, 2);
  }

  // --- Interactive Typography Controls ---
  resetPreviewText() {
    this.customPreviewText = this.defaultPreviewText;
  }

  // --- Export Modal Methods ---
  openExportModal() {
    this.showExportModal = true;
    this.exportCopied = false;
  }

  closeExportModal() {
    this.showExportModal = false;
  }

  setExportTab(tab: 'css' | 'tailwind' | 'json' | 'scss') {
    this.exportTab = tab;
    this.exportCopied = false;
  }

  getExportCode(): string {
    switch (this.exportTab) {
      case 'css': return this.generateCssTokens();
      case 'tailwind': return this.generateTailwindTokens();
      case 'json': return this.generateJsonTokens();
      case 'scss': return this.generateScssTokens();
      default: return '';
    }
  }

  copyExportCode() {
    const code = this.getExportCode();
    if (navigator?.clipboard) {
      navigator.clipboard.writeText(code);
      this.exportCopied = true;
      setTimeout(() => {
        this.exportCopied = false;
      }, 2000);
    }
  }

  private getColorTokenSlug(c: any, usedSlugs: Set<string>): string {
    let base = '';
    if (c.token_name && typeof c.token_name === 'string' && c.token_name.trim()) {
      base = c.token_name
        .trim()
        .replace(/^md\.sys\.color\./i, 'md-')
        .replace(/^color\./i, '')
        .replace(/[\._\s]+/g, '-');
    } else if (c.uso && typeof c.uso === 'string' && c.uso.trim()) {
      base = c.uso.trim().toLowerCase().replace(/\s+/g, '-');
    } else if (c.nombre && typeof c.nombre === 'string' && c.nombre.trim()) {
      base = c.nombre.trim().toLowerCase().replace(/\s+/g, '-');
    } else {
      base = 'color';
    }

    base = base.toLowerCase().replace(/[^a-z0-9\-]/g, '');
    if (!base) base = 'color';

    let slug = base;
    let counter = 2;
    while (usedSlugs.has(slug)) {
      slug = `${base}-${counter}`;
      counter++;
    }
    usedSlugs.add(slug);
    return slug;
  }

  generateCssTokens(): string {
    const colors = this.colores() || [];
    const cfg = this.config();
    const primary = this.getColor('Principal', '#2563eb');
    const rgb = hexToRgb(primary) || { r: 37, g: 99, b: 235 };

    let lines = [
      '/* ==========================================================================',
      '   DESIGN TOKENS - CSS VARIABLES',
      '   Auto-generado desde BrandBook Showcase',
      '   ========================================================================== */',
      ':root {',
      '  /* Colores */'
    ];

    const usedSlugs = new Set<string>();
    colors.forEach((c: any) => {
      const slug = this.getColorTokenSlug(c, usedSlugs);
      lines.push(`  --color-${slug}: ${c.hex_code};`);
    });

    lines.push(`  --color-primary-rgb: ${rgb.r}, ${rgb.g}, ${rgb.b};`);
    lines.push('');
    lines.push('  /* Tipografía */');
    lines.push(`  --font-family-primary: '${cfg?.fuente_principal || 'Inter'}', sans-serif;`);
    lines.push(`  --font-family-secondary: '${cfg?.fuente_secundaria || 'Inter'}', sans-serif;`);
    if (cfg?.escala_base) lines.push(`  --typography-scale-base: ${cfg.escala_base}px;`);
    if (cfg?.escala_ratio) lines.push(`  --typography-scale-ratio: ${cfg.escala_ratio};`);
    if (cfg?.baseline_grid_step !== undefined && cfg?.baseline_grid_step !== null) {
      lines.push(`  --typography-baseline-grid: ${cfg.baseline_grid_step}px;`);
    }

    const typos = this.tipografias() || [];
    typos.forEach((t: any) => {
      const key = (t.estilo || 'style').toLowerCase().replace(/\s+/g, '-');
      const tracking = this.getTracking(t);
      const weight = this.getFontWeightValue(t.peso);
      const lh = t.line_height_px ? `${t.line_height_px}px` : `${t.interlineado}`;
      lines.push(`  --text-${key}-size: ${t.tamano_px}px;`);
      lines.push(`  --text-${key}-line-height: ${lh};`);
      lines.push(`  --text-${key}-weight: ${weight};`);
      lines.push(`  --text-${key}-tracking: ${tracking};`);
    });

    lines.push('');
    lines.push('  /* Morfología y Espacio */');
    lines.push(`  --radius-base: ${cfg?.radio_borde_base ?? 8}px;`);
    lines.push(`  --spacing-base: ${cfg?.escala_espaciado_base ?? 8}px;`);
    lines.push(`  --icon-stroke-width: ${cfg?.grosor_iconos ?? 1.5}px;`);
    lines.push(`  --grid-columns: ${cfg?.grid_columnas ?? 12};`);
    lines.push(`  --grid-gutter: ${cfg?.grid_gutter ?? 16}px;`);
    lines.push('}');

    return lines.join('\n');
  }

  generateTailwindTokens(): string {
    const colors = this.colores() || [];
    const cfg = this.config();

    const usedSlugs = new Set<string>();
    const colorEntries: string[] = [];
    colors.forEach((c: any) => {
      const slug = this.getColorTokenSlug(c, usedSlugs).replace(/-/g, '_');
      colorEntries.push(`        '${slug}': '${c.hex_code}'`);
    });

    const typos = this.tipografias() || [];
    const fontSizeEntries: string[] = [];
    typos.forEach((t: any) => {
      const key = (t.estilo || 'style').toLowerCase().replace(/\s+/g, '-');
      const tracking = this.getTracking(t);
      const weight = this.getFontWeightValue(t.peso);
      const rem = (t.tamano_px / 16).toFixed(3);
      fontSizeEntries.push(`        '${key}': ['${rem}rem', { lineHeight: '${t.interlineado}', letterSpacing: '${tracking}', fontWeight: '${weight}' }]`);
    });

    return `/** @type {import('tailwindcss').Config} */
module.exports = {
  theme: {
    extend: {
      colors: {
${colorEntries.join(',\n')}
      },
      fontFamily: {
        principal: ['"${cfg?.fuente_principal || 'Inter'}"', 'sans-serif'],
        secundaria: ['"${cfg?.fuente_secundaria || 'Inter'}"', 'sans-serif'],
      },${fontSizeEntries.length > 0 ? `\n      fontSize: {\n${fontSizeEntries.join(',\n')}\n      },` : ''}
      borderRadius: {
        base: '${cfg?.radio_borde_base ?? 8}px',
      },
      spacing: {
        base: '${cfg?.escala_espaciado_base || 8}px',
      }
    }
  }
};`;
  }

  generateJsonTokens(): string {
    const colors = this.colores() || [];
    const cfg = this.config();

    const usedSlugs = new Set<string>();
    const colorObj: any = {};
    colors.forEach((c: any) => {
      const slug = this.getColorTokenSlug(c, usedSlugs);
      colorObj[slug] = {
        $value: c.hex_code,
        $type: 'color',
        $description: c.nombre || c.uso
      };
    });

    const typos = this.tipografias() || [];
    const typoScaleObj: Record<string, any> = {};
    typos.forEach((t: any) => {
      const key = (t.estilo || 'style').toLowerCase().replace(/\s+/g, '-');
      typoScaleObj[key] = {
        fontFamily: { $value: t.tipo_fuente === 'Principal' ? (cfg?.fuente_principal || 'Inter') : (cfg?.fuente_secundaria || 'Inter'), $type: 'fontFamily' },
        fontSize: { $value: `${t.tamano_px}px`, $type: 'dimension' },
        lineHeight: { $value: t.interlineado, $type: 'number' },
        fontWeight: { $value: this.getFontWeightValue(t.peso), $type: 'fontWeight' },
        letterSpacing: { $value: this.getTracking(t), $type: 'dimension' }
      };
    });

    const tokens = {
      color: colorObj,
      font: {
        primary: { $value: cfg?.fuente_principal || 'Inter', $type: 'fontFamily' },
        secondary: { $value: cfg?.fuente_secundaria || 'Inter', $type: 'fontFamily' }
      },
      ...(Object.keys(typoScaleObj).length > 0 ? { typography: typoScaleObj } : {}),
      dimension: {
        borderRadiusBase: { $value: `${cfg?.radio_borde_base ?? 8}px`, $type: 'dimension' },
        spacingBase: { $value: `${cfg?.escala_espaciado_base || 8}px`, $type: 'dimension' }
      }
    };

    return JSON.stringify(tokens, null, 2);
  }

  generateScssTokens(): string {
    const colors = this.colores() || [];
    const cfg = this.config();

    let lines = [
      '// SCSS Design Tokens',
      '// BrandBook Design System',
      ''
    ];

    const usedSlugs = new Set<string>();
    colors.forEach((c: any) => {
      const slug = this.getColorTokenSlug(c, usedSlugs);
      lines.push(`$color-${slug}: ${c.hex_code};`);
    });

    lines.push('');
    lines.push(`$font-principal: '${cfg?.fuente_principal || 'Inter'}', sans-serif;`);
    lines.push(`$font-secundaria: '${cfg?.fuente_secundaria || 'Inter'}', sans-serif;`);
    const typos = this.tipografias() || [];
    typos.forEach((t: any) => {
      const key = (t.estilo || 'style').toLowerCase().replace(/\s+/g, '-');
      lines.push(`$text-${key}-size: ${t.tamano_px}px;`);
      lines.push(`$text-${key}-line-height: ${t.interlineado};`);
      lines.push(`$text-${key}-weight: ${this.getFontWeightValue(t.peso)};`);
      lines.push(`$text-${key}-tracking: ${this.getTracking(t)};`);
    });
    lines.push(`$radius-base: ${cfg?.radio_borde_base ?? 8}px;`);
    lines.push(`$spacing-base: ${cfg?.escala_espaciado_base || 8}px;`);

    return lines.join('\n');
  }

  // --- Dynamic Icons ---
  get currentLibraryIcons(): { name: string; token: string; svg: SafeHtml }[] {
    const config = this.config();
    const libName = config?.libreria_iconos || 'Lucide Icons';
    const lib = ICON_LIBRARIES[libName] || ICON_LIBRARIES['Lucide Icons'];
    const estilo = (config?.estilo_iconos || 'Lineal').toLowerCase();

    return (lib.icons || []).map(icon => {
      const rawSvg = estilo === 'relleno' ? icon.svgRelleno : icon.svgLineal;
      return {
        name: icon.name,
        token: icon.token,
        svg: this.sanitizer.bypassSecurityTrustHtml(rawSvg)
      };
    });
  }

  customIconsSafe = computed(() => {
    const estilo = (this.config()?.estilo_iconos || 'Lineal').toLowerCase();

    return (this.iconosPersonales() || []).map((icon: any) => {
      let rawSvg = icon.svg_content;

      const cleanName = (icon.nombre || '').toLowerCase().replace(/-fill$/, '').replace(/-solid$/, '').replace(/-outline$/, '');
      const cleanToken = (icon.token_name || '').toLowerCase().replace(/-fill$/, '').replace(/-solid$/, '').replace(/-outline$/, '');

      let match: any = null;
      for (const lib of Object.values(ICON_LIBRARIES)) {
        if (!lib.icons) continue;
        const f = lib.icons.find(i =>
          i.name.toLowerCase() === cleanName ||
          i.token.toLowerCase() === cleanToken ||
          `icon.${cleanName}` === i.token.toLowerCase()
        );
        if (f) {
          match = f;
          break;
        }
      }

      if (match) {
        rawSvg = estilo === 'relleno' ? match.svgRelleno : match.svgLineal;
      } else if (estilo === 'relleno' && rawSvg.includes('fill="none"')) {
        rawSvg = rawSvg.replace(/fill="none"/g, 'fill="currentColor"');
      }

      return {
        ...icon,
        rawSvg,
        safeSvg: this.sanitizer.bypassSecurityTrustHtml(rawSvg)
      };
    });
  });

  get uiSystemIcons(): { name: string; token: string; svg: SafeHtml }[] {
    const custom = this.customIconsSafe();
    if (custom.length > 0) {
      return custom.map((c: any) => ({
        name: c.nombre || c.token_name || 'icon',
        token: c.token_name || `icon.${c.nombre}`,
        svg: c.safeSvg
      }));
    }
    return this.currentLibraryIcons.slice(0, 10);
  }

  get arrayColumnas() {
    const columnas = this.config()?.grid_columnas || 12;
    return new Array(columnas);
  }

  get escalaEspaciado() {
    const base = this.config()?.escala_espaciado_base || 8;
    return [
      { token: 'xs', mult: 0.5, valor: Math.round(base * 0.5) },
      { token: 'sm', mult: 1, valor: base },
      { token: 'md', mult: 2, valor: Math.round(base * 2) },
      { token: 'lg', mult: 3, valor: Math.round(base * 3) },
      { token: 'xl', mult: 4, valor: Math.round(base * 4) }
    ];
  }

  getColor(uso: string, fallback: string): string {
    const cols = this.colores();
    if (!cols || !cols.length) return fallback;
    const lower = (uso || '').toLowerCase();

    // 1. Coincidencia directa por rol explícito ('uso')
    const byRole = cols.find((c: any) => (c.uso || '').toLowerCase() === lower);
    if (byRole) return byRole.hex_code;

    // 2. Priorizar tokens específicos de lectura sobre superficies y fondos para evitar falsos positivos con on-primary
    if (lower === 'texto principal' || lower === 'text.primary') {
      const onSurface = cols.find((c: any) =>
        (c.token_name || '').endsWith('.on-surface') ||
        (c.token_name || '').includes('text.primary') ||
        (c.nombre || '').toLowerCase() === 'texto principal'
      );
      if (onSurface) return onSurface.hex_code;
    }

    if (lower === 'texto secundario' || lower === 'text.secondary') {
      const onSurfaceVariant = cols.find((c: any) =>
        (c.token_name || '').endsWith('.on-surface-variant') ||
        (c.token_name || '').includes('text.secondary') ||
        (c.nombre || '').toLowerCase() === 'texto secundario'
      );
      if (onSurfaceVariant) return onSurfaceVariant.hex_code;
    }

    const color = cols.find((c: any) =>
      (c.nombre || '').toLowerCase() === lower ||
      (c.token_name || '').toLowerCase().includes(lower)
    );
    return color ? color.hex_code : fallback;
  }

  getTipografia(estilo: string) {
    const tipos = this.tipografias();
    if (!tipos || !tipos.length) return null;
    const target = (estilo || '').toLowerCase();
    return tipos.find((t: any) => (t.estilo || '').toLowerCase() === target) || null;
  }

  getTracking(tipo: any): string {
    if (!tipo) return '0em';
    if (tipo.letter_spacing !== undefined && tipo.letter_spacing !== null) {
      return `${tipo.letter_spacing}em`;
    }
    return calculateOpticalTracking(tipo.tamano_px || 16, tipo.peso || 'Regular (400)').cssValue;
  }

  getUiTypographyStyle(estilos: string[], minPx: number, maxPx: number): Record<string, any> {
    for (const est of estilos) {
      const t = this.getTipografia(est);
      if (t) {
        const clampedSize = Math.max(minPx, Math.min(maxPx, Number(t.tamano_px) || minPx));
        const resolvedLineHeight = t.interlineado
          || (t.line_height_px && t.tamano_px ? Number((t.line_height_px / t.tamano_px).toFixed(2)) : 1.3);
        return {
          'font-family': t.tipo_fuente === 'Principal' ? 'var(--preview-font-primary)' : 'var(--preview-font-secondary)',
          'font-size.px': clampedSize,
          'font-weight': this.getFontWeightValue(t.peso),
          'line-height': resolvedLineHeight,
          'letter-spacing': this.getTracking(t)
        };
      }
    }
    return {};
  }

  get coloresPersonalizados(): any[] {
    const cols = this.colores() || [];
    return cols.filter((c: any) => (c.uso || '').toLowerCase() === 'personalizado');
  }

  getOnColor(bgHex: string, preferredTokenPattern: string = 'on-primary'): string {
    const cols = this.colores() || [];
    const target = preferredTokenPattern.toLowerCase();
    const found =
      cols.find((c: any) => {
        const tok = (c.token_name || '').toLowerCase();
        return tok === target || tok.endsWith(`.${target}`) || tok === `md.sys.color.${target}`;
      }) ||
      cols.find((c: any) => (c.token_name || '').toLowerCase().includes(target));
    if (found) return found.hex_code;
    return contrastRatio('#FFFFFF', bgHex) >= 4.5 ? '#FFFFFF' : '#0F172A';
  }

  get previewStyles() {
    const cfg = this.config();
    const cols = this.colores() || [];
    const findToken = (pattern: string) =>
      cols.find((c: any) => (c.token_name || '').toLowerCase() === pattern.toLowerCase())?.hex_code;

    const primaryHex = this.getColor('Principal', '#2563eb');
    const primaryRgb = hexToRgb(primaryHex) || { r: 37, g: 99, b: 235 };
    const secondaryHex = this.getColor('Secundario', '#475569');
    const secondaryRgb = hexToRgb(secondaryHex) || { r: 71, g: 85, b: 105 };
    const accentHex = this.getColor('Acento', '#3b82f6');
    const accentRgb = hexToRgb(accentHex) || { r: 59, g: 130, b: 246 };
    const successHex = this.getColor('Éxito', '#10b981');
    const successRgb = hexToRgb(successHex) || { r: 16, g: 185, b: 129 };
    const warningHex = this.getColor('Advertencia', '#f59e0b');
    const warningRgb = hexToRgb(warningHex) || { r: 245, g: 158, b: 11 };
    const errorHex = this.getColor('Error', '#ef4444');
    const errorRgb = hexToRgb(errorHex) || { r: 239, g: 68, b: 68 };
    const infoHex = this.getColor('Información', '#0284c7');
    const infoRgb = hexToRgb(infoHex) || { r: 2, g: 132, b: 199 };

    const bgHex = this.getColor('Fondo', '#f8fafc');
    const bgHsl = hexToHsl(bgHex);
    const isDarkTheme = !!bgHsl && bgHsl.l < 0.4;

    // En modo oscuro, usar surface-container para elevar tarjetas y sidebar sobre el fondo oscuro
    const m3SurfaceContainer = findToken('md.sys.color.surface-container');
    const m3SurfaceHighest = findToken('md.sys.color.surface-container-highest') || findToken('md.sys.color.surface-variant');
    const rawSurfaceHex = this.getColor('Superficie', '#ffffff');
    const surfaceHex = isDarkTheme && m3SurfaceContainer ? m3SurfaceContainer : rawSurfaceHex;
    const surfaceAltHex = isDarkTheme
      ? (m3SurfaceHighest || '#2a2e28')
      : (findToken('md.sys.color.surface-container') || '#f1f5f9');

    const borderHex = findToken('md.sys.color.outline-variant') || this.getColor('Borde', isDarkTheme ? '#3f453c' : '#e2e8f0');
    const borderRgb = hexToRgb(borderHex) || { r: 226, g: 232, b: 240 };

    const textPrimaryHex = this.getColor('Texto principal', isDarkTheme ? '#f1f5f9' : '#0f172a');
    const textPrimaryRgb = hexToRgb(textPrimaryHex) || { r: 15, g: 23, b: 42 };
    const textSecondaryHex = this.getColor('Texto secundario', isDarkTheme ? '#94a3b8' : '#64748b');

    const baseSpacing = cfg?.escala_espaciado_base ?? 8;
    const gridGutter = cfg?.grid_gutter ?? 16;
    const gridColumns = cfg?.grid_columnas ?? 12;
    const kpiColSpan = Math.max(1, Math.floor(gridColumns / 4));
    const halfColSpan = Math.max(1, Math.floor(gridColumns / 2));

    const onPrimaryHex = this.getOnColor(primaryHex, 'on-primary');
    const onSecondaryHex = this.getOnColor(secondaryHex, 'on-secondary');

    return {
      '--preview-font-primary': `'${cfg?.fuente_principal || 'Inter'}', sans-serif`,
      '--preview-font-secondary': `'${cfg?.fuente_secundaria || 'Inter'}', sans-serif`,
      '--preview-radius-base': `${cfg?.radio_borde_base ?? 8}px`,
      '--preview-spacing-base': `${baseSpacing}px`,
      '--preview-spacing-xs': `${Math.round(baseSpacing * 0.5)}px`,
      '--preview-spacing-sm': `${baseSpacing}px`,
      '--preview-spacing-md': `${Math.round(baseSpacing * 2)}px`,
      '--preview-spacing-lg': `${Math.round(baseSpacing * 3)}px`,
      '--preview-spacing-xl': `${Math.round(baseSpacing * 4)}px`,
      '--preview-grid-gutter': `${gridGutter}px`,
      '--preview-grid-columns': `${gridColumns}`,
      '--preview-baseline-grid': `${cfg?.baseline_grid_step ?? 8}px`,
      '--preview-kpi-col-span': `${kpiColSpan}`,
      '--preview-half-col-span': `${halfColSpan}`,
      '--preview-icon-stroke': `${cfg?.grosor_iconos || 1.5}px`,
      '--preview-primary-color': primaryHex,
      '--preview-primary-rgb': `${primaryRgb.r}, ${primaryRgb.g}, ${primaryRgb.b}`,
      '--preview-on-primary-color': onPrimaryHex,
      '--preview-secondary-color': secondaryHex,
      '--preview-secondary-rgb': `${secondaryRgb.r}, ${secondaryRgb.g}, ${secondaryRgb.b}`,
      '--preview-on-secondary-color': onSecondaryHex,
      '--preview-accent-color': accentHex,
      '--preview-accent-rgb': `${accentRgb.r}, ${accentRgb.g}, ${accentRgb.b}`,
      '--preview-bg-color': bgHex,
      '--preview-surface-color': surfaceHex,
      '--preview-surface-alt-color': surfaceAltHex,
      '--preview-border-color': borderHex,
      '--preview-border-rgb': `${borderRgb.r}, ${borderRgb.g}, ${borderRgb.b}`,
      '--preview-text-color': textPrimaryHex,
      '--preview-text-rgb': `${textPrimaryRgb.r}, ${textPrimaryRgb.g}, ${textPrimaryRgb.b}`,
      '--preview-text-secondary-color': textSecondaryHex,
      '--preview-success-color': successHex,
      '--preview-success-rgb': `${successRgb.r}, ${successRgb.g}, ${successRgb.b}`,
      '--preview-warning-color': warningHex,
      '--preview-warning-rgb': `${warningRgb.r}, ${warningRgb.g}, ${warningRgb.b}`,
      '--preview-error-color': errorHex,
      '--preview-error-rgb': `${errorRgb.r}, ${errorRgb.g}, ${errorRgb.b}`,
      '--preview-info-color': infoHex,
      '--preview-info-rgb': `${infoRgb.r}, ${infoRgb.g}, ${infoRgb.b}`
    };
  }

  get fuentes() {
    const cfg = this.config();
    return {
      principal: cfg?.fuente_principal || 'Inter',
      secundaria: cfg?.fuente_secundaria || 'Inter'
    };
  }

  get halfRadius(): number {
    const base = this.config()?.radio_borde_base ?? 8;
    return base === 0 ? 0 : Math.max(2, Math.round(base / 2));
  }

  getFontWeightValue(pesoString: string | undefined): number {
    return extractNumericWeight(pesoString);
  }

  getPesoDisplay(peso: string | undefined): string {
    if (!peso) return '400';
    const parts = peso.split(' ');
    return parts[0] || peso;
  }
}
