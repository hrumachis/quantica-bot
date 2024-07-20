import axios from 'axios';
import https from 'https';
import { PotionType } from './models/Potions';
import { RESEARCH_TYPE } from './models/Laboratory';
import { ITroopTypes } from './constants';

process.env.NODE_TLS_REJECT_UNAUTHORIZED = 'false';

type ITier1Resource = {
  r1: number;
  r2: number;
  r3: number;
  r4: number;
};

type ITier2Resource = {
  r5: number;
  r6: number;
  r7: number;
  r8: number;
};

type IAllTierResource = ITier1Resource & ITier2Resource & ITier3Resource;

type ITier3Resource = {
  r9: number;
  r10: number;
};

type ISuccessResponse<T> = {
  success: true;
} & T;

type IFailedResponse = {
  success: false;
};

export class Api {
  private static readonly url = 'https://api.quantica.space';
  private token: string | null = null;
  private lastRateLimitRemaining = 10;
  private reset = 0;

  private agent = new https.Agent({
    rejectUnauthorized: false,
  });

  public async login(email: string, password: string) {
    const res = await this.request<any>('POST', '/login', { email, password });

    this.token = res.token;

    return res;
  }

  public async logout() {
    return this.request<any>('POST', '/secure/logout', {});
  }

  public async traderEqualise(args: {
    equaliser: IAllTierResource;
    baseId: number;
    basic: boolean;
  }) {
    return this.request<any>('POST', '/secure/traderEqualise', args);
  }

  public async getQueueTroops(baseId: number) {
    return this.requestSuccessEndpoint<{
      queue: {
        id: string;
        userId: number;
        baseId: number;
        meta: {
          id: number;
          amount: number;
          amountCompleted: number;
          endTime: string;
          type: string;
          time: number;
        };
      }[];
    }>('POST', '/secure/getQueueTroops', {
      baseId,
    });
  }

  public async getAvailableTroops(args: { baseId: number }) {
    return this.requestSuccessEndpoint<{
      _availableTroops: {
        [Key in 't1' | 't2' | 't3' | 't4' | 't5']?: {
          cost: ITier1Resource;
          time: number;
          type: ITroopTypes;
        };
      } & {
        [Key in 't6' | 't7' | 't8' | 't9' | 't10']?: {
          cost: ITier2Resource;
          time: number;
          type: ITroopTypes;
        };
      };
    }>('POST', '/secure/getAvailableTroops', args);
  }

  public async submitTrainingTroops(args: {
    baseId: number;
    type: string;
    amount: number;
  }) {
    return this.request<any>('POST', '/secure/submitTrainingTroops', args);
  }

  public async converterConvert(args: {
    baseId: number;
    amount: number;
    resourceType: number;
  }) {
    return this.request<any>('POST', '/secure/converterConvert', args);
  }

  public async converterGet(args: { baseId: number }) {
    return this.request<any>('POST', '/secure/converterGet', args);
  }

  public async donateClan(args: {
    baseId: number;
    payload: Partial<IAllTierResource>;
  }) {
    return this.request<any>('POST', '/secure/donateClan', args);
  }

  public async activatePotion(type: PotionType) {
    return this.request<any>('POST', '/secure/activatePotion', {
      id: type.toString(),
    });
  }

  public async claimChest() {
    return this.request<any>('POST', '/secure/claimChest', {});
  }

  public async claimEventCoins() {
    return this.request<any>('POST', '/secure/claimEvent', {});
  }

  public async starforge(id: string) {
    const res = await this.request<any>('POST', '/secure/trainRPG', {
      key: id,
    });

    return res;
  }

  public async getBaseInventory(baseId: number) {
    const res = await this.request<any>('POST', '/secure/getBaseInventory', {
      baseId,
    });

    return res;
  }

  public async getBaseBundle(baseId: number) {
    const res = await this.request<{
      baseBuildings: any;
      buildings: any;
      inventory: any;
      totalWorkers: number;
      troops: {
        hero: number;
      };
    }>('POST', '/secure/getBaseBundle', {
      baseId,
    });

    return res;
  }

  public async getExpeditions() {
    const res = await this.request<any>('GET', '/secure/getExpeditions', {});

    return res;
  }

  public async startExpedition(expedition: string) {
    const res = await this.request<any>('POST', '/secure/startExpedition', {
      expedition,
    });

    return res;
  }

  public async healHero() {
    const res = await this.request<any>('POST', '/secure/healHero', {});

    return res;
  }

  public async getUser() {
    const res = await this.request<any>('GET', '/secure/getUser', {});

    return res;
  }

  public async getPotions() {
    const res = await this.request<any>('GET', '/secure/getPotions', {});

    return res;
  }

