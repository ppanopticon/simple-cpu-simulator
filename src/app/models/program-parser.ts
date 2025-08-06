import { Instruction, OpCode, InstructionUtil } from './instruction';
import { Program } from './program';

/**
 * Class for parsing assembly code text into a Program object.
 */
export class ProgramParser {
  /**
   * Parses assembly code text into a Program object.
   *
   * @param text The assembly code text to parse
   * @param programName The name of the program (defaults to 'Untitled Program')
   * @returns A Program object containing the parsed instructions
   * @throws Error if the assembly code contains syntax errors
   */
  static parseProgram(text: string, programName: string = 'Untitled Program'): Program {
    const program = new Program(programName);
    const lines = text.split('\n');

    // First pass: collect all labels
    for (let i = 0; i < lines.length; i++) {
      const line = this.removeComment(lines[i]).trim();

      if (line === '') {
        continue; // Skip empty lines
      }

      // Check if the line contains a label
      const labelMatch = line.match(/^([a-zA-Z][a-zA-Z0-9_]*):(.*)$/);
      if (labelMatch) {
        const label = labelMatch[1];
        program.addLabel(label);

        // If there's an instruction after the label, process it in the second pass
        lines[i] = labelMatch[2].trim();
      }
    }

    // Second pass: parse instructions
    for (let i = 0; i < lines.length; i++) {
      const line = this.removeComment(lines[i]).trim();

      if (line === '') {
        continue; // Skip empty lines
      }

      // Check if the line contains a label (should have been processed in first pass)
      if (line.match(/^[a-zA-Z][a-zA-Z0-9_]*:$/)) {
        continue; // Skip label-only lines
      }

      try {
        const instruction = this.parseInstruction(line, program);
        program.addInstruction(instruction);
      } catch (error: any) {
        throw new Error(`Error parsing line ${i + 1}: ${error.message}`);
      }
    }

    return program;
  }

  /**
   * Removes comments from a line of assembly code.
   *
   * @param line The line of assembly code
   * @returns The line with comments removed
   */
  private static removeComment(line: string): string {
    const commentIndex = line.indexOf(';');
    if (commentIndex !== -1) {
      return line.substring(0, commentIndex);
    }
    return line;
  }

  /**
   * Parses an instruction from a line of assembly code.
   *
   * @param line The line of assembly code
   * @param program The program being parsed (used for label resolution)
   * @returns An Instruction object
   * @throws Error if the instruction is invalid
   */
  private static parseInstruction(line: string, program: Program): Instruction {
    // Split the line into tokens
    const tokens = line.split(/[,\s]+/).filter(token => token !== '');

    if (tokens.length === 0) {
      throw new Error('Empty instruction');
    }

    // Parse the opcode
    const opcodeStr = tokens[0].toUpperCase();
    const opcode = OpCode[opcodeStr as keyof typeof OpCode];

    if (opcode === undefined) {
      throw new Error(`Unknown opcode: ${opcodeStr}`);
    }

    // Check if the number of operands matches the expected count
    const expectedOperandCount = InstructionUtil.getOperandCount(opcode);
    const actualOperandCount = tokens.length - 1;

    if (actualOperandCount !== expectedOperandCount) {
      throw new Error(`Opcode ${opcodeStr} expects ${expectedOperandCount} operands, but got ${actualOperandCount}`);
    }

    // Parse the operands
    const instruction: Instruction = { opcode };

    // Check if this is a jump instruction (which might use a label as an operand)
    const isJumpInstruction = opcode >= OpCode.JMP && opcode <= OpCode.JLT;

    if (tokens.length > 1) {
      instruction.operand1 = this.parseOperand(tokens[1], program, isJumpInstruction && expectedOperandCount === 1);
    }

    if (tokens.length > 2) {
      instruction.operand2 = this.parseOperand(tokens[2], program, isJumpInstruction && expectedOperandCount === 2);
    }

    if (tokens.length > 3) {
      instruction.operand3 = this.parseOperand(tokens[3], program, isJumpInstruction && expectedOperandCount === 3);
    }

    return instruction;
  }

  /**
   * Parses an operand from a token.
   *
   * @param token The token to parse
   * @param program The program being parsed (used for label resolution)
   * @param isJumpTarget Whether this operand is a jump target (and thus might be a label)
   * @returns The parsed operand value
   * @throws Error if the operand is invalid
   */
  private static parseOperand(token: string, program: Program, isJumpTarget: boolean = false): number {
    // Check if the operand is a register (e.g., R0, R1, etc.)
    const registerMatch = token.match(/^R([0-7])$/i);
    if (registerMatch) {
      return parseInt(registerMatch[1], 10);
    }

    // If this is a jump target, check if it's a label
    if (isJumpTarget && /^[a-zA-Z][a-zA-Z0-9_]*$/.test(token)) {
      if (program.hasLabel(token)) {
        return program.getLabelAddress(token);
      } else {
        throw new Error(`Undefined label: ${token}`);
      }
    }

    // Otherwise, parse as a number
    const value = parseInt(token, 10);
    if (isNaN(value)) {
      throw new Error(`Invalid operand: ${token}`);
    }

    return value;
  }
}

/**
 * Adds a static method to the Program class to create a program from assembly code text.
 */
export function extendProgramClass() {
  // Add a static method to the Program class
  (Program as any).fromAssemblyCode = function(text: string, programName: string = 'Untitled Program'): Program {
    return ProgramParser.parseProgram(text, programName);
  };
}
