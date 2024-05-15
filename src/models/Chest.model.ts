import { PotionType } from './Potions';
import { User } from './User.model';

export class Chest {
  private _claimTimestamp: number = 0;
  private _user: User;

  constructor(user: User) {
    this._user = user;
  }

  // ---> Setters
  public setClaimDate(claimDate: number) {
    this._claimTimestamp = claimDate;
  }

  // ---> Getters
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

  // ---> Booleans
  public isClaimable() {
    return Date.now() >= this._claimTimestamp;
  }

  // ---> Actions
  public render() {
    console.log(`\x1b[4mChest\x1b[0m`);

    if (this._claimTimestamp === null) {
      console.log(`\x1b[34mNot claimed\x1b[0m`);
    } else {
      console.log(`\x1b[34mClaimable in ${this.getReadableTimeLeft()}\x1b[0m`);
    }

    console.log();
  }

  public async renewData() {
    const user = await this._user.getApi().getUser();

    this._claimTimestamp = new Date(user.chest.claimAt).getTime() + 1000;

    console.log(new Date(), 'Chest:renewData', this.getReadableTimeLeft());
  }

  public async claim() {
    try {
      await this._user.getApi().claimChest();
      await this.renewData();
      console.log(new Date(), 'Chest:claimed', this.getReadableTimeLeft());
    } catch (error) {
      this._claimTimestamp += 1000 * 10; // 10 s
    }
  }

  public async checkToUseBendingPotion() {
    // Don't use bending potion if we have chest potion
    if (this._user.getPotions().hasPotion(PotionType.ChestPotion)) {
      return;
    }

    if (!this._user.getPotions().isActive(PotionType.BendingPotion)) {
      if (this._user.getPotions().hasPotion(PotionType.BendingPotion)) {
        await this._user.getPotions().usePotion(PotionType.BendingPotion);
      }
    }
  }

  public async process() {
    console.log(new Date(), 'Chest:process');

    // Check if we have more than 30 minutes left
    if (!this.isClaimable()) {
      if (this.getTimeLeft() > 1000 * 60 * 30) {
        if (!this._user.getPotions().isActive(PotionType.DurationPotion)) {
          if (!this._user.getPotions().isActive(PotionType.ChestPotion)) {
            if (this._user.getPotions().hasPotion(PotionType.ChestPotion)) {
              await this._user.getPotions().usePotion(PotionType.ChestPotion);
              await this.renewData();
            }
          }
        }
      }
    }

    await this.checkToUseBendingPotion();

    if (!this.isClaimable()) {
      return;
    }

    await this.claim();
  }
}
