import { Instruction, AssembledInstruction, OpCode } from './instruction';

/**
 * Class representing a program for the SimpleCPU.
 * A program is a sequence of instructions that can be loaded into the CPU's memory.
 */
export class Program {
  private _instructions: Instruction[];
  private _name: string;
  private _labels: Map<string, number>;

  /**
   * Creates a new program with the given name.
   *
   * @param name The name of the program
   */
  constructor(name: string = 'Untitled Program') {
    this._instructions = [];
    this._name = name;
    this._labels = new Map<string, number>();
  }

  /**
   * Gets the name of the program.
   */
  get name(): string {
    return this._name;
  }

  /**
   * Sets the name of the program.
   */
  set name(value: string) {
    this._name = value;
  }

  /**
   * Gets the number of instructions in the program.
   */
  get length(): number {
    return this._instructions.length;
  }

  /**
   * Gets the instructions in the program.
   */
  get instructions(): Instruction[] {
    return [...this._instructions]; // Return a copy to prevent direct modification
  }

  /**
   * Adds an instruction to the program.
   *
   * @param instruction The instruction to add
   * @returns The index of the added instruction
   */
  addInstruction(instruction: Instruction): number {
    this._instructions.push(instruction);
    return this._instructions.length - 1;
  }

  /**
   * Adds a label at the current position in the program.
   *
   * @param label The label to add
   * @throws Error if the label already exists
   */
  addLabel(label: string): void {
    if (this._labels.has(label)) {
      throw new Error(`Label '${label}' already exists in the program`);
    }
    this._labels.set(label, this._instructions.length);
  }

  /**
   * Gets the address of a label.
   *
   * @param label The label to get the address for
   * @returns The address of the label
   * @throws Error if the label does not exist
   */
  getLabelAddress(label: string): number {
    const address = this._labels.get(label);
    if (address === undefined) {
      throw new Error(`Label '${label}' does not exist in the program`);
    }
    return address;
  }

  /**
   * Checks if a label exists in the program.
   *
   * @param label The label to check
   * @returns True if the label exists, false otherwise
   */
  hasLabel(label: string): boolean {
    return this._labels.has(label);
  }

  /**
   * Gets all labels in the program.
   *
   * @returns A map of label names to addresses
   */
  getLabels(): Map<string, number> {
    return new Map(this._labels); // Return a copy to prevent direct modification
  }

  /**
   * Clears all instructions and labels from the program.
   */
  clear(): void {
    this._instructions = [];
    this._labels.clear();
  }

  /**
   * Assembles the program into an array of AssembledInstruction objects.
   *
   * @returns An array of assembled instructions
   */
  assemble(): AssembledInstruction[] {
    return this._instructions.map(instruction => {
      return new AssembledInstruction(
        instruction.opcode,
        instruction.operand1 ?? 0,
        instruction.operand2 ?? 0,
        instruction.operand3 ?? 0
      );
    });
  }

  /**
   * Creates a new program with some example instructions.
   * This is useful for testing and demonstration purposes.
   *
   * @returns A new program with example instructions
   */
  static createExample(): Program {
    const program = new Program('Example Program');

    // Add some example instructions

    // Load the value 42 into register R0
    program.addInstruction({
      opcode: OpCode.LOADI,
      operand1: 0,  // Register R0
      operand2: 42  // Value 42
    });

    // Load the value 10 into register R1
    program.addInstruction({
      opcode: OpCode.LOADI,
      operand1: 1,  // Register R1
      operand2: 10  // Value 10
    });

    // Add R0 and R1, store result in R2
    program.addInstruction({
      opcode: OpCode.ADD,
      operand1: 2,  // Register R2 (destination)
      operand2: 0,  // Register R0 (source 1)
      operand3: 1   // Register R1 (source 2)
    });

    // Store the value in R2 to memory address 100
    program.addInstruction({
      opcode: OpCode.STORE,
      operand1: 2,   // Register R2
      operand2: 100  // Memory address 100
    });

    // Halt the CPU
    program.addInstruction({
      opcode: OpCode.HALT
    });

    return program;
  }

  /**
   * Returns a string representation of the program.
   */
  toString(): string {
    let result = `Program: ${this._name}\n`;
    result += `Instructions: ${this._instructions.length}\n`;

    // Add labels
    result += 'Labels:\n';
    for (const [label, address] of this._labels.entries()) {
      result += `  ${label}: ${address}\n`;
    }

    // Add instructions
    result += 'Instructions:\n';
    for (let i = 0; i < this._instructions.length; i++) {
      const instruction = this._instructions[i];
      const opcodeName = OpCode[instruction.opcode];

      // Check if there's a label at this address
      let labelStr = '';
      for (const [label, address] of this._labels.entries()) {
        if (address === i) {
          labelStr = `${label}:`;
          break;
        }
      }

      // Format the instruction based on the number of operands
      let instructionStr = '';
      if (instruction.operand1 !== undefined) {
        if (instruction.operand2 !== undefined) {
          if (instruction.operand3 !== undefined) {
            instructionStr = `${opcodeName} ${instruction.operand1}, ${instruction.operand2}, ${instruction.operand3}`;
          } else {
            instructionStr = `${opcodeName} ${instruction.operand1}, ${instruction.operand2}`;
          }
        } else {
          instructionStr = `${opcodeName} ${instruction.operand1}`;
        }
      } else {
        instructionStr = opcodeName;
      }

      result += `  ${i.toString().padStart(3, '0')}: ${labelStr.padEnd(10, ' ')} ${instructionStr}\n`;
    }

    return result;
  }
}
