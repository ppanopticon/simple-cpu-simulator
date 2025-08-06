import { Register } from './register';
import { Memory } from './memory';
import { OpCode, AssembledInstruction } from './instruction';

/**
 * Enum representing the state of the CPU.
 */
export enum CpuState {
  READY,    // CPU is ready to execute instructions
  RUNNING,  // CPU is currently executing instructions
  HALTED,   // CPU has been halted by a HALT instruction
  ERROR     // CPU has encountered an error
}

/**
 * Enum representing the phases of the fetch-decode-execute cycle.
 */
export enum CpuPhase {
  FETCH,    // Fetching the instruction from memory
  DECODE,   // Decoding the instruction
  EXECUTE,  // Executing the instruction
  IDLE      // CPU is idle
}

/**
 * Class representing the SimpleCPU.
 */
export class CPU {
  // Special registers
  private _pc: Register;           // Program Counter
  private _ir: Register;           // Instruction Register
  private _flags: Register;        // Flags Register (bit 0: zero flag, bit 1: negative flag)

  // General purpose registers
  private _registers: Register[];

  // Memory
  private _memory: Memory;

  // CPU state
  private _state: CpuState;
  private _phase: CpuPhase;
  private _error: string | null;

  // Constants
  private static readonly NUM_REGISTERS = 8;
  private static readonly MEMORY_SIZE = 256;

  // Flag bit positions
  private static readonly ZERO_FLAG = 0;
  private static readonly NEGATIVE_FLAG = 1;

  /**
   * Creates a new CPU instance.
   */
  constructor() {
    // Initialize special registers
    this._pc = new Register('PC', 0);
    this._ir = new Register('IR', 0);
    this._flags = new Register('FLAGS', 0);

    // Initialize general purpose registers
    this._registers = [];
    for (let i = 0; i < CPU.NUM_REGISTERS; i++) {
      this._registers.push(new Register(`R${i}`, 0));
    }

    // Initialize memory
    this._memory = new Memory(CPU.MEMORY_SIZE);

    // Set initial state
    this._state = CpuState.READY;
    this._phase = CpuPhase.IDLE;
    this._error = null;
  }

  /**
   * Gets the program counter.
   */
  get pc(): Register {
    return this._pc;
  }

  /**
   * Gets the instruction register.
   */
  get ir(): Register {
    return this._ir;
  }

  /**
   * Gets the flags register.
   */
  get flags(): Register {
    return this._flags;
  }

  /**
   * Gets the general purpose registers.
   */
  get registers(): Register[] {
    return this._registers;
  }

  /**
   * Gets a specific general purpose register.
   *
   * @param index The index of the register to get
   * @returns The register at the specified index
   * @throws Error if the index is out of bounds
   */
  getRegister(index: number): Register {
    if (index < 0 || index >= CPU.NUM_REGISTERS) {
      throw new Error(`Register index out of bounds: ${index}. Valid range is 0 to ${CPU.NUM_REGISTERS - 1}`);
    }
    return this._registers[index];
  }

  /**
   * Gets the memory.
   */
  get memory(): Memory {
    return this._memory;
  }

  /**
   * Gets the current state of the CPU.
   */
  get state(): CpuState {
    return this._state;
  }

  /**
   * Gets the current phase of the CPU.
   */
  get phase(): CpuPhase {
    return this._phase;
  }

  /**
   * Gets the current error message, if any.
   */
  get error(): string | null {
    return this._error;
  }

  /**
   * Resets the CPU to its initial state.
   */
  reset(): void {
    // Reset special registers
    this._pc.reset();
    this._ir.reset();
    this._flags.reset();

    // Reset general purpose registers
    for (const register of this._registers) {
      register.reset();
    }

    // Reset memory
    this._memory.reset();

    // Reset state
    this._state = CpuState.READY;
    this._phase = CpuPhase.IDLE;
    this._error = null;
  }

  /**
   * Loads a program into memory starting at the specified address.
   *
   * @param program An array of assembled instructions
   * @param startAddress The address to start loading the program at (defaults to 0)
   */
  loadProgram(program: AssembledInstruction[], startAddress: number = 0): void {
    // Convert the program to an array of numeric values
    const values = program.map(instruction => instruction.value);

    // Load the values into memory
    this._memory.load(startAddress, values);

    // Reset the CPU state
    this.reset();

    // Set the program counter to the start address
    this._pc.value = startAddress;
  }

  /**
   * Sets the zero flag based on the given value.
   *
   * @param value The value to check
   */
  private setZeroFlag(value: number): void {
    if (value === 0) {
      // Set the zero flag (bit 0)
      this._flags.value |= (1 << CPU.ZERO_FLAG);
    } else {
      // Clear the zero flag (bit 0)
      this._flags.value &= ~(1 << CPU.ZERO_FLAG);
    }
  }

  /**
   * Sets the negative flag based on the given value.
   *
   * @param value The value to check
   */
  private setNegativeFlag(value: number): void {
    if (value < 0) {
      // Set the negative flag (bit 1)
      this._flags.value |= (1 << CPU.NEGATIVE_FLAG);
    } else {
      // Clear the negative flag (bit 1)
      this._flags.value &= ~(1 << CPU.NEGATIVE_FLAG);
    }
  }

  /**
   * Checks if the zero flag is set.
   *
   * @returns True if the zero flag is set, false otherwise
   */
  private isZeroFlagSet(): boolean {
    return (this._flags.value & (1 << CPU.ZERO_FLAG)) !== 0;
  }

  /**
   * Checks if the negative flag is set.
   *
   * @returns True if the negative flag is set, false otherwise
   */
  private isNegativeFlagSet(): boolean {
    return (this._flags.value & (1 << CPU.NEGATIVE_FLAG)) !== 0;
  }

  /**
   * Returns a string representation of the CPU state.
   */
  toString(): string {
    let result = 'CPU State:\n';

    // Add special registers
    result += `${this._pc.toString()}\n`;
    result += `${this._ir.toString()}\n`;
    result += `${this._flags.toString()} (Zero: ${this.isZeroFlagSet()}, Negative: ${this.isNegativeFlagSet()})\n`;

    // Add general purpose registers
    result += 'Registers:\n';
    for (const register of this._registers) {
      result += `  ${register.toString()}\n`;
    }

    // Add CPU state
    result += `State: ${CpuState[this._state]}\n`;
    result += `Phase: ${CpuPhase[this._phase]}\n`;

    // Add error if any
    if (this._error) {
      result += `Error: ${this._error}\n`;
    }

    return result;
  }
}
