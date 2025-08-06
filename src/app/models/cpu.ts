import { Register } from './register';
import { Memory } from './memory';
import { OpCode, AssembledInstruction } from './instruction';
import { Observable, Subject, BehaviorSubject } from 'rxjs';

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

  // Execution control
  private _running: boolean = false;
  private _speed: number = 100; // ms between instruction cycles
  private _executionTimer: any = null;

  // Observables for UI updates
  private _stateSubject: BehaviorSubject<CpuState>;
  private _phaseSubject: BehaviorSubject<CpuPhase>;
  private _pcSubject: BehaviorSubject<number>;
  private _registersSubject: BehaviorSubject<Register[]>;
  private _memorySubject: Subject<{address: number, value: number}>;
  private _errorSubject: Subject<string | null>;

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

    // Initialize observables
    this._stateSubject = new BehaviorSubject<CpuState>(this._state);
    this._phaseSubject = new BehaviorSubject<CpuPhase>(this._phase);
    this._pcSubject = new BehaviorSubject<number>(this._pc.value);
    this._registersSubject = new BehaviorSubject<Register[]>([...this._registers]);
    this._memorySubject = new Subject<{address: number, value: number}>();
    this._errorSubject = new Subject<string | null>();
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
   * Sets the current state of the CPU and notifies observers.
   */
  private setState(state: CpuState): void {
    this._state = state;
    this._stateSubject.next(state);
  }

  /**
   * Gets the current phase of the CPU.
   */
  get phase(): CpuPhase {
    return this._phase;
  }

  /**
   * Sets the current phase of the CPU and notifies observers.
   */
  private setPhase(phase: CpuPhase): void {
    this._phase = phase;
    this._phaseSubject.next(phase);
  }

  /**
   * Gets the current error message, if any.
   */
  get error(): string | null {
    return this._error;
  }

  /**
   * Sets the current error message and notifies observers.
   */
  private setError(error: string | null): void {
    this._error = error;
    this._errorSubject.next(error);
  }

  /**
   * Updates the program counter value and notifies observers.
   *
   * @param value The new program counter value
   */
  private updatePC(value: number): void {
    this._pc.value = value;
    this._pcSubject.next(value);
  }

  /**
   * Updates a memory location and notifies observers.
   *
   * @param address The memory address to update
   * @param value The new value
   */
  private updateMemory(address: number, value: number): void {
    this._memory.write(address, value);
    this._memorySubject.next({ address, value });
  }

  /**
   * Updates the registers and notifies observers.
   */
  private updateRegisters(): void {
    this._registersSubject.next([...this._registers]);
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
    this.setState(CpuState.READY);
    this.setPhase(CpuPhase.IDLE);
    this.setError(null);

    // Reset execution control
    this._running = false;
    if (this._executionTimer) {
      clearTimeout(this._executionTimer);
      this._executionTimer = null;
    }

    // Notify observers of changes
    this._pcSubject.next(this._pc.value);
    this.updateRegisters();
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
    this.updatePC(startAddress);

    // Notify observers of memory changes
    for (let i = 0; i < values.length; i++) {
      this._memorySubject.next({ address: startAddress + i, value: values[i] });
    }
  }

  /**
   * Fetches the next instruction from memory.
   * This is the first phase of the fetch-decode-execute cycle.
   */
  private fetch(): void {
    // Set the phase to FETCH
    this.setPhase(CpuPhase.FETCH);

    try {
      // Read the instruction from memory at the address pointed to by the program counter
      const instructionValue = this._memory.read(this._pc.value);

      // Store the instruction in the instruction register
      this._ir.value = instructionValue;

      // Increment the program counter
      this.updatePC(this._pc.value + 1);
    } catch (error) {
      // Handle any errors (e.g., memory access out of bounds)
      this.setError(`Fetch error: ${error.message}`);
      this.setState(CpuState.ERROR);
    }
  }

  /**
   * Decodes the instruction in the instruction register.
   * This is the second phase of the fetch-decode-execute cycle.
   *
   * @returns The decoded instruction
   */
  private decode(): AssembledInstruction {
    // Set the phase to DECODE
    this.setPhase(CpuPhase.DECODE);

    try {
      // Create an AssembledInstruction from the value in the instruction register
      const instruction = AssembledInstruction.fromValue(this._ir.value);
      return instruction;
    } catch (error) {
      // Handle any errors (e.g., invalid instruction)
      this.setError(`Decode error: ${error.message}`);
      this.setState(CpuState.ERROR);
      return new AssembledInstruction(OpCode.NOP); // Return a NOP instruction as a fallback
    }
  }

  /**
   * Executes the given instruction.
   * This is the third phase of the fetch-decode-execute cycle.
   *
   * @param instruction The instruction to execute
   */
  private execute(instruction: AssembledInstruction): void {
    // Set the phase to EXECUTE
    this.setPhase(CpuPhase.EXECUTE);

    try {
      // Execute the instruction based on its opcode
      switch (instruction.opcode) {
        // Data movement instructions
        case OpCode.LOAD:
          this.executeLoad(instruction);
          break;
        case OpCode.STORE:
          this.executeStore(instruction);
          break;
        case OpCode.LOADI:
          this.executeLoadImmediate(instruction);
          break;
        case OpCode.MOV:
          this.executeMove(instruction);
          break;

        // Arithmetic instructions
        case OpCode.ADD:
          this.executeAdd(instruction);
          break;
        case OpCode.SUB:
          this.executeSubtract(instruction);
          break;
        case OpCode.MUL:
          this.executeMultiply(instruction);
          break;
        case OpCode.DIV:
          this.executeDivide(instruction);
          break;
        case OpCode.INC:
          this.executeIncrement(instruction);
          break;
        case OpCode.DEC:
          this.executeDecrement(instruction);
          break;

        // Logical instructions
        case OpCode.AND:
          this.executeAnd(instruction);
          break;
        case OpCode.OR:
          this.executeOr(instruction);
          break;
        case OpCode.XOR:
          this.executeXor(instruction);
          break;
        case OpCode.NOT:
          this.executeNot(instruction);
          break;

        // Control flow instructions
        case OpCode.JMP:
          this.executeJump(instruction);
          break;
        case OpCode.JZ:
          this.executeJumpIfZero(instruction);
          break;
        case OpCode.JNZ:
          this.executeJumpIfNotZero(instruction);
          break;
        case OpCode.JGT:
          this.executeJumpIfGreaterThan(instruction);
          break;
        case OpCode.JLT:
          this.executeJumpIfLessThan(instruction);
          break;

        // Special instructions
        case OpCode.NOP:
          // No operation, do nothing
          break;
        case OpCode.HALT:
          this.executeHalt();
          break;

        default:
          throw new Error(`Unknown opcode: ${instruction.opcode}`);
      }

      // Notify observers of register changes
      this.updateRegisters();
    } catch (error) {
      // Handle any errors during execution
      this.setError(`Execute error: ${error.message}`);
      this.setState(CpuState.ERROR);
    }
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
   * Executes a single instruction cycle (fetch-decode-execute).
   *
   * @returns True if the CPU should continue executing, false if it should stop
   */
  private executeCycle(): boolean {
    // Check if the CPU is in a state where it can execute instructions
    if (this._state !== CpuState.RUNNING) {
      return false;
    }

    // Fetch the next instruction
    this.fetch();

    // If an error occurred during fetch, stop execution
    if (this._state === CpuState.ERROR) {
      return false;
    }

    // Decode the instruction
    const instruction = this.decode();

    // If an error occurred during decode, stop execution
    if (this._state === CpuState.ERROR) {
      return false;
    }

    // Execute the instruction
    this.execute(instruction);

    // If the CPU is halted or an error occurred during execution, stop execution
    return this._state === CpuState.RUNNING;
  }

  /**
   * Executes the LOAD instruction.
   * Loads a value from memory into a register.
   *
   * @param instruction The instruction to execute
   */
  private executeLoad(instruction: AssembledInstruction): void {
    const registerIndex = instruction.operand1;
    const memoryAddress = instruction.operand2;

    // Read the value from memory
    const value = this._memory.read(memoryAddress);

    // Store the value in the register
    this.getRegister(registerIndex).value = value;

    // Set flags based on the value
    this.setZeroFlag(value);
    this.setNegativeFlag(value);
  }

  /**
   * Executes the STORE instruction.
   * Stores a value from a register into memory.
   *
   * @param instruction The instruction to execute
   */
  private executeStore(instruction: AssembledInstruction): void {
    const registerIndex = instruction.operand1;
    const memoryAddress = instruction.operand2;

    // Read the value from the register
    const value = this.getRegister(registerIndex).value;

    // Store the value in memory
    this.updateMemory(memoryAddress, value);
  }

  /**
   * Executes the LOADI instruction.
   * Loads an immediate value into a register.
   *
   * @param instruction The instruction to execute
   */
  private executeLoadImmediate(instruction: AssembledInstruction): void {
    const registerIndex = instruction.operand1;
    const value = instruction.operand2;

    // Store the value in the register
    this.getRegister(registerIndex).value = value;

    // Set flags based on the value
    this.setZeroFlag(value);
    this.setNegativeFlag(value);
  }

  /**
   * Executes the MOV instruction.
   * Moves a value from one register to another.
   *
   * @param instruction The instruction to execute
   */
  private executeMove(instruction: AssembledInstruction): void {
    const destRegisterIndex = instruction.operand1;
    const srcRegisterIndex = instruction.operand2;

    // Read the value from the source register
    const value = this.getRegister(srcRegisterIndex).value;

    // Store the value in the destination register
    this.getRegister(destRegisterIndex).value = value;

    // Set flags based on the value
    this.setZeroFlag(value);
    this.setNegativeFlag(value);
  }

  /**
   * Executes the ADD instruction.
   * Adds the values in two registers and stores the result in a third register.
   *
   * @param instruction The instruction to execute
   */
  private executeAdd(instruction: AssembledInstruction): void {
    const destRegisterIndex = instruction.operand1;
    const src1RegisterIndex = instruction.operand2;
    const src2RegisterIndex = instruction.operand3;

    // Read the values from the source registers
    const value1 = this.getRegister(src1RegisterIndex).value;
    const value2 = this.getRegister(src2RegisterIndex).value;

    // Perform the addition
    const result = value1 + value2;

    // Store the result in the destination register
    this.getRegister(destRegisterIndex).value = result;

    // Set flags based on the result
    this.setZeroFlag(result);
    this.setNegativeFlag(result);
  }

  /**
   * Executes the SUB instruction.
   * Subtracts the value in the third register from the value in the second register
   * and stores the result in the first register.
   *
   * @param instruction The instruction to execute
   */
  private executeSubtract(instruction: AssembledInstruction): void {
    const destRegisterIndex = instruction.operand1;
    const src1RegisterIndex = instruction.operand2;
    const src2RegisterIndex = instruction.operand3;

    // Read the values from the source registers
    const value1 = this.getRegister(src1RegisterIndex).value;
    const value2 = this.getRegister(src2RegisterIndex).value;

    // Perform the subtraction
    const result = value1 - value2;

    // Store the result in the destination register
    this.getRegister(destRegisterIndex).value = result;

    // Set flags based on the result
    this.setZeroFlag(result);
    this.setNegativeFlag(result);
  }

  /**
   * Executes the MUL instruction.
   * Multiplies the values in two registers and stores the result in a third register.
   *
   * @param instruction The instruction to execute
   */
  private executeMultiply(instruction: AssembledInstruction): void {
    const destRegisterIndex = instruction.operand1;
    const src1RegisterIndex = instruction.operand2;
    const src2RegisterIndex = instruction.operand3;

    // Read the values from the source registers
    const value1 = this.getRegister(src1RegisterIndex).value;
    const value2 = this.getRegister(src2RegisterIndex).value;

    // Perform the multiplication
    const result = value1 * value2;

    // Store the result in the destination register
    this.getRegister(destRegisterIndex).value = result;

    // Set flags based on the result
    this.setZeroFlag(result);
    this.setNegativeFlag(result);
  }

  /**
   * Executes the DIV instruction.
   * Divides the value in the second register by the value in the third register
   * and stores the result in the first register.
   *
   * @param instruction The instruction to execute
   */
  private executeDivide(instruction: AssembledInstruction): void {
    const destRegisterIndex = instruction.operand1;
    const src1RegisterIndex = instruction.operand2;
    const src2RegisterIndex = instruction.operand3;

    // Read the values from the source registers
    const value1 = this.getRegister(src1RegisterIndex).value;
    const value2 = this.getRegister(src2RegisterIndex).value;

    // Check for division by zero
    if (value2 === 0) {
      throw new Error('Division by zero');
    }

    // Perform the division
    const result = Math.floor(value1 / value2); // Integer division

    // Store the result in the destination register
    this.getRegister(destRegisterIndex).value = result;

    // Set flags based on the result
    this.setZeroFlag(result);
    this.setNegativeFlag(result);
  }

  /**
   * Executes the INC instruction.
   * Increments the value in a register.
   *
   * @param instruction The instruction to execute
   */
  private executeIncrement(instruction: AssembledInstruction): void {
    const registerIndex = instruction.operand1;

    // Get the register
    const register = this.getRegister(registerIndex);

    // Increment the value
    register.increment();

    // Set flags based on the new value
    this.setZeroFlag(register.value);
    this.setNegativeFlag(register.value);
  }

  /**
   * Executes the DEC instruction.
   * Decrements the value in a register.
   *
   * @param instruction The instruction to execute
   */
  private executeDecrement(instruction: AssembledInstruction): void {
    const registerIndex = instruction.operand1;

    // Get the register
    const register = this.getRegister(registerIndex);

    // Decrement the value
    register.decrement();

    // Set flags based on the new value
    this.setZeroFlag(register.value);
    this.setNegativeFlag(register.value);
  }

  /**
   * Executes the AND instruction.
   * Performs a bitwise AND on the values in two registers and stores the result in a third register.
   *
   * @param instruction The instruction to execute
   */
  private executeAnd(instruction: AssembledInstruction): void {
    const destRegisterIndex = instruction.operand1;
    const src1RegisterIndex = instruction.operand2;
    const src2RegisterIndex = instruction.operand3;

    // Read the values from the source registers
    const value1 = this.getRegister(src1RegisterIndex).value;
    const value2 = this.getRegister(src2RegisterIndex).value;

    // Perform the bitwise AND
    const result = value1 & value2;

    // Store the result in the destination register
    this.getRegister(destRegisterIndex).value = result;

    // Set flags based on the result
    this.setZeroFlag(result);
    this.setNegativeFlag(result);
  }

  /**
   * Executes the OR instruction.
   * Performs a bitwise OR on the values in two registers and stores the result in a third register.
   *
   * @param instruction The instruction to execute
   */
  private executeOr(instruction: AssembledInstruction): void {
    const destRegisterIndex = instruction.operand1;
    const src1RegisterIndex = instruction.operand2;
    const src2RegisterIndex = instruction.operand3;

    // Read the values from the source registers
    const value1 = this.getRegister(src1RegisterIndex).value;
    const value2 = this.getRegister(src2RegisterIndex).value;

    // Perform the bitwise OR
    const result = value1 | value2;

    // Store the result in the destination register
    this.getRegister(destRegisterIndex).value = result;

    // Set flags based on the result
    this.setZeroFlag(result);
    this.setNegativeFlag(result);
  }

  /**
   * Executes the XOR instruction.
   * Performs a bitwise XOR on the values in two registers and stores the result in a third register.
   *
   * @param instruction The instruction to execute
   */
  private executeXor(instruction: AssembledInstruction): void {
    const destRegisterIndex = instruction.operand1;
    const src1RegisterIndex = instruction.operand2;
    const src2RegisterIndex = instruction.operand3;

    // Read the values from the source registers
    const value1 = this.getRegister(src1RegisterIndex).value;
    const value2 = this.getRegister(src2RegisterIndex).value;

    // Perform the bitwise XOR
    const result = value1 ^ value2;

    // Store the result in the destination register
    this.getRegister(destRegisterIndex).value = result;

    // Set flags based on the result
    this.setZeroFlag(result);
    this.setNegativeFlag(result);
  }

  /**
   * Executes the NOT instruction.
   * Performs a bitwise NOT on the value in a register.
   *
   * @param instruction The instruction to execute
   */
  private executeNot(instruction: AssembledInstruction): void {
    const registerIndex = instruction.operand1;

    // Read the value from the register
    const value = this.getRegister(registerIndex).value;

    // Perform the bitwise NOT
    const result = ~value;

    // Store the result in the register
    this.getRegister(registerIndex).value = result;

    // Set flags based on the result
    this.setZeroFlag(result);
    this.setNegativeFlag(result);
  }

  /**
   * Executes the JMP instruction.
   * Jumps to the specified address.
   *
   * @param instruction The instruction to execute
   */
  private executeJump(instruction: AssembledInstruction): void {
    const address = instruction.operand1;

    // Set the program counter to the jump address
    this.updatePC(address);
  }

  /**
   * Executes the JZ instruction.
   * Jumps to the specified address if the zero flag is set.
   *
   * @param instruction The instruction to execute
   */
  private executeJumpIfZero(instruction: AssembledInstruction): void {
    const address = instruction.operand1;

    // Check if the zero flag is set
    if (this.isZeroFlagSet()) {
      // Set the program counter to the jump address
      this.updatePC(address);
    }
  }

  /**
   * Executes the JNZ instruction.
   * Jumps to the specified address if the zero flag is not set.
   *
   * @param instruction The instruction to execute
   */
  private executeJumpIfNotZero(instruction: AssembledInstruction): void {
    const address = instruction.operand1;

    // Check if the zero flag is not set
    if (!this.isZeroFlagSet()) {
      // Set the program counter to the jump address
      this.updatePC(address);
    }
  }

  /**
   * Executes the JGT instruction.
   * Jumps to the specified address if the negative flag is not set and the zero flag is not set.
   *
   * @param instruction The instruction to execute
   */
  private executeJumpIfGreaterThan(instruction: AssembledInstruction): void {
    const address = instruction.operand1;

    // Check if the negative flag is not set and the zero flag is not set
    if (!this.isNegativeFlagSet() && !this.isZeroFlagSet()) {
      // Set the program counter to the jump address
      this.updatePC(address);
    }
  }

  /**
   * Executes the JLT instruction.
   * Jumps to the specified address if the negative flag is set.
   *
   * @param instruction The instruction to execute
   */
  private executeJumpIfLessThan(instruction: AssembledInstruction): void {
    const address = instruction.operand1;

    // Check if the negative flag is set
    if (this.isNegativeFlagSet()) {
      // Set the program counter to the jump address
      this.updatePC(address);
    }
  }

  /**
   * Executes the HALT instruction.
   * Halts the CPU.
   */
  private executeHalt(): void {
    // Set the CPU state to HALTED
    this.setState(CpuState.HALTED);
  }

  /**
   * Starts the CPU execution.
   * The CPU will execute instructions asynchronously at the configured speed.
   *
   * @returns A promise that resolves when the CPU stops executing
   */
  async run(): Promise<void> {
    // Check if the CPU is already running
    if (this._running) {
      return;
    }

    // Set the CPU state to RUNNING
    this.setState(CpuState.RUNNING);
    this._running = true;

    // Execute instructions asynchronously
    return new Promise<void>((resolve) => {
      const executeNext = () => {
        // Execute a single instruction cycle
        const shouldContinue = this.executeCycle();

        // If the CPU should continue executing, schedule the next cycle
        if (shouldContinue) {
          this._executionTimer = setTimeout(executeNext, this._speed);
        } else {
          // CPU has stopped executing
          this._running = false;
          this._executionTimer = null;
          resolve();
        }
      };

      // Start the execution
      executeNext();
    });
  }

  /**
   * Pauses the CPU execution.
   * The CPU will stop executing instructions but will retain its current state.
   */
  pause(): void {
    // Check if the CPU is running
    if (!this._running) {
      return;
    }

    // Set the CPU state to READY
    this.setState(CpuState.READY);
    this._running = false;

    // Cancel the next execution cycle
    if (this._executionTimer) {
      clearTimeout(this._executionTimer);
      this._executionTimer = null;
    }
  }

  /**
   * Resumes the CPU execution after a pause.
   *
   * @returns A promise that resolves when the CPU stops executing
   */
  async resume(): Promise<void> {
    // Check if the CPU is already running or is in an error state or halted
    if (this._running || this._state === CpuState.ERROR || this._state === CpuState.HALTED) {
      return;
    }

    // Run the CPU
    return this.run();
  }

  /**
   * Stops the CPU execution and resets its state.
   */
  stop(): void {
    // Pause the CPU
    this.pause();

    // Reset the CPU state
    this.reset();
  }

  /**
   * Executes a single instruction cycle and then pauses.
   * This is useful for stepping through a program.
   *
   * @returns True if the CPU executed an instruction, false if it was already stopped
   */
  step(): boolean {
    // Check if the CPU is in a state where it can execute instructions
    if (this._state === CpuState.ERROR || this._state === CpuState.HALTED) {
      return false;
    }

    // Set the CPU state to RUNNING temporarily
    const previousState = this._state;
    this.setState(CpuState.RUNNING);

    // Execute a single instruction cycle
    const result = this.executeCycle();

    // If the CPU didn't halt or encounter an error, set it back to the previous state
    if (this._state === CpuState.RUNNING) {
      this.setState(previousState);
    }

    return result;
  }

  /**
   * Gets an observable of the CPU state.
   */
  get stateObservable(): Observable<CpuState> {
    return this._stateSubject.asObservable();
  }

  /**
   * Gets an observable of the CPU phase.
   */
  get phaseObservable(): Observable<CpuPhase> {
    return this._phaseSubject.asObservable();
  }

  /**
   * Gets an observable of the program counter value.
   */
  get pcObservable(): Observable<number> {
    return this._pcSubject.asObservable();
  }

  /**
   * Gets an observable of the registers.
   */
  get registersObservable(): Observable<Register[]> {
    return this._registersSubject.asObservable();
  }

  /**
   * Gets an observable of memory changes.
   */
  get memoryObservable(): Observable<{address: number, value: number}> {
    return this._memorySubject.asObservable();
  }

  /**
   * Gets an observable of error messages.
   */
  get errorObservable(): Observable<string | null> {
    return this._errorSubject.asObservable();
  }

  /**
   * Gets the current execution speed in milliseconds per instruction cycle.
   */
  get speed(): number {
    return this._speed;
  }

  /**
   * Sets the execution speed in milliseconds per instruction cycle.
   * Lower values result in faster execution.
   *
   * @param value The new speed value in milliseconds
   */
  set speed(value: number) {
    if (value < 1) {
      throw new Error('Speed must be at least 1 ms');
    }
    this._speed = value;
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
