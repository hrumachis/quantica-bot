import axios from 'axios';
import https from 'https';
import { PotionType } from './models/Potions';

process.env.NODE_TLS_REJECT_UNAUTHORIZED = 'false';

export class Api {
  private static readonly url = 'https://api.quantica.space';
  private token: string | null = null;
  private lastRateLimitRemaining = 10;
  private reset = 0;

  private agent = new https.Agent({
    rejectUnauthorized: false,
  });

  public async login(email: string, password: string) {
    const res = await this.request('POST', '/login', { email, password });

    this.token = res.token;

    return res;
  }

  public async logout() {
    const res = await this.request('POST', '/secure/logout', {});

    return res;
  }

  public async traderEqualise(args: {
    equaliser: {
      r1: number;
      r2: number;
      r3: number;
      r4: number;
      r5: number;
      r6: number;
      r7: number;
      r8: number;
      r9: number;
      r10: number;
    };
    baseId: number;
    basic: boolean;
  }) {
    return this.request('POST', '/secure/traderEqualise', args);
  }

  public async donateClan(args: {
    baseId: number;
    payload: { r1: number; r2: number; r3: number; r4: number };
  }) {
    return this.request('POST', '/secure/donateClan', args);
  }

  public async activatePotion(type: PotionType) {
    return this.request('POST', '/secure/activatePotion', {
      id: type.toString(),
    });
  }

  public async claimChest() {
    return this.request('POST', '/secure/claimChest', {});
  }

  public async claimEventCoins() {
    return this.request('POST', '/secure/claimEvent', {});
  }

  public async starforge(id: string) {
    const res = await this.request('POST', '/secure/trainRPG', {
      key: id,
    });

    return res;
  }

  public async getBaseInventory(baseId: number) {
    const res = await this.request('POST', '/secure/getBaseInventory', {
      baseId,
    });

    return res;
  }

  public async getBaseBundle(baseId: number) {
    const res = await this.request('POST', '/secure/getBaseBundle', {
      baseId,
    });

    return res;
  }

  public async getExpeditions() {
    const res = await this.request('GET', '/secure/getExpeditions', {});

    return res;
  }

  public async startExpedition(expedition: string) {
    const res = await this.request('POST', '/secure/startExpedition', {
      expedition,
    });

    return res;
  }

  public async healHero() {
    const res = await this.request('POST', '/secure/healHero', {});

    return res;
  }

  public async getUser() {
    const res = await this.request('GET', '/secure/getUser', {});

    return res;
  }

  public async getPotions() {
    const res = await this.request('GET', '/secure/getPotions', {});

    return res;
  }

  public async getRPG() {
    const res = await this.request('GET', '/secure/getRPG', {});

    return res;
  }

  public async getSupportPerks() {
    const res = await this.request('GET', '/secure/getSupportPerks', {});

    return res;
  }

  public async trainRPG(skill: string) {
    const res = await this.request('POST', '/secure/trainRPG', {
      key: skill,
    });

    return res;
  }

  public async useItem(item: number, value: string) {
    const res = await this.request('POST', '/secure/useItem', {
      key: item,
      value,
    });

    return res;
  }

  public async getWeakestTargets(args: {
    baseId: number;
    filter: string;
    radius: number;
    strongest: boolean;
  }) {
    const res = await this.request('POST', '/secure/getWeakestTargets', args);

    return res;
  }

  public async getMovementInfo(args: {
    baseId: number;
    mode: string;
    targetBaseId: number;
  }) {
    const res = await this.request('POST', '/secure/getMovementInfo', args);

    return res;
  }

  public async getAttackTimeSecondsAndPower(args: {
    baseId: number;
    distance: number;
    troops: any[];
  }) {
    const res = await this.request(
      'POST',
      '/secure/getAttackTimeSecondsAndPower',
      args,
    );

    return res;
  }

  public async attack(args: {
    fromBaseId: number;
    toBaseId: number;
    troops: any[];
  }) {
    const res = await this.request('POST', '/secure/attack', args);

    return res;
  }

  public async addEmptyBaseBuilding(args: { baseId: number; spot: number }) {
    const res = await this.request(
      'POST',
      '/secure/addEmptyBaseBuilding',
      args,
    );

    return res;
  }

  public async addEmptyProductionBuilding(args: {
    baseId: number;
    spot: number;
  }) {
    const res = await this.request(
      'POST',
      '/secure/addEmptyProductionBuilding',
      args,
    );

    return res;
  }

