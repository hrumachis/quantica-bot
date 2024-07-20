import { PotionType } from './Potions';
import { User } from './User.model';

export interface IHero {
  lvl: number;
  tokens: number;
  health_points_percentage: number;
  traveling: boolean;
  movements: {
    downgrading: string;
  }[];
}

export class Expeditions {
  private _user: User;
  private _doingExpeditions = false;
  private _expeditionDoneTimestamp = Date.now();
  private _hero: IHero | null = null;

  public constructor(args: { user: User }) {
    this._user = args.user;
  }

  public isDoingExpeditions(): boolean {
    return this._doingExpeditions;
  }

  public async loadExpeditionsData() {
    const data = await this._user.getApi().getExpeditions();

    this._hero = data.hero;

    if (!this._hero) {
      throw new Error('Hero data not found');
    }

    if (this._hero.movements.length > 0) {
      this._expeditionDoneTimestamp = new Date(
        this._hero.movements[0].downgrading,
      ).getTime();
    }

    console.log(
      new Date(),
      'Expeditions:loadTokensInfo',
      this._hero.tokens,
      this._hero.health_points_percentage,
    );
  }

  public getTokens(): number {
    return this._hero?.tokens || 0;
  }

  public isExpeditionDone(): boolean {
    return Date.now() >= this._expeditionDoneTimestamp;
  }

  public isHeroHealthy(): boolean {
    if (!this._hero) {
      return false;
    }

    return this._hero.health_points_percentage >= 100;
  }

  public readableTimeLeft(): string {
    const timeLeft = this._expeditionDoneTimestamp - Date.now();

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

  public async process() {
    await this.loadExpeditionsData();

    if (!this._hero) {
      return;
    }

    if (
      !this.isDoingExpeditions() &&
      !this._user.getPotions().isActive(PotionType.LuckPotion) &&
      this.getTokens() >=
        this.calcExpeditionMinTokensByLevel(this._hero.lvl) * 5
    ) {
      console.log(
        new Date(),
        'process',
        `Expeditions tokens(${this.getTokens()}) are >= ${
          this.calcExpeditionMinTokensByLevel(this._hero.lvl) * 5
        } or LuckPotion is active (${this._user
          .getPotions()
          .isActive(PotionType.LuckPotion)})`,
      );

      this._doingExpeditions = true;
    }

    if (!this.isDoingExpeditions()) {
      return;
    }

    // time left readable
    console.log(
      new Date(),
      'process',
      'Doing expedition',
      this.getTokens(),
      this.readableTimeLeft(),
    );

    if (this.isExpeditionDone()) {
      if (
        this.getTokens() < this.calcExpeditionMinTokensByLevel(this._hero.lvl)
      ) {
        console.log(
          new Date(),
          'doExpedition',
          'Finish doing expeditions. No tokens available',
          this.getTokens(),
        );

        this._doingExpeditions = false;

        return;
      }

      await this.doExpedition(this._hero);
    }
  }

  public async doExpedition(hero: IHero) {
    if (!this.isHeroHealthy()) {
      try {
        await this._user.getApi().healHero();
        console.log(new Date(), 'doExpedition', 'Hero healed');
        await this.loadExpeditionsData();
      } catch (error) {}
    }

    if (!this.isHeroHealthy()) {
      console.log(new Date(), 'doExpedition', 'Hero is not healthy');

      return;
    }

    const expeditionName = this.calcExpeditionByLevel(hero.lvl);

    try {
      await this._user.getApi().startExpedition(expeditionName);
    } catch (error) {
      console.log(new Date(), `doExpedition:${expeditionName}:error`, error);
      this._expeditionDoneTimestamp = Date.now() + 1000 * 60;

      return;
    }

    // Expedition takes 31 minutes and cost 5 tokens
    this._expeditionDoneTimestamp = Date.now() + 1000 * 60 * 31;
  }

  public calcExpeditionMinTokensByLevel(level: number) {
    if (level < 50) {
      return 2;
    }

    if (level < 100) {
      return 3;
    }

    if (level < 200) {
      return 4;
    }

    return 5; // need 5 but we wait for 30
  }

  public calcExpeditionByLevel(level: number) {
    if (level < 50) {
      return 'easy';
    }

    if (level < 100) {
      return 'medium';
    }

    if (level < 200) {
      return 'hard';
    }

    return 'legendary';
  }
}
