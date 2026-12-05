import { Component, Input, Output, EventEmitter, inject, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { InvestigationService } from '../../../services/investigation.service';
import { DialogService } from '../../../../../core/services/dialog.service';
import {
  findClosestFontMatch,
  getKnownFontCatalog,
  normalizeFontInput
} from '../../../diseno_visual/utils/typography-algorithms';

export interface ManualBrandColorItem {
  hex: string;
  rol: string;
  nombre?: string;
}

export interface ManualBrandTypography {
  principal?: string;
  secundaria?: string;
}

@Component({
  selector: 'app-investigation-resources',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './investigation-resources.component.html',
  styleUrls: ['./investigation-resources.component.scss']
})
export class InvestigationResourcesComponent implements OnChanges {
  private investigationService = inject(InvestigationService);
  private dialogService = inject(DialogService);

  @Input() projectId!: number;
  @Input() recursos: any[] = [];
  @Output() recursosChange = new EventEmitter<any[]>();

  @Input() restricciones: string = '';
  @Output() restriccionesChange = new EventEmitter<string>();

  @Input() identidadMarca: {
    tieneManual: boolean;
    nombre?: string;
    colores: string;
    notas: string;
    paleta_manual?: ManualBrandColorItem[];
    tipografia?: ManualBrandTypography;
  } = {
    tieneManual: false,
    nombre: '',
    colores: '',
    notas: '',
    paleta_manual: [],
    tipografia: { principal: '', secundaria: '' }
  };
  @Output() identidadMarcaChange = new EventEmitter<any>();

  readonly fuentesSugeridas: string[] = getKnownFontCatalog();

  readonly rolesMarcaDisponibles: string[] = [
    'Principal',
    'Secundario',
    'Acento',
    'Fondo',
    'Superficie',
    'Texto principal',
    'Texto secundario',
    'Borde',
    'Éxito',
    'Advertencia',
    'Error',
    'Información',
    'Personalizado'
  ];

  @Output() prev = new EventEmitter<void>();
  @Output() openPreview = new EventEmitter<void>();
  @Output() complete = new EventEmitter<void>();

  isDragging = false;
  isUploading = false;
  previewImage: { url: string; name: string } | null = null;

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['identidadMarca'] && this.identidadMarca) {
      if (!this.identidadMarca.tipografia) {
        this.identidadMarca.tipografia = { principal: '', secundaria: '' };
      }
      if (!Array.isArray(this.identidadMarca.paleta_manual) || this.identidadMarca.paleta_manual.length === 0) {
        const parsed = this.parseColoresStringToPaleta(this.identidadMarca.colores);
        if (parsed.length > 0) {
          this.identidadMarca.paleta_manual = parsed;
        } else if (!this.identidadMarca.paleta_manual) {
          this.identidadMarca.paleta_manual = [];
        }
      }
    }
  }

  get tipografiaManual(): ManualBrandTypography {
    if (!this.identidadMarca.tipografia) {
      this.identidadMarca.tipografia = { principal: '', secundaria: '' };
    }
    return this.identidadMarca.tipografia;
  }

  onTipografiaChange(): void {
    this.identidadMarca = {
      ...this.identidadMarca,
      tipografia: { ...this.tipografiaManual }
    };
    this.onIdentidadMarcaChange();
  }

  getFontSuggestion(field: 'principal' | 'secundaria'): string | null {
    return findClosestFontMatch(this.tipografiaManual[field]);
  }

  normalizeManualFont(field: 'principal' | 'secundaria'): void {
    const normalized = normalizeFontInput(this.tipografiaManual[field]);
    if (normalized !== (this.tipografiaManual[field] || '')) {
      this.tipografiaManual[field] = normalized;
      this.onTipografiaChange();
    }
  }

  applyFontSuggestion(field: 'principal' | 'secundaria', suggestedFont: string): void {
    this.tipografiaManual[field] = suggestedFont;
    this.onTipografiaChange();
  }

  onRestriccionesChange(value: string) {
    this.restricciones = value;
    this.restriccionesChange.emit(this.restricciones);
  }

  appendPrompt(text: string) {
    const current = this.restricciones ? this.restricciones.trim() + ' ' : '';
    this.onRestriccionesChange(current + text);
  }

  onIdentidadMarcaChange() {
    this.identidadMarca = { ...this.identidadMarca };
    this.identidadMarcaChange.emit(this.identidadMarca);
  }

  get paletaManual(): ManualBrandColorItem[] {
    return Array.isArray(this.identidadMarca?.paleta_manual) ? this.identidadMarca.paleta_manual : [];
  }

  addBrandColor(): void {
    const current = [...this.paletaManual];
    const usedRoles = new Set(current.map((c) => c.rol));
    const suggestedRoles = ['Principal', 'Secundario', 'Acento', 'Fondo', 'Superficie', 'Texto principal'];
    const nextRole = suggestedRoles.find((r) => !usedRoles.has(r)) || 'Personalizado';
    const defaultHexes = ['#2563EB', '#7C3AED', '#F59E0B', '#F8FAFC', '#FFFFFF', '#0F172A'];
    const nextHex = defaultHexes[current.length % defaultHexes.length];

    current.push({ hex: nextHex, rol: nextRole, nombre: '' });
    this.identidadMarca = { ...this.identidadMarca, paleta_manual: current };
    this.syncColoresStringFromPaleta();
  }

  removeBrandColor(index: number): void {
    const current = [...this.paletaManual];
    current.splice(index, 1);
    this.identidadMarca = { ...this.identidadMarca, paleta_manual: current };
    this.syncColoresStringFromPaleta();
  }

  onPaletaManualChange(): void {
    const normalized = this.paletaManual.map((item) => ({
      ...item,
      hex: this.normalizeHex6(item.hex) || item.hex
    }));
    this.identidadMarca = { ...this.identidadMarca, paleta_manual: normalized };
    this.syncColoresStringFromPaleta();
  }

  private syncColoresStringFromPaleta(): void {
    const list = this.paletaManual;
    const summary = list
      .filter((c) => c.hex && /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(c.hex.trim()))
      .map((c) => {
        const hex = (this.normalizeHex6(c.hex) || c.hex).toUpperCase();
        const label = c.nombre?.trim() ? `${c.nombre.trim()} (${c.rol})` : c.rol;
        return `${label} ${hex}`;
      })
      .join(', ');

    this.identidadMarca = { ...this.identidadMarca, colores: summary };
    this.onIdentidadMarcaChange();
  }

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
    if (/error|danger|peligro/.test(norm)) return 'Error';
    if (/información|informacion|info/.test(norm)) return 'Información';
    return null;
  }

  private parseColoresStringToPaleta(raw?: string): ManualBrandColorItem[] {
    if (!raw || typeof raw !== 'string' || !raw.trim()) return [];
    const defaultRoles = ['Principal', 'Secundario', 'Acento', 'Fondo', 'Superficie'];
    const items: ManualBrandColorItem[] = [];
    const seen = new Set<string>();

    for (const seg of raw.split(/[,;\n]+/)) {
      const matches = seg.match(/#(?:[0-9a-fA-F]{6}|[0-9a-fA-F]{3})\b/g);
      if (!matches) continue;
      const inferred = this.inferRoleFromLabel(seg);
      for (const m of matches) {
        const hex = this.normalizeHex6(m);
        if (!hex || seen.has(hex)) continue;
        seen.add(hex);
        items.push({
          hex,
          rol: inferred || defaultRoles[items.length] || 'Personalizado',
          nombre: ''
        });
      }
    }
    return items;
  }

  // Parse color hex codes to show live color chips
  get colorSwatches(): string[] {
    if (this.paletaManual.length > 0) {
      return this.paletaManual
        .map((c) => this.normalizeHex6(c.hex))
        .filter((h): h is string => Boolean(h));
    }
    if (!this.identidadMarca?.colores) return [];
    const hexRegex = /#(?:[0-9a-fA-F]{3}){1,2}\b/g;
    const matches = this.identidadMarca.colores.match(hexRegex);
    return matches ? Array.from(new Set(matches)) : [];
  }

  onDragOver(event: DragEvent) {
    event.preventDefault();
    event.stopPropagation();
    this.isDragging = true;
  }

  onDragLeave(event: DragEvent) {
    event.preventDefault();
    event.stopPropagation();
    this.isDragging = false;
  }

  onDrop(event: DragEvent) {
    event.preventDefault();
    event.stopPropagation();
    this.isDragging = false;

    if (event.dataTransfer && event.dataTransfer.files.length > 0) {
      this.handleFiles(event.dataTransfer.files);
    }
  }

  onFileSelected(event: any) {
    if (event.target.files && event.target.files.length > 0) {
      this.handleFiles(event.target.files);
    }
    if (event?.target) {
      event.target.value = '';
    }
  }

  private activeUploads = 0;

  private handleFiles(files: FileList) {
    if (!this.projectId) {
      console.warn('No projectId provided, cannot upload files.');
      return;
    }

    const fileArray = Array.from(files);
    this.activeUploads += fileArray.length;
    this.isUploading = true;

    for (const file of fileArray) {
      const lowerName = file.name.toLowerCase();
      const isImage = file.type?.startsWith('image/') || /\.(png|jpe?g|webp|gif|svg|bmp|ico|avif|tiff?)$/i.test(lowerName);
      const type = lowerName.endsWith('.pdf') ? 'pdf' :
                   (lowerName.endsWith('.zip') ? 'zip' : (isImage ? 'image' : 'doc'));

      const sizeMB = file.size >= 1024 * 1024
        ? (file.size / (1024 * 1024)).toFixed(1) + ' MB'
        : Math.max(1, Math.round(file.size / 1024)) + ' KB';

      const newRecurso = {
        name: file.name,
        size: sizeMB,
        type: type,
        mimeType: file.type || '',
        url: '',
        previewUrl: isImage ? URL.createObjectURL(file) : '',
        file: file,
        id: null as number | null
      };

      this.recursos.push(newRecurso);
      this.emitRecursosChange();

      this.investigationService.uploadRecurso(this.projectId, file).subscribe({
        next: (response: any) => {
          newRecurso.id = response.id;
          if (response.ruta_almacenamiento) {
            newRecurso.url = '/' + String(response.ruta_almacenamiento).replace(/\\/g, '/').replace(/^\/+/, '');
          }
          this.emitRecursosChange();
          this.activeUploads = Math.max(0, this.activeUploads - 1);
          this.isUploading = this.activeUploads > 0;
        },
        error: (err) => {
          console.error('Error uploading recurso:', err);
          this.recursos = this.recursos.filter(r => r !== newRecurso);
          this.emitRecursosChange();
          this.activeUploads = Math.max(0, this.activeUploads - 1);
          this.isUploading = this.activeUploads > 0;
          this.dialogService.error('Hubo un error al subir el archivo: ' + file.name);
        }
      });
    }
  }

  async removeFile(index: number) {
    const fileToRemove = this.recursos[index];
    const confirmed = await this.dialogService.confirm({
      title: '¿Eliminar archivo?',
      message: `¿Estás seguro de eliminar el archivo "${fileToRemove.nombre || fileToRemove.name || 'seleccionado'}"?`,
      confirmText: 'Sí, eliminar',
      cancelText: 'Cancelar',
      type: 'danger'
    });
    if (!confirmed) return;
    
    if (fileToRemove.id && this.projectId) {
      this.investigationService.deleteRecurso(this.projectId, fileToRemove.id).subscribe({
        next: () => {
          this.recursos.splice(index, 1);
          this.emitRecursosChange();
          this.dialogService.success('Archivo eliminado correctamente.');
        },
        error: (err) => {
          console.error('Error deleting recurso:', err);
          this.dialogService.error('No se pudo eliminar el archivo del servidor.');
        }
      });
    } else {
      this.recursos.splice(index, 1);
      this.emitRecursosChange();
    }
  }

  private emitRecursosChange() {
    this.recursos = [...this.recursos];
    this.recursosChange.emit(this.recursos);
  }

  isImageFile(file: any): boolean {
    if (!file) return false;
    if (file.type === 'image' || file.mimeType?.startsWith('image/')) return true;
    const nameOrUrl = String(file.name || file.nombre || file.url || '');
    return /\.(png|jpe?g|webp|gif|svg|bmp|ico|avif|tiff?)(\?.*)?$/i.test(nameOrUrl);
  }

  getFilePreviewUrl(file: any): string {
    return file?.previewUrl || file?.url || '';
  }

  openImagePreview(file: any) {
    const url = this.getFilePreviewUrl(file);
    if (!url) return;
    this.previewImage = { url, name: file.name || file.nombre || 'Imagen' };
  }

  closeImagePreview() {
    this.previewImage = null;
  }

  onPrev() {
    this.prev.emit();
  }

  onOpenPreview() {
    this.openPreview.emit();
  }

  onComplete() {
    this.complete.emit();
  }
}
