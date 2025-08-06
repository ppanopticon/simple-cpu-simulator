/**
 * Represents a CPU register that can hold a numeric value.
 */
export class Register {
  private _value: number;
  private _name: string;

  /**
   * Creates a new register with an optional initial value and name.
   *
   * @param name The name of the register (e.g., "A", "X", "PC")
   * @param initialValue The initial value of the register (defaults to 0)
   */
  constructor(name: string, initialValue: number = 0) {
    this._name = name;
    this._value = initialValue;
  }

  /**
   * Gets the current value of the register.
   */
  get value(): number {
    return this._value;
  }

  /**
   * Sets the value of the register.
   *
   * @param value The new value to set
   */
  set value(value: number) {
    this._value = value;
  }

  /**
   * Gets the name of the register.
   */
  get name(): string {
    return this._name;
  }

  /**
   * Resets the register value to 0.
   */
  reset(): void {
    this._value = 0;
  }

  /**
   * Increments the register value by the specified amount.
   *
   * @param amount The amount to increment by (defaults to 1)
   */
  increment(amount: number = 1): void {
    this._value += amount;
  }

  /**
   * Decrements the register value by the specified amount.
   *
   * @param amount The amount to decrement by (defaults to 1)
   */
  decrement(amount: number = 1): void {
    this._value -= amount;
  }

  /**
   * Returns a string representation of the register.
   */
  toString(): string {
    return `${this._name}: ${this._value}`;
  }
}
