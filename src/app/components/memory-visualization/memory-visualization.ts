import { Component, Input, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CpuService } from '../../services/cpu';
import { Subscription } from 'rxjs';

interface MemoryCell {
  address: number;
  value: number;
  isPC: boolean;
}

@Component({
  selector: 'app-memory-visualization',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './memory-visualization.html',
  styleUrl: './memory-visualization.css'
})
export class MemoryVisualizationComponent implements OnInit, OnDestroy {
  @Input() cpuService!: CpuService;

  // Memory display properties
  memoryCells: MemoryCell[] = [];
  startAddress: number = 0;
  displayCount: number = 64; // Number of memory cells to display at once
  currentPC: number = 0;

  // Subscriptions
  private pcSubscription: Subscription | null = null;
  private memorySubscription: Subscription | null = null;

  constructor() {}

  ngOnInit(): void {
    // Initialize memory display
    this.updateMemoryDisplay();

    // Subscribe to PC changes
    this.pcSubscription = this.cpuService.pcObservable.subscribe(pc => {
      this.currentPC = pc;

      // If PC is outside current view, adjust the view
      if (pc < this.startAddress || pc >= this.startAddress + this.displayCount) {
        this.startAddress = Math.max(0, pc - Math.floor(this.displayCount / 4));
      }

      this.updateMemoryDisplay();
    });

    // Subscribe to memory changes
    this.memorySubscription = this.cpuService.memoryObservable.subscribe(change => {
      // Update the specific memory cell if it's in view
      if (change.address >= this.startAddress && change.address < this.startAddress + this.displayCount) {
        const index = change.address - this.startAddress;
        if (index >= 0 && index < this.memoryCells.length) {
          this.memoryCells[index].value = change.value;
        }
      }
    });
  }

  ngOnDestroy(): void {
    // Unsubscribe to prevent memory leaks
    if (this.pcSubscription) {
      this.pcSubscription.unsubscribe();
    }

    if (this.memorySubscription) {
      this.memorySubscription.unsubscribe();
    }
  }

  /**
   * Updates the memory display based on the current start address and display count.
   */
  updateMemoryDisplay(): void {
    this.memoryCells = [];

    for (let i = 0; i < this.displayCount; i++) {
      const address = this.startAddress + i;
      const value = this.cpuService.memory.read(address);

      this.memoryCells.push({
        address,
        value,
        isPC: address === this.currentPC
      });
    }
  }

  /**
   * Scrolls the memory display up (to lower addresses).
   */
  scrollUp(): void {
    this.startAddress = Math.max(0, this.startAddress - this.displayCount);
    this.updateMemoryDisplay();
  }

  /**
   * Scrolls the memory display down (to higher addresses).
   */
  scrollDown(): void {
    const maxStartAddress = this.cpuService.memory.size - this.displayCount;
    this.startAddress = Math.min(maxStartAddress, this.startAddress + this.displayCount);
    this.updateMemoryDisplay();
  }

  /**
   * Jumps to a specific address in memory.
   *
   * @param address The address to jump to
   */
  jumpToAddress(address: number): void {
    if (address >= 0 && address < this.cpuService.memory.size) {
      this.startAddress = Math.max(0, Math.min(this.cpuService.memory.size - this.displayCount, address));
      this.updateMemoryDisplay();
    }
  }

  /**
   * Jumps to the current PC address.
   */
  jumpToPC(): void {
    this.jumpToAddress(this.currentPC);
  }

  /**
   * Formats a number as hexadecimal with padding.
   *
   * @param value The number to format
   * @param padLength The length to pad to
   * @returns The formatted hexadecimal string
   */
  formatHex(value: number, padLength: number = 2): string {
    return value.toString(16).toUpperCase().padStart(padLength, '0');
  }
}
