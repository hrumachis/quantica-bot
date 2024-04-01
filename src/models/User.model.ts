import { Api } from '../Api';
import { Base } from './Base.model';
import { Chest } from './Chest.model';

export class User {
  private email = 'xlikegod@gmail.com';
  private password = 'admin123';
  private online = false;
  private bases: Base[] = [];
  private chest: Chest = new Chest();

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
  }

  public renderBases() {
    this.chest.render();

    for (const base of this.bases) {
      base.render();
    }
  }

  async login() {
    for (let i = 0; i <= 10000; i++) {
    console.log(`login ${this.email} ${this.password}`);
    const res = await Api.login(this.email, this.password);
    // const bases: any = res.user.bases;

    console.log(`login response`, JSON.stringify(res, null, 2));

    // for (const baseData of bases) {
    //     const base = new Base();
    //     // const baseData = bases[1];

    //     base.setId(baseData.id);
    //     base.setName(baseData.name);
    //     base.setPopulation(baseData.population);

    //     this.bases.push(base);
    // }

    // this.chest.setBaseId(this.bases[0].getId() as string);
    // this.chest.setClaimDate(new Date(res.user.chest.claimAt));

    // this.online = true;
}
  }

  async logout() {
    console.log(`logout ${this.email}`);
    const res = await Api.logout();

    console.log(res);

    this.online = false;
    this.bases = [];
  }
}
