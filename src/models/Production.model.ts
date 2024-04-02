import { Value } from './Value.model';

export class Production {
  private p1: Value = new Value(0);
  private p2: Value = new Value(0);
  private p3: Value = new Value(0);
  private p4: Value = new Value(0);
  private p5: Value = new Value(0);
  private p6: Value = new Value(0);
  private p7: Value = new Value(0);
  private p8: Value = new Value(0);
  private p9: Value = new Value(0);
  private p10: Value = new Value(0);

  public getAverageTier1() {
    return (
      (this.p1.getValue() +
        this.p2.getValue() +
        this.p3.getValue() +
        this.p4.getValue()) /
      4
    );
  }

  // ---> Setters
  setProduction(
    p1: number,
    p2: number,
    p3: number,
    p4: number,
    p5: number,
    p6: number,
    p7: number,
    p8: number,
    p9: number,
    p10: number,
  ) {
    this.p1.setValue(p1);
    this.p2.setValue(p2);
    this.p3.setValue(p3);
    this.p4.setValue(p4);
    this.p5.setValue(p5);
    this.p6.setValue(p6);
    this.p7.setValue(p7);
    this.p8.setValue(p8);
    this.p9.setValue(p9);
    this.p10.setValue(p10);
  }

  // ---> Actions
  render() {
    console.log(`\x1b[4mProduction\x1b[0m`);
    console.log(`Tier 1: \x1b[34m${this.p1.getReadableValue()}\x1b[0m / h`);
    console.log(`Tier 2: \x1b[34m${this.p2.getReadableValue()}\x1b[0m / h`);
    console.log(`Tier 3: \x1b[34m${this.p3.getReadableValue()}\x1b[0m / h`);
    console.log(`Tier 4: \x1b[34m${this.p4.getReadableValue()}\x1b[0m / h`);
    console.log(`Tier 5: \x1b[34m${this.p5.getReadableValue()}\x1b[0m / h`);
    console.log(`Tier 6: \x1b[34m${this.p6.getReadableValue()}\x1b[0m / h`);
    console.log(`Tier 7: \x1b[34m${this.p7.getReadableValue()}\x1b[0m / h`);
    console.log(`Tier 8: \x1b[34m${this.p8.getReadableValue()}\x1b[0m / h`);
    console.log();
  }

  renderRight() {
    const maxLength = Math.max(
      this.p1.getReadableValue().length,
      this.p2.getReadableValue().length,
      this.p3.getReadableValue().length,
      this.p4.getReadableValue().length,
      this.p5.getReadableValue().length,
      this.p6.getReadableValue().length,
      this.p7.getReadableValue().length,
      this.p8.getReadableValue().length,
    );

    const p1 = this.p1.getReadableValue().padStart(maxLength, ' ');
    const p2 = this.p2.getReadableValue().padStart(maxLength, ' ');
    const p3 = this.p3.getReadableValue().padStart(maxLength, ' ');
    const p4 = this.p4.getReadableValue().padStart(maxLength, ' ');
    const p5 = this.p5.getReadableValue().padStart(maxLength, ' ');
    const p6 = this.p6.getReadableValue().padStart(maxLength, ' ');
    const p7 = this.p7.getReadableValue().padStart(maxLength, ' ');
    const p8 = this.p8.getReadableValue().padStart(maxLength, ' ');

    console.log(`\x1b[4mProduction\x1b[0m`);
    console.log(`Tier 1: \t\x1b[34m${p1}\x1b[0m / h`);
    console.log(`Tier 2: \t\x1b[34m${p2}\x1b[0m / h`);
    console.log(`Tier 3: \t\x1b[34m${p3}\x1b[0m / h`);
    console.log(`Tier 4: \t\x1b[34m${p4}\x1b[0m / h`);
    console.log(`Tier 5: \t\x1b[34m${p5}\x1b[0m / h`);
    console.log(`Tier 6: \t\x1b[34m${p6}\x1b[0m / h`);
    console.log(`Tier 7: \t\x1b[34m${p7}\x1b[0m / h`);
    console.log(`Tier 8: \t\x1b[34m${p8}\x1b[0m / h`);
    console.log();
  }
}
