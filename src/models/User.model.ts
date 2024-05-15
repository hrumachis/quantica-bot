import { Api } from '../Api';
import { Base } from './Base.model';
import { Chest } from './Chest.model';
import { Clan } from './Clan';
import { Combat } from './Combat';
import { EventCoins } from './EventCoins';
import { Expeditions } from './Expeditions';
import { HeroModel } from './Hero.model';
import { Items } from './Items';
import { Logs } from './Logs.model';
import { Potions } from './Potions';
import { Reports } from './Reports';
import { Starforge } from './Starforge';
import { World } from './World';

export class User {
  private email;
  private password;
  private online = false;
  private bases: Base[] = [];
  private readonly chest: Chest = new Chest(this);
  private readonly _eventCoins: EventCoins = new EventCoins(this);
  private readonly potions: Potions = new Potions(this);
  private readonly hero: HeroModel = new HeroModel();
  private readonly expeditions: Expeditions = new Expeditions({ user: this });
  private readonly _world: World = new World({ user: this });
  private readonly _combat: Combat = new Combat({ user: this });
  private readonly _starforge: Starforge = new Starforge({ user: this });
  private readonly _reports: Reports = new Reports({ user: this });
  private readonly _items: Items = new Items({ user: this });
  private readonly _clan: Clan = new Clan({ user: this });
  private _sleepTimestamp = Date.now();
  private _sleepDuration;
  private readonly _emailConfirmed;
  private _doCombat = true;
  private api = new Api();
  private logs: Logs;

  constructor(args: {
    logs: Logs;
    email: string;
    password: string;
    emailConfirmed: boolean;
    sleepDuration?: number; // in ms
  }) {
    this.logs = args.logs;
    this.email = args.email;
    this.password = args.password;
    this._emailConfirmed = args.emailConfirmed;
    this._sleepDuration = args.sleepDuration ?? 0;
  }

  // ---> Getters
  public getEmail() {
    return this.email;
  }

  public getLogs() {
    return this.logs;
  }

  public getPotions() {
    return this.potions;
  }

  public getHero() {
    return this.hero;
  }

  public getApi() {
    return this.api;
  }

  public getWorld() {
    return this._world;
  }

  public getCombat() {
    return this._combat;
  }

  public getExpeditions() {
    return this.expeditions;
  }

  public getClan() {
    return this._clan;
  }

  // ---> Setters
  public setOnline(online: boolean) {
    this.online = online;
  }

  // ---> Booleans
  public isOnline() {
    return this.online;
  }

  public isSleeping() {
    return this._sleepTimestamp > Date.now();
  }

  public isEmailConfirmed() {
    return this._emailConfirmed;
  }

  // ---> Actions
  public setSleep(time: number) {
    this._sleepTimestamp = Date.now() + time;
  }

  public async updateBases() {
    for (const base of this.bases) {
      await base.update();
    }
  }

  public async process() {
    // await this._items.process();
    // await this._reports.process();
    await this.potions.process();
    await this.chest.process();
    await this._eventCoins.process();
    await this.expeditions.process();
    await this._starforge.process();

    for (const base of this.bases) {
      await base.process();
      const res = await this.getApi().getBaseBundle(base.getId());

      if (this._doCombat && res.troops.hero > 0) {
        await this._combat.process({ baseId: base.getId() });
      }

      // await this._combat.processEnemyOverhelm({
      //   baseId: base.getId(),
      //   isMainBase: base.getId() === this.bases[0].getId(),
      // });
    }

    if (this._sleepDuration > 0) {
      this.setSleep(this._sleepDuration);
    }
  }

  public render() {
    this.chest.render();
    this._eventCoins.render();
    this.potions.renderActvePotions();

    for (const base of this.bases) {
      base.render();
    }
  }

  async login() {
    console.log(new Date(), `login ${this.email} ${this.password}`);
    const res = await this.api.login(this.email, this.password);
    const bases: any = res.user.bases;

    // console.log(`login response`, JSON.stringify(res, null, 2));

    for (const key in bases) {
      const baseData = bases[key];
      const base = new Base(baseData.id, this, key === '0');

      base.setName(baseData.name);
      base.setPopulation(baseData.population);

      this.bases.push(base);
    }

    this.chest.setClaimDate(new Date(res.user.chest.claimAt).getTime());

    const supportPerksResult = await this.api.getSupportPerks();

    const potionPerk = supportPerksResult.perks.find(
      (perk: any) => perk.id === '22',
    );

    if (!potionPerk || !potionPerk.active) {
      this._doCombat = false;
    }

    this.online = true;
  }

  async logout() {
    console.log(`logout ${this.email}`);
    const res = await this.api.logout();

    console.log(res);

    this.online = false;
    this.bases = [];
  }
}
