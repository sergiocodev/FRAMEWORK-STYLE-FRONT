import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { GestaltTdaResponse } from '../../../../../../../models/gestalt-tda.model';

@Component({
  selector: 'app-topology-persistence-diagram',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './topology-persistence-diagram.component.html',
  styleUrls: ['./topology-persistence-diagram.component.scss']
})
export class TopologyPersistenceDiagramComponent {
  @Input() tdaResult!: GestaltTdaResponse;
  @Input() activeTdaDiagramTab: '0pd' | '1pd' = '0pd';

  @Output() diagramTabChange = new EventEmitter<'0pd' | '1pd'>();

  onSelectTab(tab: '0pd' | '1pd'): void {
    this.activeTdaDiagramTab = tab;
    this.diagramTabChange.emit(tab);
  }
}
