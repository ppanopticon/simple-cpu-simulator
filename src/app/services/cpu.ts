import { Injectable } from '@angular/core';
import {BehaviorSubject, Observable} from 'rxjs';
import { CPU, Program, CpuState, CpuPhase, Register } from '../models';
import { ProgramParser } from '../models/program-parser';
import { DisplayFormat } from '../models/display-format';

@Injectable({
  providedIn: 'root'
})
export class CpuService {

  /** The {@link CPU} backing this {@link CpuService}. */
  private cpu: CPU = new CPU();

  /** The currently active {@link DisplayFormat}. */
  private _displayFormat = new BehaviorSubject<DisplayFormat>('Decimal');

  constructor() {}


  /**
   * Loads a program from assembly code text.
   *
   * @param assemblyCode The assembly code text
   * @param programName The name of the program (optional)
   */
  loadProgramFromAssemblyCode(assemblyCode: string, programName: string = 'Untitled Program'): void {
    try {
      const program = ProgramParser.parseProgram(assemblyCode, programName);
      this.cpu.loadProgram(program.assemble());
    } catch (error) {
      console.error('Error loading program:', error);
      throw error;
    }
  }

  /**
   * Loads an example program.
   */
  loadExampleProgram(): void {
    const program = Program.createExample();
    this.cpu.loadProgram(program.assemble());
  }

  // CPU control methods

  /**
   * Starts the CPU execution.
   *
   * @returns A promise that resolves when the CPU stops executing
   */
  run(): Promise<void> {
    return this.cpu.run();
  }

  /**
   * Pauses the CPU execution.
   */
  pause(): void {
    this.cpu.pause();
  }

  /**
   * Resumes the CPU execution after a pause.
   *
   * @returns A promise that resolves when the CPU stops executing
   */
  resume(): Promise<void> {
    return this.cpu.resume();
  }

  /**
   * Stops the CPU execution and resets its state.
   */
  stop(): void {
    this.cpu.stop();
  }

  /**
   * Executes a single instruction cycle and then pauses.
   *
   * @returns True if the CPU executed an instruction, false if it was already stopped
   */
  step(): boolean {
    return this.cpu.step();
  }

  /**
   * Resets the CPU to its initial state.
   */
  reset(): void {
    this.cpu.reset();
  }

  // CPU state access methods

  /**
   * Gets the current state of the CPU.
   */
  get state(): CpuState {
    return this.cpu.state;
  }

  /**
   * Gets the current phase of the CPU.
   */
  get phase(): CpuPhase {
    return this.cpu.phase;
  }

  /**
   * Gets the program counter.
   */
  get pc(): Register {
    return this.cpu.pc;
  }

  /**
   * Gets the general purpose registers.
   */
  get registers(): Register[] {
    return this.cpu.registers;
  }

  /**
   * Gets the special registers (PC, IR, FLAGS).
   */
  get specialRegisters(): Register[] {
    return [this.cpu.pc, this.cpu.ir, this.cpu.flags];
  }

  /**
   * Gets the memory.
   */
  get memory(): any {
    return this.cpu.memory;
  }

  /**
   * Gets the current error message, if any.
   */
  get error(): string | null {
    return this.cpu.error;
  }

  /**
   * Gets the current display format value.
   */
  get displayFormat(): Observable<DisplayFormat> {
    return this._displayFormat.asObservable();
  }

  /**
   * Sets the current display format value.
   */
  public updateDisplayFormat(value: DisplayFormat): void {
    this._displayFormat.next(value);
  }

  /**
   * Gets the current execution speed in milliseconds per instruction cycle.
   */
  get speed(): number {
    return this.cpu.speed;
  }

  /**
   * Sets the execution speed in milliseconds per instruction cycle.
   */
  set speed(value: number) {
    this.cpu.speed = value;
  }

  // Observable access methods

  /**
   * Gets an observable of the CPU state.
   */
  get stateObservable(): Observable<CpuState> {
    return this.cpu.stateObservable;
  }

  /**
   * Gets an observable of the CPU phase.
   */
  get phaseObservable(): Observable<CpuPhase> {
    return this.cpu.phaseObservable;
  }

  /**
   * Gets an observable of the program counter value.
   */
  get pcObservable(): Observable<number> {
    return this.cpu.pcObservable;
  }

  /**
   * Gets an observable of the registers.
   */
  get registersObservable(): Observable<Register[]> {
    return this.cpu.registersObservable;
  }

  /**
   * Gets an observable of memory changes.
   */
  get memoryObservable(): Observable<{address: number, value: number}> {
    return this.cpu.memoryObservable;
  }

  /**
   * Gets an observable of error messages.
   */
  get errorObservable(): Observable<string | null> {
    return this.cpu.errorObservable;
  }
}
