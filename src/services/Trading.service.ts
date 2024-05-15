export interface ITradeRequest {
  baseId: number;
  need: number;
  trades: {
    id: number;
    completed: boolean;
    fromBaseId: number;
    finishAtTimestamp: number;
  }[];
}

export class TradingService {
  private static instance: TradingService;
  private _requests: Map<number, ITradeRequest> = new Map();

  public static getInstance() {
    if (!TradingService.instance) {
      TradingService.instance = new TradingService();
    }

    return TradingService.instance;
  }

  public getRequests() {
    return this._requests;
  }

  public addRequest(args: { baseId: number; need: number }) {
    const { baseId, need } = args;

    this._requests.set(baseId, {
      baseId,
      need,
      trades: [],
    });
  }

  public getUnfulfilledRequest(args: { exludeBaseId: number }) {
    for (const request of this._requests.values()) {
      if (request.baseId === args.exludeBaseId) {
        continue;
      }

      if (request.need <= request.trades.length) {
        continue;
      }

      return request;
    }

    return null;
  }

  public hasAnyRequest(args: { exludeBaseId: number }) {
    for (const request of this._requests.values()) {
      if (request.baseId === args.exludeBaseId) {
        continue;
      }

      if (request.need <= request.trades.length) {
        continue;
      }

      return true;
    }

    return false;
  }

  public addTrade(args: {
    id: number;
    baseId: number;
    fromBaseId: number;
    finishAtTimestamp: number;
  }) {
    const { id, baseId, fromBaseId, finishAtTimestamp } = args;
    const request = this._requests.get(baseId);

    if (!request) {
      return;
    }

    request.trades.push({
      id,
      fromBaseId,
      finishAtTimestamp,
      completed: false,
    });

    return request;
  }

  public tryFulfillRequest(baseId: number) {
    const request = this._requests.get(baseId);

    if (!request) {
      return;
    }

    // Check if need is being met
    if (request.need > request.trades.length) {
      return;
    }

    // check if all trades completed
    for (const trade of request.trades) {
      if (!trade.completed) {
        return;
      }
    }

    this._requests.delete(baseId);
  }

  public process() {
    for (const request of this._requests.values()) {
      if (!request.trades.length) {
        continue;
      }

      for (const trade of request.trades) {
        if (trade.finishAtTimestamp > Date.now()) {
          continue;
        }

        trade.completed = true;

        this.tryFulfillRequest(request.baseId);
      }
    }
  }
}
