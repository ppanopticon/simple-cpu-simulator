import { Component, Input, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CpuService } from '../../services/cpu';
import { CpuState, CpuPhase } from '../../models';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-cpu-control-panel',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './cpu-control-panel.html',
  styleUrl: './cpu-control-panel.css'
})
export class CpuControlPanelComponent implements OnInit, OnDestroy {
  @Input() cpuService!: CpuService;

  // CPU state properties
  cpuState: CpuState = CpuState.READY;
  cpuPhase: CpuPhase = CpuPhase.IDLE;

  // Execution control properties
  executionSpeed: number = 100; // ms between instruction cycles
  isRunning: boolean = false;

  // For template access to enum values
  CpuState = CpuState;
  CpuPhase = CpuPhase;

  // Subscriptions
  private stateSubscription: Subscription | null = null;
  private phaseSubscription: Subscription | null = null;

  constructor() {}

  ngOnInit(): void {
    // Subscribe to CPU state changes
    this.stateSubscription = this.cpuService.stateObservable.subscribe(state => {
      this.cpuState = state;
      this.isRunning = state === CpuState.RUNNING;
    });

    // Subscribe to CPU phase changes
    this.phaseSubscription = this.cpuService.phaseObservable.subscribe(phase => {
      this.cpuPhase = phase;
    });

    // Initialize execution speed
    this.executionSpeed = this.cpuService.speed;
  }

  ngOnDestroy(): void {
    // Unsubscribe to prevent memory leaks
    if (this.stateSubscription) {
      this.stateSubscription.unsubscribe();
    }

    if (this.phaseSubscription) {
      this.phaseSubscription.unsubscribe();
    }
  }

  /**
   * Runs the CPU.
   */
  run(): void {
    this.cpuService.run();
  }

  /**
   * Pauses the CPU execution.
   */
  pause(): void {
    this.cpuService.pause();
  }

  /**
   * Resumes the CPU execution after a pause.
   */
  resume(): void {
    this.cpuService.resume();
  }

  /**
   * Stops the CPU execution and resets its state.
   */
  stop(): void {
    this.cpuService.stop();
  }

  /**
   * Executes a single instruction cycle and then pauses.
   */
  step(): void {
    this.cpuService.step();
  }

  /**
   * Updates the CPU execution speed.
   */
  updateSpeed(): void {
    this.cpuService.speed = this.executionSpeed;
  }

  /**
   * Gets the CSS class for the CPU state indicator.
   */
  getStateClass(): string {
    switch (this.cpuState) {
      case CpuState.RUNNING:
        return 'state-running';
      case CpuState.HALTED:
        return 'state-halted';
      case CpuState.ERROR:
        return 'state-error';
      case CpuState.READY:
      default:
        return 'state-ready';
    }
  }

  /**
   * Gets the CSS class for the CPU phase indicator.
   */
  getPhaseClass(): string {
    switch (this.cpuPhase) {
      case CpuPhase.FETCH:
        return 'phase-fetch';
      case CpuPhase.DECODE:
        return 'phase-decode';
      case CpuPhase.EXECUTE:
        return 'phase-execute';
      case CpuPhase.IDLE:
      default:
        return 'phase-idle';
    }
  }
}
