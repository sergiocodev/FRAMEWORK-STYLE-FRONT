import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  DisenoVisualConfig,
  TypographyItem
} from '../../../../../../services/diseno-visual.service';
import {
  calculateOpticalTracking,
  calculateDynamicLineHeight
} from '../../../../../../utils/typography-algorithms';

@Component({
  selector: 'app-typography-specimen',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './typography-specimen.component.html',
  styleUrls: ['./typography-specimen.component.scss']
})
export class TypographySpecimenComponent {
  @Input() mostrarGridOverlay: boolean = false;
  @Input() textoMuestra: string = '';
  @Input() tipografias: TypographyItem[] = [];
  @Input() config: DisenoVisualConfig | null = null;
  @Input() escalaBase: number = 16;
  @Input() baselineGridStep: number = 4;
  @Input() enableFluidClamp: boolean = true;
  @Input() copiedTokenId: number | string | null = null;

  @Output() textoMuestraChange = new EventEmitter<string>();
  @Output() setPresetTexto = new EventEmitter<'pangram' | 'headline' | 'numbers'>();
  @Output() abrirModalTipografia = new EventEmitter<TypographyItem | undefined>();
  @Output() copiarToken = new EventEmitter<TypographyItem>();

  onTextoMuestraChange(val: string) {
    this.textoMuestraChange.emit(val);
  }

  onSetPresetTexto(preset: 'pangram' | 'headline' | 'numbers') {
    this.setPresetTexto.emit(preset);
  }

  onAbrirModalTipografia(item?: TypographyItem) {
    this.abrirModalTipografia.emit(item);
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

  usesUnitlessLineHeightExport(): boolean {
    return this.enableFluidClamp || this.baselineGridStep <= 0;
  }
}
