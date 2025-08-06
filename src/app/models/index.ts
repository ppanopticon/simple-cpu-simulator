// Export all model classes from a single file
export * from './register';
export * from './memory';
export * from './instruction';
export * from './cpu';
export * from './program';
export * from './program-parser';

// Extend the Program class with the fromAssemblyCode method
import { extendProgramClass } from './program-parser';
extendProgramClass();
