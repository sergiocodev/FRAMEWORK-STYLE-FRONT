import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TypographyItem } from '../../../../../../services/diseno-visual.service';
import {
  calculateDynamicLineHeight,
  TypographicArchetype,
  TypographyHierarchyScore
} from '../../../../../../utils/typography-algorithms';

@Component({
  selector: 'app-typography-equalizer',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './typography-equalizer.component.html',
  styleUrls: ['./typography-equalizer.component.scss']
})
export class TypographyEqualizerComponent {
  @Input({ required: true }) progresionAscendente: TypographyItem[] = [];
  @Input() escalaBase: number = 16;
  @Input() escalaRatio: number = 1.25;
  @Input() baselineGridStep: number = 4;
  @Input() selectedArchetype: TypographicArchetype = 'saas';
  @Input() enableFluidClamp: boolean = true;
  @Input() hierarchyScore: TypographyHierarchyScore | null = null;
  @Input() maxTamanoPx: number = 64;

  getBarHeightPercentage(tamanoPx: number): number {
    const max = this.maxTamanoPx;
    if (max <= 0) return 30;
    const raw = (tamanoPx / max) * 100;
    return Math.max(16, Math.min(100, Math.round(raw)));
  }

  getLineHeightPx(size: number, interlineado?: number): number {
    if (interlineado) {
      return Math.round(size * interlineado);
    }
    return calculateDynamicLineHeight(size, this.baselineGridStep).snappedPx;
  }
}
