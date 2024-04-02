import { POTION_NAME } from '../constants';
import { User } from './User.model';

export interface IPotion {
  type: PotionType;
  until: number;
  amount: number;
}

export enum PotionType {
  BendingPotion = 19,
}

export class Potions {
  private _potions: Map<PotionType, IPotion> = new Map();
  private _user: User;

  constructor(user: User) {
    this._user = user;
  }

  public loadByLoginData(data: any) {
    const potions = data.user.potions;
    const bendingPotion = potions[PotionType.BendingPotion];

    if (bendingPotion === undefined) {
      return;
    }

    this.setPotion({
      type: PotionType.BendingPotion,
      amount: bendingPotion.amount,
      until: new Date(bendingPotion.until).getTime(),
    });
  }

  public setPotion(args: { type: PotionType; amount: number; until: number }) {
    this._potions.set(args.type, args);
  }

  public getPotionByType(type: PotionType) {
    return this._potions.get(type);
  }

  public isActive(type: PotionType) {
    const potion = this.getPotionByType(type);

    if (potion === undefined) {
      return false;
    }

    // console.log(
    //   'Potions:isActive',
    //   potion.until,
    //   Date.now(),
    //   potion.until > Date.now(),
    // );

    return potion.until > Date.now();
  }

  public renderActvePotions() {
    console.log('\x1b[4mActive potions\x1b[0m');

    this._potions.forEach((potion) => {
      if (!this.isActive(potion.type)) {
        return;
      }

      // active for time
      const timeLeft = potion.until - Date.now();
      const hours = Math.floor(timeLeft / 3600000);
      const minutes = Math.floor((timeLeft - hours * 3600000) / 60000);

      const seconds = Math.floor(
        (timeLeft - hours * 3600000 - minutes * 60000) / 1000,
      );

      const name = POTION_NAME[('_' + potion.type) as keyof typeof POTION_NAME];

      console.log(
        `${name}: ${potion.amount} \x1b[34m${hours}:${minutes}:${seconds}\x1b[0m`,
      );
    });

    console.log();
  }

  public hasPotion(type: PotionType) {
    const potion = this._potions.get(type);

    if (potion === undefined) {
      return false;
    }

    return potion.amount > 0;
  }

  public async usePotion(type: PotionType) {
    const potion = this._potions.get(type);

    if (potion === undefined) {
      return;
    }

    await this._user.getApi().activatePotion(type);

    const hours = 1.75;
    const duration = hours * 3600000;

    potion.amount -= 1;
    potion.until = Date.now() + duration;
  }
}
