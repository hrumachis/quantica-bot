import axios from 'axios';
import https from 'https';
import { PotionType } from './models/Potions';

process.env.NODE_TLS_REJECT_UNAUTHORIZED = 'false';

export class Api {
  private static readonly url = 'https://api.quantica.space';
  private token: string | null = null;
  private lastRateLimitRemaining = 10;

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

  public async activatePotion(type: PotionType) {
    const res = await this.request('POST', '/secure/activatePotion', {
      id: type.toString(),
    });

    return res;
  }

  public async claimChest() {
    const res = await this.request('POST', '/secure/claimChest', {});

    return res;
  }

  public async claimEventCoins() {
    const res = await this.request('POST', '/secure/claimEvent', {});

    return res;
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

  public async getUser() {
    const res = await this.request('GET', '/secure/getUser', {});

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

  public async request(method: any, endpoint: any, data: any) {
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
      if (this.lastRateLimitRemaining < 8) {
        console.log('Rate limit reached, waiting 1s');

        await new Promise((resolve) => setTimeout(resolve, 1000));
      }

      const res = await axios(options);

      if (res.status !== 200) {
        throw new Error(`${res.status} ${res.statusText}`);
      }

      this.lastRateLimitRemaining = res.headers['x-ratelimit-remaining'];

      return res.data;
    } catch (e) {
      //console.log('ERROR', e);
      throw e;
    }
  }
}
