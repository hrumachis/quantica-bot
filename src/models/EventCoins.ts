import { User } from './User.model';

export class EventCoins {
  private _claimTimestamp: number = 0;
  private _user: User;
  private _coins: number = 0;

  constructor(user: User) {
    this._user = user;
  }

  public setClaimDate(claimDate: number) {
    this._claimTimestamp = claimDate;
  }

  public getTimeLeft() {
    return this._claimTimestamp - Date.now();
  }

  public getReadableTimeLeft() {
    const timeLeft = this.getTimeLeft();

    if (timeLeft <= 0) {
      return 'Ready';
    }

    const hours = Math.floor(timeLeft / 3600000);
    const minutes = Math.floor((timeLeft - hours * 3600000) / 60000);

    const seconds = Math.floor(
      (timeLeft - hours * 3600000 - minutes * 60000) / 1000,
    );

    return `${hours}:${minutes}:${seconds}`;
  }

  public isClaimable() {
    return Date.now() >= this._claimTimestamp;
  }

  public render() {
    console.log(`\x1b[4mEvent Coins\x1b[0m`);

    if (this._claimTimestamp === null) {
      console.log(`\x1b[34mNot claimed\x1b[0m`);
    } else {
      console.log(`\x1b[34mClaimable in ${this.getReadableTimeLeft()}\x1b[0m`);
    }

    console.log();
  }

  public async claim() {
    try {
      const result = await this._user.getApi().claimEventCoins();

      if (result.success) {
        this._coins = result.eventCoins;
      }

      this._claimTimestamp = Date.now() + 1000 * 60 * 6; // 6 min
    } catch (error) {
      this._claimTimestamp += 1000 * 60; // 1 min
    }
  }

  public async process() {
    console.log(new Date(), 'EventCoins:process');

    if (!this.isClaimable()) {
      return;
    }

    await this.claim();
  }
}
