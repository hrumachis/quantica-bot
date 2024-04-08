import { Api } from '../Api';
import { Base } from './Base.model';
import { Chest } from './Chest.model';
import { EventCoins } from './EventCoins';
import { Expeditions } from './Expeditions';
import { HeroModel } from './Hero.model';
import { Logs } from './Logs.model';
import { Potions } from './Potions';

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
  private api = new Api();
  private logs: Logs;

  constructor(args: { logs: Logs; email: string; password: string }) {
    this.logs = args.logs;
    this.email = args.email;
    this.password = args.password;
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

  // ---> Setters
  setOnline(online: boolean) {
    this.online = online;
  }

  // ---> Booleans
  isOnline() {
    return this.online;
  }

  // ---> Actions
  public async updateBases() {
    for (const base of this.bases) {
      await base.update();
    }
  }

  public async process() {
    for (const base of this.bases) {
      await base.process();
    }

    await this.chest.process();
    await this._eventCoins.process();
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
    console.log(`login ${this.email} ${this.password}`);
    const res = await this.api.login(this.email, this.password);
    const bases: any = res.user.bases;

    console.log(`login response`, JSON.stringify(res, null, 2));

    for (const baseData of bases) {
      const base = new Base(baseData.id, this);

      base.setName(baseData.name);
      base.setPopulation(baseData.population);

      this.bases.push(base);
    }

    this.chest.setClaimDate(new Date(res.user.chest.claimAt).getTime());
    this.potions.loadByLoginData(res);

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
