import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { CpuService } from '../../services/cpu';
import { ProgramEditorComponent } from '../program-editor/program-editor';
import { MemoryVisualizationComponent } from '../memory-visualization/memory-visualization';
import { RegistersVisualizationComponent } from '../registers-visualization/registers-visualization';
import { CpuControlPanelComponent } from '../cpu-control-panel/cpu-control-panel';
import { FormsModule } from '@angular/forms';
import { CpuSettingsComponent } from '../settings-panel/cpu-settings-panel';

@Component({
  selector: 'app-cpu-simulator',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    ProgramEditorComponent,
    MemoryVisualizationComponent,
    CpuControlPanelComponent,
    FormsModule,
    CpuSettingsComponent
  ],
  templateUrl: './cpu-simulator.html',
  styleUrl: './cpu-simulator.css',
  providers: [CpuService]
})
export class CpuSimulator {
  constructor(public cpuService: CpuService) {
  }
}
