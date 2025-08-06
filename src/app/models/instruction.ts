/**
 * Enum representing the opcodes for the SimpleCPU instruction set.
 */
export enum OpCode {
  // Data movement instructions
  LOAD = 0,    // Load value from memory to register
  STORE = 1,   // Store value from register to memory
  LOADI = 2,   // Load immediate value to register
  MOV = 3,     // Move value from one register to another

  // Arithmetic instructions
  ADD = 10,    // Add
  SUB = 11,    // Subtract
  INC = 14,    // Increment register
  DEC = 15,    // Decrement register

  // Logical instructions
  AND = 20,    // Logical AND
  OR = 21,     // Logical OR
  XOR = 22,    // Logical XOR
  NOT = 23,    // Logical NOT

  // Comparison instructions
  CMP = 25,    // Compare registers
  CMPI = 26,   // Compare register with immediate value

  // Control flow instructions
  JMP = 30,    // Unconditional jump
  JZ = 31,     // Jump if zero
  JNZ = 32,    // Jump if not zero
  JGT = 33,    // Jump if greater than
  JLT = 34,    // Jump if less than

  // Special instructions
  NOP = 40,    // No operation
  HALT = 41,   // Halt execution
}

/**
 * Interface representing an instruction for the SimpleCPU.
 */
export interface Instruction {
  /**
   * The opcode of the instruction.
   */
  opcode: OpCode;

  /**
   * The first operand of the instruction.
   * Depending on the instruction, this could be a register index, memory address, or immediate value.
   */
  operand1?: number;

  /**
   * The second operand of the instruction.
   * Depending on the instruction, this could be a register index, memory address, or immediate value.
   */
  operand2?: number;

  /**
   * The third operand of the instruction.
   * Depending on the instruction, this could be a register index, memory address, or immediate value.
   */
  operand3?: number;
}

/**
 * Class representing an assembled instruction for the SimpleCPU.
 * This is the binary representation of an instruction that can be stored in memory.
 */
export class AssembledInstruction {
  private _value: number;

  /**
   * Creates a new assembled instruction.
   *
   * @param opcode The opcode of the instruction
   * @param operand1 The first operand of the instruction (optional)
   * @param operand2 The second operand of the instruction (optional)
   * @param operand3 The third operand of the instruction (optional)
   */
  constructor(
    opcode: OpCode,
    operand1: number = 0,
    operand2: number = 0,
    operand3: number = 0
  ) {
    // Encode the instruction as a 32-bit integer
    // Format: 8 bits opcode, 8 bits operand1, 8 bits operand2, 8 bits operand3
    this._value = (opcode & 0xFF) << 24 | (operand1 & 0xFF) << 16 | (operand2 & 0xFF) << 8 | (operand3 & 0xFF);
  }

  /**
   * Gets the numeric value of the assembled instruction.
   */
  get value(): number {
    return this._value;
  }

  /**
   * Setter for the value.
   *
   * @param value
   * @private
   */
  private set value(value: number) {
    this._value = value;
  }


  /**
   * Gets the opcode of the instruction.
   */
  get opcode(): OpCode {
    return (this._value >> 24) & 0xFF;
  }

  /**
   * Gets the first operand of the instruction.
   */
  get operand1(): number {
    return (this._value >> 16) & 0xFF;
  }

  /**
   * Gets the second operand of the instruction.
   */
  get operand2(): number {
    return (this._value >> 8) & 0xFF;
  }

  /**
   * Gets the third operand of the instruction.
   */
  get operand3(): number {
    return this._value & 0xFF;
  }

  /**
   * Creates an AssembledInstruction from a numeric value.
   *
   * @param value The numeric value representing the instruction
   * @returns A new AssembledInstruction
   */
  static fromValue(value: number): AssembledInstruction {
    const instruction = new AssembledInstruction(0);
    instruction._value = value;
    return instruction;
  }

  /**
   * Returns a string representation of the instruction.
   */
  toString(): string {
    const opcodeName = OpCode[this.opcode];
    return `${opcodeName} ${this.operand1}, ${this.operand2}, ${this.operand3}`;
  }
}

/**
 * Utility class for working with instructions.
 */
export class InstructionUtil {
  /**
   * Gets the number of operands required for a given opcode.
   *
   * @param opcode The opcode to check
   * @returns The number of operands required
   */
  static getOperandCount(opcode: OpCode): number {
    switch (opcode) {
      case OpCode.INC:
      case OpCode.DEC:
      case OpCode.NOT:
      case OpCode.JMP:
      case OpCode.JZ:
      case OpCode.JNZ:
      case OpCode.JGT:
      case OpCode.JLT:
        return 1;

      case OpCode.LOADI:
      case OpCode.MOV:
      case OpCode.LOAD:
      case OpCode.STORE:
      case OpCode.CMP:
      case OpCode.CMPI:
        return 2;

      case OpCode.ADD:
      case OpCode.SUB:
      case OpCode.AND:
      case OpCode.OR:
      case OpCode.XOR:
        return 3;

      default:
        return 0;
    }
  }

  /**
   * Gets a description of the instruction format for a given opcode.
   *
   * @param opcode The opcode to get the description for
   * @returns A string describing the instruction format
   */
  static getInstructionFormat(opcode: OpCode): string {
    switch (opcode) {
      case OpCode.NOP:
        return "NOP";
      case OpCode.HALT:
        return "HALT";

      case OpCode.INC:
        return "INC Rx";
      case OpCode.DEC:
        return "DEC Rx";
      case OpCode.NOT:
        return "NOT Rx";

      case OpCode.JMP:
        return "JMP addr";
      case OpCode.JZ:
        return "JZ addr";
      case OpCode.JNZ:
        return "JNZ addr";
      case OpCode.JGT:
        return "JGT addr";
      case OpCode.JLT:
        return "JLT addr";

      case OpCode.LOADI:
        return "LOADI Rx, value";
      case OpCode.MOV:
        return "MOV Rx, Ry";
      case OpCode.LOAD:
        return "LOAD Rx, addr";
      case OpCode.STORE:
        return "STORE Rx, addr";
      case OpCode.CMP:
        return "CMP Rx, Ry";
      case OpCode.CMPI:
        return "CMPI Rx, value";

      case OpCode.ADD:
        return "ADD Rx, Ry, Rz";
      case OpCode.SUB:
        return "SUB Rx, Ry, Rz";
      case OpCode.AND:
        return "AND Rx, Ry, Rz";
      case OpCode.OR:
        return "OR Rx, Ry, Rz";
      case OpCode.XOR:
        return "XOR Rx, Ry, Rz";

      default:
        return "Unknown instruction";
    }
  }
}
