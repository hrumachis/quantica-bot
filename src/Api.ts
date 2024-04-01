import axios from 'axios';
import https from 'https';

process.env.NODE_TLS_REJECT_UNAUTHORIZED = 'false';

export class Api {
  private static url = 'https://api.quantica.space';
  private static token: string | null = null;

  private static agent = new https.Agent({
    rejectUnauthorized: false,
  });

  public static async login(email: string, password: string) {
    const res = await this.request('POST', '/login', { email, password });

    this.token = res.token;

    return res;
  }

  public static async logout() {
    const res = await this.request('POST', '/secure/logout', {});

    return res;
  }

  public static async claimChest(baseId: string) {
    const res = await this.request('POST', '/secure/claimChest', {
      baseId,
    });

    return res;
  }

  public static async getBaseInventory(baseId: string) {
    const res = await this.request('POST', '/secure/getBaseInventory', {
      baseId,
    });

    return res;
  }

  public static async getBaseBundle(baseId: string) {
    const res = await this.request('POST', '/secure/getBaseBundle', {
      baseId,
    });

    return res;
  }

  public static async getProductionBundle(baseId: string) {
    const res = await this.request('POST', '/secure/getProductionBundle', {
      baseId,
    });

    return res;
  }

  public static async upgradeBaseBuilding(baseId: string, buildingId: string) {
    const res = await this.request('POST', '/secure/upgradeBaseBuilding', {
      baseId,
      baseBuildingId: buildingId,
    });

    return res;
  }

  public static async upgradeBaseProductionBuilding(
    baseId: string,
    buildingId: string,
  ) {
    const res = await this.request(
      'POST',
      '/secure/upgradeProductionBuilding',
      {
        baseId,
        productionBuildingId: buildingId,
      },
    );

    return res;
  }

  public static async request(method: any, endpoint: any, data: any) {
    const url = `${this.url}${endpoint}`;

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
      data,
      httpsAgent: this.agent,
    };

    //console.log(options);

    try {
      const res = await axios(options);

      if (res.status !== 200) {
        throw new Error(`${res.status} ${res.statusText}`);
      }

      return res.data;
    } catch (e) {
      //console.log('ERROR', e);
      throw e;
    }
  }
}
