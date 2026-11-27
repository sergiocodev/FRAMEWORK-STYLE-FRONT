import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  DisenoVisualConfig,
  TypographyItem
} from '../../../../../../services/diseno-visual.service';
import {
  FontPairingEvaluation,
  FontPairingRecommendation,
  LayoutDensity,
  TypographicArchetype,
  TypographyHierarchyScore
} from '../../../../../../utils/typography-algorithms';
import { TypographyEqualizerComponent } from '../typography-equalizer/typography-equalizer.component';

@Component({
  selector: 'app-typography-header',
  standalone: true,
  imports: [CommonModule, FormsModule, TypographyEqualizerComponent],
  templateUrl: './typography-header.component.html',
  styleUrls: ['./typography-header.component.scss']
})
export class TypographyHeaderComponent {
  @Input() config: DisenoVisualConfig | null = null;
  @Input() scoreLecturabilidad: { score: string; color: string; mensaje: string } | null = null;
  @Input() pairingEvaluation: FontPairingEvaluation | null = null;
  @Input() fuentesDisponibles: string[] = [];
  @Input() selectedArchetype: TypographicArchetype = 'saas';
  @Input() arquetipos: Array<{ id: TypographicArchetype; label: string; desc: string }> = [];
  @Input() recommendedPairings: FontPairingRecommendation[] = [];
  @Input() escalaBase: number = 16;
  @Input() escalaRatio: number = 1.25;
  @Input() ratios: Array<{ nombre: string; valor: number }> = [];
  @Input() layoutDensity: LayoutDensity = 'normal';
  @Input() baselineGridStep: number = 4;
  @Input() gridModes: Array<{ label: string; value: number }> = [];
  @Input() enableFluidClamp: boolean = true;
  @Input() hierarchyScore: TypographyHierarchyScore | null = null;
  @Input() progresionAscendente: TypographyItem[] = [];
  @Input() maxTamanoPx: number = 64;

  @Output() configChange = new EventEmitter<void>();
  @Output() archetypeChange = new EventEmitter<TypographicArchetype>();
  @Output() applyRecommendedPairing = new EventEmitter<string>();
  @Output() escalaBaseChange = new EventEmitter<number>();
  @Output() escalaRatioChange = new EventEmitter<number>();
  @Output() layoutDensityChange = new EventEmitter<LayoutDensity>();
  @Output() baselineGridStepChange = new EventEmitter<number | string>();
  @Output() enableFluidClampChange = new EventEmitter<boolean>();

  onConfigChange() {
    this.configChange.emit();
  }

  onArchetypeChange(arch: TypographicArchetype) {
    this.archetypeChange.emit(arch);
  }

  onApplyRecommendedPairing(font: string) {
    this.applyRecommendedPairing.emit(font);
  }

  onEscalaBaseChange(val: number) {
    this.escalaBaseChange.emit(val);
  }

  onEscalaRatioChange(val: number) {
    this.escalaRatioChange.emit(val);
  }

  onLayoutDensityChange(val: LayoutDensity) {
    this.layoutDensityChange.emit(val);
  }

  onBaselineGridStepChange(val: number | string) {
    this.baselineGridStepChange.emit(val);
  }

  onEnableFluidClampChange(val: boolean) {
    this.enableFluidClampChange.emit(val);
  }
}
