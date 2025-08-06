import { Component, Input, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CpuService } from '../../services/cpu';
import { Register } from '../../models';
import { Subscription } from 'rxjs';
import {NumberFormatPipePipe} from '../../pipes/number-format-pipe';

@Component({
  selector: 'app-registers-visualization',
  standalone: true,
  imports: [CommonModule, NumberFormatPipePipe],
  templateUrl: './registers-visualization.html',
  styleUrl: './registers-visualization.css'
})
export class RegistersVisualizationComponent implements OnInit, OnDestroy {
  @Input() cpuService!: CpuService;

  // Register display properties
  specialRegisters: Register[] = [];
  generalRegisters: Register[] = [];

  // Subscriptions
  private registersSubscription: Subscription | null = null;

  constructor() {}

  ngOnInit(): void {
    // Initialize registers
    this.updateRegisters();

    // Subscribe to register changes
    this.registersSubscription = this.cpuService.registersObservable.subscribe(registers => {
      this.updateRegisters();
    });
  }

  ngOnDestroy(): void {
    // Unsubscribe to prevent memory leaks
    this.registersSubscription?.unsubscribe();
  }

  /**
   * Updates the registers display.
   */
  updateRegisters(): void {
    // Get special registers (PC, IR, FLAGS)
    this.specialRegisters = this.cpuService.specialRegisters;

    // Get general purpose registers (R0-R7)
    this.generalRegisters = this.cpuService.registers;
  }
}
