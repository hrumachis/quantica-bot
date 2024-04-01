import { Api } from '../Api';

export class Chest {
  private claimDate: Date | null = null;
  private baseId: string | null = null;

  // ---> Setters
  public setClaimDate(claimDate: Date) {
    this.claimDate = claimDate;
  }

  public setBaseId(baseId: string) {
    this.baseId = baseId;
  }

  // ---> Getters
  public getTimeLeft() {
    if (this.claimDate === null) {
      return null;
    }

    const now = new Date();
    const timeLeft = (this.claimDate as any) - (now as any);

    return timeLeft;
  }

  public getReadableTimeLeft() {
    if (this.claimDate === null) {
      return 'No date';
    }

    const timeLeft = this.getTimeLeft();

    if (timeLeft === null) {
      return 'No date';
    }

    const hours = Math.floor(timeLeft / 3600000);
    const minutes = Math.floor((timeLeft - hours * 3600000) / 60000);
    const seconds = Math.floor(
      (timeLeft - hours * 3600000 - minutes * 60000) / 1000,
    );

    if (hours < 0) {
      return 'Ready';
    }

    return `${hours}:${minutes}:${seconds}`;
  }

  // ---> Booleans
  public isClaimable() {
    if (this.claimDate === null) {
      return false;
    }

    const now = new Date();
    return now > this.claimDate;
  }

  // ---> Actions
  public render() {
    console.log(`\x1b[4mChest\x1b[0m`);

    if (this.claimDate === null) {
      console.log(`\x1b[34mNot claimed\x1b[0m`);
    } else {
      console.log(`\x1b[34mClaimable in ${this.getReadableTimeLeft()}\x1b[0m`);
    }

    console.log();
  }

  public async claim() {
    if (this.baseId === null) {
      return;
    }

    await Api.claimChest(this.baseId);

    // now plus 1 hour
    this.claimDate = new Date(new Date().getTime() + 3600000);
  }

  public async process() {
    if (!this.isClaimable()) {
      return;
    }

    await this.claim();
  }
}
