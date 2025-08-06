import { Component, Input, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CpuService } from '../../services/cpu';
import { Register } from '../../models';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-registers-visualization',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './registers-visualization.html',
  styleUrl: './registers-visualization.css'
})
export class RegistersVisualizationComponent implements OnInit, OnDestroy {
  @Input() cpuService!: CpuService;

  // Register display properties
  specialRegisters: Register[] = [];
  generalRegisters: Register[] = [];

  // Display format options
  displayFormats = ['Decimal', 'Hexadecimal', 'Binary'];
  selectedFormat: string = 'Decimal';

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
    if (this.registersSubscription) {
      this.registersSubscription.unsubscribe();
    }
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

  /**
   * Changes the display format for register values.
   *
   * @param format The format to display ('Decimal', 'Hexadecimal', or 'Binary')
   */
  changeFormat(format: string): void {
    this.selectedFormat = format;
  }

  /**
   * Formats a register value according to the selected format.
   *
   * @param value The register value to format
   * @returns The formatted value as a string
   */
  formatValue(value: number): string {
    switch (this.selectedFormat) {
      case 'Hexadecimal':
        return '0x' + value.toString(16).toUpperCase().padStart(8, '0');
      case 'Binary':
        return '0b' + value.toString(2).padStart(32, '0');
      case 'Decimal':
      default:
        return value.toString();
    }
  }

  /**
   * Gets the CSS class for a format button based on whether it's selected.
   *
   * @param format The format to check
   * @returns The CSS class for the button
   */
  getFormatButtonClass(format: string): string {
    return format === this.selectedFormat ? 'btn-primary' : 'btn-secondary';
  }
}
