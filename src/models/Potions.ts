import { POTION_NAME } from '../constants';
import { User } from './User.model';

export interface IPotion {
  active: boolean;
  type: PotionType;
  until: number;
  durationHours: number;
  amount: number;
}

export enum PotionType {
  ChestPotion = 1,
  LuckPotion = 2,
  InstantPotion = 3,
  ExtraPotion = 4,
  HeroPotion = 5,
  DurationPotion = 6,
  WorkPotion = 8,
  DiscountPotion = 9,
  ProductionPotion = 10,
  StoragePotion = 11,
  BerserkPotion = 13,
  HastePotion = 15,
  TrainingPotion = 17,
  MindPotion = 18,
  BendingPotion = 19,
}

export class Potions {
  private _potions: Map<PotionType, IPotion> = new Map();
  private _user: User;

  constructor(user: User) {
    this._user = user;
  }

  public async loadPotions() {
    const { availablePotions } = await this._user.getApi().getPotions();

    for (const [index, potion] of availablePotions.entries()) {
      const type = index + 1;

      if (type === undefined) {
        continue;
      }

      if (this._potions.has(type)) {
        continue;
      }

      this.setPotion({
        active: potion.active,
        type,
        amount: potion.amount,
        until: new Date(potion.until).getTime(),
        durationHours: potion.durationHours,
      });

      console.log(new Date(), 'Potions:loadPotions', type);
    }
  }

  public async reloadPotions() {
    this._potions.clear();

    await this.loadPotions();
  }

  public setPotion(args: IPotion) {
    this._potions.set(args.type, args);
  }

  public getPotionByType(type: PotionType) {
    return this._potions.get(type);
  }

  public areManyActive(potions: PotionType[]) {
    for (const potion of potions) {
      if (!this.isActive(potion)) {
        return false;
      }
    }

    return true;
  }

  public isActive(type: PotionType) {
    const potion = this.getPotionByType(type);

    if (potion === undefined) {
      console.log(new Date(), 'Potions:isActive', 'potion is undefined');

      return false;
    }

    // console.log(
    //   'Potions:isActive',
    //   potion.until,
    //   Date.now(),
    //   potion.until > Date.now(),
    // );

    console.log(
      new Date(),
      'Potion:isActive',
      potion.type,
      potion.until,
      Date.now(),
      potion.until > Date.now(),
    );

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
      console.log(new Date(), 'Potions:usePotion', type, 'potion is undefined');

      return;
    }

    await this._user.getApi().activatePotion(type);

    potion.amount -= 1;

    if (!potion.durationHours) {
      console.log(new Date(), 'Potions:usePotion', type, 'no duration');

      return;
    }

    const duration = potion.durationHours * 3600000;

    potion.until = Date.now() + duration;
    console.log(new Date(), 'Potions:usePotion', type, potion);
  }

  public async process() {
    await this.reloadPotions();
    await this.processProductionBoostPotions();
    await this.processEssentialPotions();
  }

  public async processProductionBoostPotions() {
    console.log(new Date(), 'Potions:processProductionBoostPotions');

    if (this.isActive(PotionType.DurationPotion)) {
      return;
    }

    const potions = [PotionType.ProductionPotion, PotionType.StoragePotion];

    for (const potion of potions) {
      if (!this.isActive(potion)) {
        if (this.hasPotion(potion)) {
          await this.usePotion(potion);
        }
      }
    }
  }

  public async processEssentialPotions() {
    console.log(new Date(), 'Potions:processEssentialPotions');

    try {
      if (!this.isActive(PotionType.HeroPotion)) {
        if (this.hasPotion(PotionType.HeroPotion)) {
          await this.usePotion(PotionType.HeroPotion);
        }
      }
    } catch (e) {}

    // Check if essential potions are running
    if (
      this.areManyActive([PotionType.DiscountPotion, PotionType.WorkPotion])
    ) {
      return;
    }

    // Use essential potions and extra potion
    // Check duration potion
    if (!this.isActive(PotionType.DurationPotion)) {
      if (this.hasPotion(PotionType.DurationPotion)) {
        await this.usePotion(PotionType.DurationPotion);
      }
    }

    const potions = [
      PotionType.DiscountPotion,
      PotionType.WorkPotion,
      PotionType.ExtraPotion,
    ];

    for (const potion of potions) {
      if (!this.isActive(potion)) {
        if (this.hasPotion(potion)) {
          await this.usePotion(potion);
        }
      }
    }
  }
}