  public async getRPG() {
    const res = await this.request<any>('GET', '/secure/getRPG', {});

    return res;
  }

  public async getSupportPerks() {
    const res = await this.request<{
      perks: any;
    }>('GET', '/secure/getSupportPerks', {});

    return res;
  }

  public async trainRPG(skill: string) {
    const res = await this.request<any>('POST', '/secure/trainRPG', {
      key: skill,
    });

    return res;
  }

  public async useItem(item: number, value: string) {
    const res = await this.request<any>('POST', '/secure/useItem', {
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
    const res = await this.request<any>(
      'POST',
      '/secure/getWeakestTargets',
      args,
    );

    return res;
  }

  public async getMovementInfo(args: {
    baseId: number;
    mode: string;
    targetBaseId: number;
  }) {
    const res = await this.request<any>(
      'POST',
      '/secure/getMovementInfo',
      args,
    );

    return res;
  }

  public async getAttackTimeSecondsAndPower(args: {
    baseId: number;
    distance: number;
    troops: any[];
  }) {
    const res = await this.request<any>(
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
    const res = await this.request<any>('POST', '/secure/attack', args);

    return res;
  }

  public async addEmptyBaseBuilding(args: { baseId: number; spot: number }) {
    const res = await this.request<any>(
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
    const res = await this.request<any>(
      'POST',
      '/secure/addEmptyProductionBuilding',
      args,
    );

    return res;
  }

  public async getQueueLab(baseId: number) {
    return this.request<{
      queue: (
        | { action: RESEARCH_TYPE.Upgrade; finishesAt: string; id: number }
        | { action: RESEARCH_TYPE.Research; finishesAt: string; id: number }
      )[];
    }>('POST', '/secure/getQueueLab', {
      baseId,
    });
  }

  public async submitResearchLab(baseId: number) {
    return this.request('POST', '/secure/submitResearchLab', {
      baseId,
    });
  }

  public async getAvailableStuffLab(baseId: number) {
    return this.request<{
      _availableTroops: (
        | {
            researched: false;
            type: string;
            requireLabLvl: number;
            research_price: ITier1Resource | ITier2Resource;
            research_time: number;
          }
        | {
            researched: true;
            type: string;
            atk_price: ITier1Resource | ITier2Resource;
            atk_time: number;
            def_price: ITier1Resource | ITier2Resource;
            def_time: number;
            spd_price: ITier1Resource | ITier2Resource;
            spd_time: number;
          }
      )[];
    }>('POST', '/secure/getAvailableStuffLab', {
      baseId,
    });
  }

  public async getProductionBundle(baseId: number) {
    return this.request<{
      productionBuildings: any;
    }>('POST', '/secure/getProductionBundle', {
      baseId,
    });
  }

  public async startBuildingBase(args: {
    baseId: number;
    type: number;
    emptyId: number;
  }) {
    const res = await this.request<any>(
      'POST',
      '/secure/startBuildingBase',
      args,
    );

    return res;
  }

  public async upgradeBaseBuilding(baseId: number, buildingId: number) {
    const res = await this.request<any>('POST', '/secure/upgradeBaseBuilding', {
      baseId,
      baseBuildingId: buildingId,
      instant: false,
    });

    return res;
  }

  public async downgradeBaseBuilding(baseId: number, buildingId: number) {
    const res = await this.request<any>(
      'POST',
      '/secure/downgradeBaseBuilding',
      {
        baseId,
        baseBuildingId: buildingId,
      },
    );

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
    return this.request<any>('POST', '/secure/traderSend', args);
  }

  public async traderGet(baseId: number) {
    return this.request<{
      trades: any;
    }>('POST', '/secure/traderGet', {
      baseId,
    });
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
    return this.request<any>('POST', '/secure/startBuildingProduction', args);
  }

  public async upgradeBaseProductionBuilding(
    baseId: number,
    buildingId: number,
  ) {
    return this.request<any>('POST', '/secure/upgradeProductionBuilding', {
      baseId,
      productionBuildingId: buildingId,
      instant: false,
    });
  }

  public async getReports(page: number) {
    return this.request<any>('POST', '/secure/getReports', {
      page,
    });
  }

  public async deleteReportsByIds(ids: string[]) {
    return this.request<any>('POST', '/secure/deleteReportsByIds', {
      ids,
    });
  }

  public async requestSuccessEndpoint<T>(
    method: any,
    endpoint: any,
    data: any,
  ) {
    return this.request<ISuccessResponse<T> | IFailedResponse>(
      method,
      endpoint,
      data,
    );
  }

  public async request<T>(method: any, endpoint: any, data: any): Promise<T> {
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
