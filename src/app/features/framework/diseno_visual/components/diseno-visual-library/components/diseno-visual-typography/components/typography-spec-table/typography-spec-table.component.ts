import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  DisenoVisualConfig,
  TypographyItem
} from '../../../../../../services/diseno-visual.service';
import {
  calculateOpticalTracking,
  calculateDynamicLineHeight,
  isContinuousReadingStyle
} from '../../../../../../utils/typography-algorithms';

@Component({
  selector: 'app-typography-spec-table',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './typography-spec-table.component.html',
  styleUrls: ['./typography-spec-table.component.scss']
})
export class TypographySpecTableComponent {
  @Input() modoAvanzado: boolean = false;
  @Input() mostrarGridOverlay: boolean = false;
  @Input() tipografias: TypographyItem[] = [];
  @Input() tipografiasPrincipales: TypographyItem[] = [];
  @Input() tipografiasSecundarias: TypographyItem[] = [];
  @Input() estiloTitularPreview: TypographyItem | undefined;
  @Input() estiloCuerpoPreview: TypographyItem | undefined;
  @Input() config: DisenoVisualConfig | null = null;
  @Input() textoMuestra: string = '';
  @Input() escalaBase: number = 16;
  @Input() baselineGridStep: number = 4;
  @Input() enableFluidClamp: boolean = true;
  @Input() copiedTokenId: number | string | null = null;

  @Output() toggleModoAvanzado = new EventEmitter<void>();
  @Output() abrirModalTipografia = new EventEmitter<TypographyItem | undefined>();
  @Output() eliminarTipografia = new EventEmitter<number | undefined>();
  @Output() copiarToken = new EventEmitter<TypographyItem>();

  onToggleModoAvanzado() {
    this.toggleModoAvanzado.emit();
  }

  onAbrirModalTipografia(item?: TypographyItem) {
    this.abrirModalTipografia.emit(item);
  }

  onEliminarTipografia(id: number | undefined) {
    this.eliminarTipografia.emit(id);
  }

  onCopiarToken(item: TypographyItem) {
    this.copiarToken.emit(item);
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

  getTracking(size: number, weight: string): string {
    return calculateOpticalTracking(size, weight).cssValue;
  }

  getLineHeightPx(size: number, interlineado?: number): number {
    if (interlineado) {
      return Math.round(size * interlineado);
    }
    return calculateDynamicLineHeight(size, this.baselineGridStep).snappedPx;
  }

  isReadingStyle(tipo: TypographyItem): boolean {
    return isContinuousReadingStyle(tipo);
  }

  usesUnitlessLineHeightExport(): boolean {
    return this.enableFluidClamp || this.baselineGridStep <= 0;
  }
}
