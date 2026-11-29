import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { GestaltTdaResponse, HallazgoSugerido } from '../../../../../../../models/gestalt-tda.model';

@Component({
  selector: 'app-topology-anomalies-conflicts',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './topology-anomalies-conflicts.component.html',
  styleUrls: ['./topology-anomalies-conflicts.component.scss']
})
export class TopologyAnomaliesConflictsComponent {
  @Input() tdaResult!: GestaltTdaResponse;

  @Output() addFinding = new EventEmitter<HallazgoSugerido>();

  onAddFinding(hs: HallazgoSugerido): void {
    this.addFinding.emit(hs);
  }
}
