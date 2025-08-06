/**
 * Represents the memory of the CPU.
 * Memory is organized as an array of numeric values.
 */
export class Memory {
  private _data: number[];
  private _size: number;

  /**
   * Creates a new memory instance with the specified size.
   *
   * @param size The size of the memory in words (defaults to 256)
   */
  constructor(size: number = 256) {
    this._size = size;
    this._data = new Array(size).fill(0);
  }

  /**
   * Gets the size of the memory.
   */
  get size(): number {
    return this._size;
  }

  /**
   * Reads a value from the specified memory address.
   *
   * @param address The memory address to read from
   * @returns The value at the specified address
   * @throws Error if the address is out of bounds
   */
  read(address: number): number {
    this.validateAddress(address);
    return this._data[address];
  }

  /**
   * Writes a value to the specified memory address.
   *
   * @param address The memory address to write to
   * @param value The value to write
   * @throws Error if the address is out of bounds
   */
  write(address: number, value: number): void {
    this.validateAddress(address);
    this._data[address] = value;
  }

  /**
   * Loads an array of values into memory starting at the specified address.
   *
   * @param startAddress The starting address to load values into
   * @param values The array of values to load
   * @throws Error if any address would be out of bounds
   */
  load(startAddress: number, values: number[]): void {
    if (startAddress + values.length > this._size) {
      throw new Error(`Cannot load values: would exceed memory size of ${this._size}`);
    }

    for (let i = 0; i < values.length; i++) {
      this._data[startAddress + i] = values[i];
    }
  }

  /**
   * Resets all memory locations to 0.
   */
  reset(): void {
    this._data.fill(0);
  }

  /**
   * Validates that the given address is within the bounds of memory.
   *
   * @param address The address to validate
   * @throws Error if the address is out of bounds
   */
  private validateAddress(address: number): void {
    if (address < 0 || address >= this._size) {
      throw new Error(`Memory address out of bounds: ${address}. Valid range is 0 to ${this._size - 1}`);
    }
  }

  /**
   * Returns a dump of memory contents as a string.
   *
   * @param startAddress The starting address to dump (defaults to 0)
   * @param count The number of memory locations to dump (defaults to 16)
   * @returns A string representation of the memory contents
   */
  dump(startAddress: number = 0, count: number = 16): string {
    const endAddress = Math.min(startAddress + count, this._size);
    let result = '';

    for (let i = startAddress; i < endAddress; i++) {
      result += `[${i.toString().padStart(3, '0')}]: ${this._data[i]}\n`;
    }

    return result;
  }
}
