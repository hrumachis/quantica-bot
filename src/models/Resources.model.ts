import { Value } from './Value.model';

export class Resources {
  private r1: Value = new Value(0);
  private r2: Value = new Value(0);
  private r3: Value = new Value(0);
  private r4: Value = new Value(0);
  private r5: Value = new Value(0);
  private r6: Value = new Value(0);
  private r7: Value = new Value(0);
  private r8: Value = new Value(0);
  private r9: Value = new Value(0);
  private r10: Value = new Value(0);

  public isTier1Above(amount: number) {
    return this.getMinTier1() >= amount;
  }

  public isTier2Above(amount: number) {
    return this.getMinTier2() >= amount;
  }

  public getR1() {
    return this.r1;
  }

  public getR2() {
    return this.r2;
  }

  public getR3() {
    return this.r3;
  }

  public getR4() {
    return this.r4;
  }

  public getTier1() {
    return {
      r1: this.r1.getValue(),
      r2: this.r2.getValue(),
      r3: this.r3.getValue(),
      r4: this.r4.getValue(),
    };
  }

  public getTier2() {
    return {
      r5: this.r5.getValue(),
      r6: this.r6.getValue(),
      r7: this.r7.getValue(),
      r8: this.r8.getValue(),
    };
  }

  public getMinTier1() {
    return Math.min(
      this.r1.getValue(),
      this.r2.getValue(),
      this.r3.getValue(),
      this.r4.getValue(),
    );
  }

  public getMinTier2() {
    return Math.min(
      this.r5.getValue(),
      this.r6.getValue(),
      this.r7.getValue(),
      this.r8.getValue(),
    );
  }

  public getMaxTier1() {
    return Math.max(
      this.r1.getValue(),
      this.r2.getValue(),
      this.r3.getValue(),
      this.r4.getValue(),
    );
  }

  public getMaxTier2() {
    return Math.max(
      this.r5.getValue(),
      this.r6.getValue(),
      this.r7.getValue(),
      this.r8.getValue(),
    );
  }

  // ---> Setters
  setResources(
    r1: number,
    r2: number,
    r3: number,
    r4: number,
    r5: number,
    r6: number,
    r7: number,
    r8: number,
    r9: number,
    r10: number,
  ) {
    this.r1.setValue(r1);
    this.r2.setValue(r2);
    this.r3.setValue(r3);
    this.r4.setValue(r4);
    this.r5.setValue(r5);
    this.r6.setValue(r6);
    this.r7.setValue(r7);
    this.r8.setValue(r8);
    this.r9.setValue(r9);
    this.r10.setValue(r10);
  }

  // ---> Actions
  addTier1Resources(r1: number, r2: number, r3: number, r4: number) {
    this.r1.add(r1);
    this.r2.add(r2);
    this.r3.add(r3);
    this.r4.add(r4);
  }

  addTier2Resources(r5: number, r6: number, r7: number, r8: number) {
    this.r5.add(r5);
    this.r6.add(r6);
    this.r7.add(r7);
    this.r8.add(r8);
  }

  subtractTier1Resources(r1: number, r2: number, r3: number, r4: number) {
    this.r1.subtract(r1);
    this.r2.subtract(r2);
    this.r3.subtract(r3);
    this.r4.subtract(r4);
  }

  subtractTier2Resources(r5: number, r6: number, r7: number, r8: number) {
    this.r5.subtract(r5);
    this.r6.subtract(r6);
    this.r7.subtract(r7);
    this.r8.subtract(r8);
  }

  render() {
    console.log(`\x1b[4mResources\x1b[0m`);
    console.log(`Tier 1: \x1b[34m${this.r1.getReadableValue()}\x1b[0m`);
    console.log(`Tier 2: \x1b[34m${this.r2.getReadableValue()}\x1b[0m`);
    console.log(`Tier 3: \x1b[34m${this.r3.getReadableValue()}\x1b[0m`);
    console.log(`Tier 4: \x1b[34m${this.r4.getReadableValue()}\x1b[0m`);
    console.log(`Tier 5: \x1b[34m${this.r5.getReadableValue()}\x1b[0m`);
    console.log(`Tier 6: \x1b[34m${this.r6.getReadableValue()}\x1b[0m`);
    console.log(`Tier 7: \x1b[34m${this.r7.getReadableValue()}\x1b[0m`);
    console.log(`Tier 8: \x1b[34m${this.r8.getReadableValue()}\x1b[0m`);
    console.log();
  }

  renderRight() {
    const maxLength = Math.max(
      this.r1.getReadableValue().length,
      this.r2.getReadableValue().length,
      this.r3.getReadableValue().length,
      this.r4.getReadableValue().length,
      this.r5.getReadableValue().length,
      this.r6.getReadableValue().length,
      this.r7.getReadableValue().length,
      this.r8.getReadableValue().length,
      this.r9.getReadableValue().length,
      this.r10.getReadableValue().length,
    );

    const r1 = this.r1.getReadableValue().padStart(maxLength, ' ');
    const r2 = this.r2.getReadableValue().padStart(maxLength, ' ');
    const r3 = this.r3.getReadableValue().padStart(maxLength, ' ');
    const r4 = this.r4.getReadableValue().padStart(maxLength, ' ');
    const r5 = this.r5.getReadableValue().padStart(maxLength, ' ');
    const r6 = this.r6.getReadableValue().padStart(maxLength, ' ');
    const r7 = this.r7.getReadableValue().padStart(maxLength, ' ');
    const r8 = this.r8.getReadableValue().padStart(maxLength, ' ');

    console.log(`\x1b[4mResources\x1b[0m`);
    console.log(`Tier 1: \t\x1b[34m${r1}\x1b[0m`);
    console.log(`Tier 2: \t\x1b[34m${r2}\x1b[0m`);
    console.log(`Tier 3: \t\x1b[34m${r3}\x1b[0m`);
    console.log(`Tier 4: \t\x1b[34m${r4}\x1b[0m`);
    console.log(`Tier 5: \t\x1b[34m${r5}\x1b[0m`);
    console.log(`Tier 6: \t\x1b[34m${r6}\x1b[0m`);
    console.log(`Tier 7: \t\x1b[34m${r7}\x1b[0m`);
    console.log(`Tier 8: \t\x1b[34m${r8}\x1b[0m`);
    console.log();
  }
}
