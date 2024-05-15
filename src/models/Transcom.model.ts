import { CENTER_BUILDING_TYPE } from '../constants';
import { TradingService } from '../services/Trading.service';
import { Base } from './Base.model';
import { User } from './User.model';

export class Transcom {
  private readonly _user: User;
  private readonly _base: Base;

  public constructor(args: { user: User; base: Base }) {
    this._user = args.user;
    this._base = args.base;
  }

  public hasTranscom() {
    return !!this._base
      .getCenterBuildingsModel()
      .findByType(CENTER_BUILDING_TYPE.Transcom);
  }

  public isMaxLevel() {
    return this._base
      .getCenterBuildingsModel()
      .isMaxLevel(CENTER_BUILDING_TYPE.Transcom);
  }

  public async process() {
    try {
      await this.processRequestingTrade();

      if (this.hasTranscom()) {
        await this.calculateResourcesForEqualizer();
        await this.processSending();
      }
    } catch (e) {}
  }

  public async calculateResourcesForEqualizer() {
    if (!this.isMaxLevel()) {
      return;
    }

    if (
      this._base.getResources().getMaxTier1() /
        this._base.getResources().getMinTier1() >=
      1.05
    ) {
      await this._user.getApi().traderEqualise({
        baseId: this._base.getId(),
        equaliser: {
          r1: 25,
          r2: 25,
          r3: 25,
          r4: 25,
          r5: 25,
          r6: 25,
          r7: 25,
          r8: 25,
          r9: 25,
          r10: 25,
        },
        basic: true,
      });
    }

    if (
      this._base.getResources().getMaxTier2() /
        this._base.getResources().getMinTier2() >=
      1.05
    ) {
      await this._user.getApi().traderEqualise({
        baseId: this._base.getId(),
        equaliser: {
          r1: 25,
          r2: 25,
          r3: 25,
          r4: 25,
          r5: 25,
          r6: 25,
          r7: 25,
          r8: 25,
          r9: 25,
          r10: 25,
        },
        basic: false,
      });
    }
  }

  public async processRequestingTrade() {
    if (this._base.getResources().isTier1Above(200000)) {
      console.log(
        new Date(),
        this._user.getEmail(),
        this._base.getName(),
        'Enough resources >= 200k',
      );

      return;
    }

    if (
      this._base.getResources().getMaxTier1() /
        this._base.getStorage().getMinTier1() >
      0.9
    ) {
      console.log(
        new Date(),
        this._user.getEmail(),
        this._base.getName(),
        'Storage is almost full',
        this._base.getResources().getMaxTier1() /
          this._base.getStorage().getMinTier1(),
      );

      return;
    }

    if (TradingService.getInstance().getRequests().has(this._base.getId())) {
      console.log(
        new Date(),
        this._user.getEmail(),
        this._base.getName(),
        'Has requests',
      );

      return;
    }

    let need = Math.ceil(
      (this._base.getStorage().getMinTier1() -
        this._base.getResources().getMaxTier1()) /
        45000,
    );

    need = need > 4 ? 4 : need;

    if (need <= 0) {
      console.log(
        new Date(),
        this._user.getEmail(),
        this._base.getName(),
        'No need for resources',
        (this._base.getStorage().getMinTier1() -
          this._base.getResources().getMinTier1()) /
          45000,
      );

      return;
    }

    TradingService.getInstance().addRequest({
      baseId: this._base.getId(),
      need,
    });

    console.log(
      new Date(),
      this._user.getEmail(),
      this._base.getName(),
      'Requested resources',
      need,
      (this._base.getStorage().getMinTier1() -
        this._base.getResources().getMaxTier1()) /
        45000,
    );
  }

  public async processSending() {
    if (!this._user.isEmailConfirmed()) {
      console.log(
        new Date(),
        this._user.getEmail(),
        this._base.getName(),
        'Email not confirmed',
      );

      return;
    }

    if (
      !this._base
        .getCenterBuildingsModel()
        .isMaxLevel(CENTER_BUILDING_TYPE.Transcom)
    ) {
      console.log(
        new Date(),
        this._user.getEmail(),
        this._base.getName(),
        'Transcom is not max level',
      );

      return;
    }

    if (!this._base.getResources().isTier1Above(500000)) {
      console.log(
        new Date(),
        this._user.getEmail(),
        this._base.getName(),
        'Not enough resources',
      );

      return;
    }

    if (
      !TradingService.getInstance().hasAnyRequest({
        exludeBaseId: this._base.getId(),
      })
    ) {
      console.log(
        new Date(),
        this._user.getEmail(),
        this._base.getName(),
        'No requests',
      );

      return;
    }

    let traderResult = await this._user.getApi().traderGet(this._base.getId());

    if (!traderResult.success) {
      console.log(
        new Date(),
        this._user.getEmail(),
        this._base.getName(),
        'Failed to get trades',
        traderResult,
      );

      return;
    }

    if (traderResult.trades.length >= 4) {
      console.log(
        new Date(),
        this._user.getEmail(),
        this._base.getName(),
        'Transcom full',
      );

      return;
    }

    const freeTraders = 4 - traderResult.trades.length;

    for (let i = 0; i < freeTraders; i++) {
      const trade = TradingService.getInstance().getUnfulfilledRequest({
        exludeBaseId: this._base.getId(),
      });

      if (!trade) {
        return;
      }

      const result = await this._user.getApi().traderSend({
        receiverBaseId: trade.baseId,
        senderBaseId: this._base.getId(),
        payload: {
          1: 50000,
          2: 50000,
          3: 50000,
          4: 50000,
        },
      });

      if (!result.success) {
        console.log(
          new Date(),
          this._user.getEmail(),
          this._base.getName(),
          'Failed to send resources to',
          trade.baseId,
        );

        return;
      }

      const traderNewResult = await this._user
        .getApi()
        .traderGet(this._base.getId());

      if (!traderNewResult.success) {
        console.log(
          new Date(),
          this._user.getEmail(),
          this._base.getName(),
          'Failed to get new trades after sending resources to',
          trade.baseId,
        );

        return;
      }

      const newTradesOnly = traderNewResult.trades.filter(
        (trade: any) =>
          !traderResult.trades.find((t: any) => t.id === trade.id),
      );

      if (!newTradesOnly.length) {
        console.log(
          new Date(),
          this._user.getEmail(),
          this._base.getName(),
          'No new trades after sending resources to',
          trade.baseId,
        );

        return;
      }

      traderResult = traderNewResult;

      const updatedTrade = TradingService.getInstance().addTrade({
        id: newTradesOnly[0].id,
        baseId: trade.baseId,
        fromBaseId: this._base.getId(),
        finishAtTimestamp: newTradesOnly[0].finishesAt,
      });

      console.log(
        new Date(),
        this._user.getEmail(),
        this._base.getName(),
        'Sent resources to',
        trade.baseId,
        updatedTrade,
      );
    }
  }
}
