import { Component, Input, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CpuService } from '../../services/cpu';

@Component({
  selector: 'app-program-editor',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './program-editor.html',
  styleUrl: './program-editor.css'
})
export class ProgramEditorComponent implements OnInit {
  @Input() cpuService!: CpuService;

  programCode: string = '';
  errorMessage: string = '';
  successMessage: string = '';

  // Example program for users to start with
  exampleProgram: string = `; Simple countdown program
; Counts from 10 down to 0 and stores the result in memory

start:
  LOADI R0, 10    ; Load the value 10 into register R0
  LOADI R1, 0     ; Initialize counter in R1
  LOADI R2, 100   ; Memory address to store the result

loop:
  STORE R0, R2    ; Store the current value in memory
  INC R2          ; Increment memory address
  INC R1          ; Increment counter
  DEC R0          ; Decrement value
  JNZ loop        ; If R0 is not zero, jump back to loop

  STORE R1, 200   ; Store the final counter value at address 200
  HALT            ; Stop execution`;

  constructor() {}

  ngOnInit(): void {
    // Initialize with example program
    this.programCode = this.exampleProgram;
  }

  /**
   * Loads the current program code into the CPU.
   */
  loadProgram(): void {
    this.clearMessages();

    try {
      this.cpuService.loadProgramFromAssemblyCode(this.programCode);
      this.successMessage = 'Program loaded successfully!';
    } catch (error) {
      this.errorMessage = `Error loading program: ${error instanceof Error ? error.message : String(error)}`;
    }
  }

  /**
   * Loads the example program into the editor.
   */
  loadExampleProgram(): void {
    this.programCode = this.exampleProgram;
    this.clearMessages();
  }

  /**
   * Clears the program editor.
   */
  clearEditor(): void {
    this.programCode = '';
    this.clearMessages();
  }

  /**
   * Clears success and error messages.
   */
  private clearMessages(): void {
    this.errorMessage = '';
    this.successMessage = '';
  }
}