  public async getProductionBundle(baseId: number) {
    const res = await this.request('POST', '/secure/getProductionBundle', {
      baseId,
    });

    return res;
  }

  public async startBuildingBase(args: {
    baseId: number;
    type: number;
    emptyId: number;
  }) {
    const res = await this.request('POST', '/secure/startBuildingBase', args);

    return res;
  }

  public async upgradeBaseBuilding(baseId: number, buildingId: number) {
    const res = await this.request('POST', '/secure/upgradeBaseBuilding', {
      baseId,
      baseBuildingId: buildingId,
      instant: false,
    });

    return res;
  }

  public async traderSend(args: {
    payload: {
      1: number;
      2: number;
      3: number;
      4: number;
    };
    receiverBaseId: number;
    senderBaseId: number;
  }) {
    const res = await this.request('POST', '/secure/traderSend', args);

    return res;
  }

  public async traderGet(baseId: number) {
    const res = await this.request('POST', '/secure/traderGet', {
      baseId,
    });

    return res;
  }

  // In milliseconds
  public getReadableResetTimerInMilliseconds() {
    return this.reset * 1000 - Date.now();
  }

  public async startBuildingProduction(args: {
    baseId: number;
    type: number;
    emptyId: number;
  }) {
    const res = await this.request(
      'POST',
      '/secure/startBuildingProduction',
      args,
    );

    return res;
  }

  public async upgradeBaseProductionBuilding(
    baseId: number,
    buildingId: number,
  ) {
    const res = await this.request(
      'POST',
      '/secure/upgradeProductionBuilding',
      {
        baseId,
        productionBuildingId: buildingId,
        instant: false,
      },
    );

    return res;
  }

  public async getReports(page: number) {
    const res = await this.request('POST', '/secure/getReports', {
      page,
    });

    return res;
  }

  public async deleteReportsByIds(ids: string[]) {
    const res = await this.request('POST', '/secure/deleteReportsByIds', {
      ids,
    });

    return res;
  }

  public async request(method: any, endpoint: any, data: any) {
    // sleep 100-300ms
    await new Promise((resolve) =>
      setTimeout(resolve, Math.floor(Math.random() * 200) + 100),
    );

    const url = `${Api.url}${endpoint}`;

    const headers: any = {
      // ':authority': 'api.pasilai.tech',
      // ':method': method,
      // ':path': endpoint,
      // ':scheme': 'https',
      accept: '*/*',
      'accept-encoding': 'gzip, deflate, br',
      'accept-language': 'en-US,en;q=0.9',
      'content-type': 'application/json',
      host: 'api.com',
      origin: 'https://quantica.space',
      referer: 'https://quantica.space/',
      'sec-ch-ua':
        '"Chromium";v="104", " Not A;Brand";v="99", "Google Chrome";v="104"',
      'sec-ch-ua-mobile': '?0',
      'sec-ch-ua-platform': 'Windows',
      'sec-fetch-dest': 'empty',
      'sec-fetch-mode': 'cors',
      'sec-fetch-site': 'same-site',
      'user-agent':
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/104.0.0.0 Safari/537.36',
    };

    if (this.token !== null) {
      headers['authorization'] = `Bearer ${this.token}`;
    }

    const options = {
      method,
      url,
      headers,
      data: undefined,
      httpsAgent: this.agent,
    };

    if (method === 'POST') {
      options.data = data;
    }

    try {
      if (this.lastRateLimitRemaining <= 2) {
        const randomCooldown = Math.floor(Math.random() * 100) + 0; // 1-2s

        console.log(
          new Date(),
          method,
          endpoint,
          this.lastRateLimitRemaining,
          this.getReadableResetTimerInMilliseconds(),
          `Rate limit reached, waiting ${randomCooldown}ms`,
        );

        await new Promise((resolve) => setTimeout(resolve, randomCooldown));
      } else {
        console.log(
          new Date(),
          method,
          endpoint,
          this.lastRateLimitRemaining,
          this.getReadableResetTimerInMilliseconds(),
        );
      }

      const res = await axios(options);

      if (res.status !== 200) {
        throw new Error(`${res.status} ${res.statusText}`);
      }

      this.lastRateLimitRemaining = res.headers['x-ratelimit-remaining'];
      this.reset = res.headers['x-ratelimit-reset'];

      return res.data;
    } catch (e) {
      //console.log('ERROR', e);
      throw e;
    }
  }
}
