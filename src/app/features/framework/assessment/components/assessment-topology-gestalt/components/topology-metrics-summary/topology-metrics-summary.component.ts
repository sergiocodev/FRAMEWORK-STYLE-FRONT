import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { GestaltTdaResponse } from '../../../../../../../models/gestalt-tda.model';

@Component({
  selector: 'app-topology-metrics-summary',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './topology-metrics-summary.component.html',
  styleUrls: ['./topology-metrics-summary.component.scss']
})
export class TopologyMetricsSummaryComponent {
  @Input() tdaResult!: GestaltTdaResponse;
}
