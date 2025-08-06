# InformatiklaborSimpleCpu - SimpleCPU Simulator

This project was generated using [Angular CLI](https://github.com/angular/angular-cli) version 20.1.4.

## Project Overview

This is a TypeScript/Angular application for simulating a simple CPU (SimpleCPU or SCPU) for educational purposes. The simulator visualizes the components of a CPU (program counter, registers, memory, phases of the fetch-decode-execute cycle, etc.) and allows programming using a simple assembly language.

### Model Classes

The following model classes have been implemented:

- **Register** - Represents a CPU register that can hold a numeric value
- **Memory** - Represents the CPU's memory for storing instructions and data
- **Instruction** - Defines the instruction set for the SimpleCPU
- **CPU** - Represents the CPU with its components (PC, registers, memory, etc.)
- **Program** - Represents a sequence of instructions that can be loaded into the CPU

### Instruction Set

The SimpleCPU supports the following instruction categories:

- **Data Movement Instructions**: LOAD, STORE, LOADI, MOV
- **Arithmetic Instructions**: ADD, SUB, MUL, DIV, INC, DEC
- **Logical Instructions**: AND, OR, XOR, NOT
- **Control Flow Instructions**: JMP, JZ, JNZ, JGT, JLT
- **Special Instructions**: NOP, HALT

### Assembly Language

The SimpleCPU simulator includes a parser that can load programs from assembly code text. The assembly language syntax is as follows:

- **Instructions**: Instructions follow the format specified in the instruction set. For example, `ADD R0, R1, R2` adds the values in registers R1 and R2 and stores the result in register R0.
- **Labels**: Labels are defined with a colon (e.g., `loop:`) and can be used as targets for jump instructions (e.g., `JMP loop`).
- **Comments**: Comments start with a semicolon (e.g., `; This is a comment`) and continue to the end of the line.
- **Whitespace**: Whitespace (spaces, tabs) is ignored except as a separator between tokens.
- **Registers**: Registers are specified as R0 through R7 (e.g., `R0`, `R1`, etc.).
- **Numbers**: Numbers are specified as decimal integers (e.g., `10`, `42`, etc.).

#### Example Assembly Code

```assembly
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
```

#### Using the Program Parser

The SimpleCPU simulator includes a `ProgramParser` class that can parse assembly code text into a `Program` object. Here's how to use it:

```typescript
import { ProgramParser, CPU } from './models';

// Parse assembly code into a Program object
const program = ProgramParser.parseProgram(assemblyCode, 'My Program');

// Alternatively, use the static method added to the Program class
// const program = (Program as any).fromAssemblyCode(assemblyCode, 'My Program');

// Create a CPU and load the program
const cpu = new CPU();
cpu.loadProgram(program.assemble());

// The program is now loaded and ready to execute
```

## Development server

To start a local development server, run:

```bash
ng serve
```

Once the server is running, open your browser and navigate to `http://localhost:4200/`. The application will automatically reload whenever you modify any of the source files.

## Code scaffolding

Angular CLI includes powerful code scaffolding tools. To generate a new component, run:

```bash
ng generate component component-name
```

For a complete list of available schematics (such as `components`, `directives`, or `pipes`), run:

```bash
ng generate --help
```

## Building

To build the project run:

```bash
ng build
```

This will compile your project and store the build artifacts in the `dist/` directory. By default, the production build optimizes your application for performance and speed.

## Running unit tests

To execute unit tests with the [Karma](https://karma-runner.github.io) test runner, use the following command:

```bash
ng test
```

## Running end-to-end tests

For end-to-end (e2e) testing, run:

```bash
ng e2e
```

Angular CLI does not come with an end-to-end testing framework by default. You can choose one that suits your needs.

## Additional Resources

For more information on using the Angular CLI, including detailed command references, visit the [Angular CLI Overview and Command Reference](https://angular.dev/tools/cli) page.
