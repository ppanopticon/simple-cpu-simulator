import { CPU, Program, OpCode } from './index';

/**
 * This file contains test code to demonstrate the CPU's execution capabilities.
 * It creates a simple program and runs it on the CPU.
 */

/**
 * Creates a simple countdown program that counts from 10 down to 0.
 *
 * @returns A program that counts from 10 down to 0
 */
function createCountdownProgram(): Program {
  const program = new Program('Countdown Program');

  // Load the value 10 into register R0
  program.addInstruction({
    opcode: OpCode.LOADI,
    operand1: 0,  // Register R0
    operand2: 10  // Value 10
  });

  // Initialize counter in R1
  program.addInstruction({
    opcode: OpCode.LOADI,
    operand1: 1,  // Register R1
    operand2: 0   // Value 0
  });

  // Initialize memory address in R2
  program.addInstruction({
    opcode: OpCode.LOADI,
    operand1: 2,  // Register R2
    operand2: 100 // Memory address 100
  });

  // Add a label for the loop
  program.addLabel('loop');

  // Store the current value in memory
  program.addInstruction({
    opcode: OpCode.STORE,
    operand1: 0,  // Register R0
    operand2: 2   // Register R2 (contains memory address)
  });

  // Increment memory address
  program.addInstruction({
    opcode: OpCode.INC,
    operand1: 2   // Register R2
  });

  // Increment counter
  program.addInstruction({
    opcode: OpCode.INC,
    operand1: 1   // Register R1
  });

  // Decrement value
  program.addInstruction({
    opcode: OpCode.DEC,
    operand1: 0   // Register R0
  });

  // Jump back to loop if R0 is not zero
  program.addInstruction({
    opcode: OpCode.JNZ,
    operand1: program.getLabelAddress('loop')
  });

  // Store the final counter value at address 200
  program.addInstruction({
    opcode: OpCode.LOADI,
    operand1: 2,  // Register R2
    operand2: 200 // Memory address 200
  });

  program.addInstruction({
    opcode: OpCode.STORE,
    operand1: 1,  // Register R1
    operand2: 2   // Register R2 (contains memory address)
  });

  // Halt the CPU
  program.addInstruction({
    opcode: OpCode.HALT
  });

  return program;
}

/**
 * Tests the CPU by running a countdown program.
 */
export async function testCPU(): Promise<void> {
  try {
    // Create a CPU
    const cpu = new CPU();

    // Create a countdown program
    const program = createCountdownProgram();
    console.log('Program created:');
    console.log(program.toString());

    // Load the program into the CPU
    cpu.loadProgram(program.assemble());
    console.log('Program loaded into CPU:');
    console.log(cpu.toString());

    // Subscribe to CPU state changes
    cpu.stateObservable.subscribe(state => {
      console.log(`CPU state changed: ${state}`);
    });

    // Subscribe to CPU phase changes
    cpu.phaseObservable.subscribe(phase => {
      console.log(`CPU phase changed: ${phase}`);
    });

    // Subscribe to program counter changes
    cpu.pcObservable.subscribe(pc => {
      console.log(`Program counter changed: ${pc}`);
    });

    // Subscribe to register changes
    cpu.registersObservable.subscribe(registers => {
      console.log('Registers changed:');
      for (const register of registers) {
        console.log(`  ${register.toString()}`);
      }
    });

    // Subscribe to memory changes
    cpu.memoryObservable.subscribe(change => {
      console.log(`Memory changed: [${change.address}] = ${change.value}`);
    });

    // Subscribe to error messages
    cpu.errorObservable.subscribe(error => {
      if (error) {
        console.error(`CPU error: ${error}`);
      }
    });

    // Set the execution speed (milliseconds per instruction cycle)
    cpu.speed = 500; // 500ms per instruction cycle (2 instructions per second)

    // Run the CPU
    console.log('Starting CPU execution...');
    await cpu.run();
    console.log('CPU execution completed.');

    // Print the final CPU state
    console.log('Final CPU state:');
    console.log(cpu.toString());

    // Print the memory contents
    console.log('Memory contents (addresses 100-110):');
    console.log(cpu.memory.dump(100, 11));

    console.log('Memory contents (address 200):');
    console.log(cpu.memory.dump(200, 1));

  } catch (error) {
    console.error('Error testing CPU:', error);
  }
}

/**
 * Tests the CPU's step function by stepping through a program.
 */
export function testCPUStep(): void {
  try {
    // Create a CPU
    const cpu = new CPU();

    // Create a countdown program
    const program = createCountdownProgram();
    console.log('Program created:');
    console.log(program.toString());

    // Load the program into the CPU
    cpu.loadProgram(program.assemble());
    console.log('Program loaded into CPU:');
    console.log(cpu.toString());

    // Step through the program
    console.log('Stepping through the program...');
    let step = 1;
    while (cpu.step()) {
      console.log(`Step ${step++}:`);
      console.log(cpu.toString());

      // Limit the number of steps to avoid infinite loops
      if (step > 100) {
        console.log('Maximum number of steps reached. Stopping.');
        break;
      }
    }

    console.log('Program execution completed.');
    console.log('Final CPU state:');
    console.log(cpu.toString());

    // Print the memory contents
    console.log('Memory contents (addresses 100-110):');
    console.log(cpu.memory.dump(100, 11));

    console.log('Memory contents (address 200):');
    console.log(cpu.memory.dump(200, 1));

  } catch (error) {
    console.error('Error testing CPU step:', error);
  }
}

// Uncomment to run the tests
// testCPU();
// testCPUStep();
