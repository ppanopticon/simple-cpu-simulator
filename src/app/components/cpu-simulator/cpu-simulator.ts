import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CpuService } from '../../services/cpu';
import { ProgramEditorComponent } from '../program-editor/program-editor';
import { MemoryVisualizationComponent } from '../memory-visualization/memory-visualization';
import { RegistersVisualizationComponent } from '../registers-visualization/registers-visualization';
import { CpuControlPanelComponent } from '../cpu-control-panel/cpu-control-panel';

@Component({
  selector: 'app-cpu-simulator',
  standalone: true,
  imports: [
    CommonModule,
    ProgramEditorComponent,
    MemoryVisualizationComponent,
    RegistersVisualizationComponent,
    CpuControlPanelComponent
  ],
  templateUrl: './cpu-simulator.html',
  styleUrl: './cpu-simulator.css',
  providers: [CpuService]
})
export class CpuSimulator {
  constructor(public cpuService: CpuService) {}
}
