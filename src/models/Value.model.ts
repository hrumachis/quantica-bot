export class Value {
  private value: number;

  constructor(value = 0) {
    this.value = value;
  }

  // ---> Getters
  public getValue() {
    return this.value;
  }

  public getReadableValue() {
    return this.value.toLocaleString(undefined, {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    });
  }

  // ---> Setters
  public setValue(value: number) {
    if (value < 0 || value === null) {
      value = 0;
    }

    this.value = value;
  }

  // ---> Actions
  public add(value: number) {
    this.setValue(this.value + value);
  }

  public subtract(value: number) {
    this.setValue(this.value - value);
  }
}
