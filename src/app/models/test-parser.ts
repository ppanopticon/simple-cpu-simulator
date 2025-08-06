import { Program, ProgramParser, CPU } from './index';

/**
 * This file contains test code to demonstrate the ProgramParser's capabilities.
 * It creates a simple program using assembly code text and loads it into the CPU.
 */

// Example assembly code for a program that counts from 10 down to 0
const assemblyCode = `
; Simple countdown program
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
  HALT            ; Stop execution
`;

/**
 * Tests the ProgramParser by parsing the example assembly code and loading it into a CPU.
 */
export function testProgramParser(): void {
  try {
    // Parse the assembly code into a Program object
    const program = ProgramParser.parseProgram(assemblyCode, 'Countdown Program');

    // Alternatively, use the static method added to the Program class
    // const program = (Program as any).fromAssemblyCode(assemblyCode, 'Countdown Program');

    console.log('Program parsed successfully:');
    console.log(program.toString());

    // Create a CPU and load the program
    const cpu = new CPU();
    cpu.loadProgram(program.assemble());

    console.log('CPU state after loading the program:');
    console.log(cpu.toString());

    // The program is now loaded and ready to execute
    // Execution logic would be implemented in the CPU class

  } catch (error: any) {
    console.error('Error parsing program:', error.message);
  }
}

// Uncomment to run the test
// testProgramParser();
