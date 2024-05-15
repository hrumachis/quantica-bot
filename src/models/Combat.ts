import { PotionType } from './Potions';
import { User } from './User.model';

const targetBaseIds = [158415, 158529, 162766];

export class Combat {
  private _user: User;
  private _nextCombatTimestamp: number = Date.now();
  private _overhelmSendTimeout: number = Date.now();

  public constructor(args: { user: User }) {
    this._user = args.user;
  }

  public isReady(): boolean {
    return Date.now() >= this._nextCombatTimestamp;
  }

  public isOverhelmReady(): boolean {
    return Date.now() >= this._overhelmSendTimeout;
  }

  public async process(args: { baseId: number }) {
    try {
      if (!this.isReady()) {
        return;
      }

      if (this._user.getExpeditions().isDoingExpeditions()) {
        return;
      }

      if (!this._user.getPotions().isActive(PotionType.LuckPotion)) {
        if (this._user.getPotions().hasPotion(PotionType.LuckPotion)) {
          await this._user.getPotions().usePotion(PotionType.LuckPotion);
        }
      }

      await this.attackWeakestComet({
        baseId: args.baseId,
      });
    } catch (e) {}
  }

  public async processEnemyOverhelm(args: {
    baseId: number;
    isMainBase: boolean;
  }) {
    const baseInfo = await this._user.getApi().getBaseBundle(args.baseId);

    if (!baseInfo) {
      console.log(new Date(), 'processEnemyOverhelm', 'No base info found');

      return;
    }

    const countAttacks =
      baseInfo.baseBuildings.filter((item: any) => {
        if (!item.meta.message) {
          return false;
        }

        if (item.meta.message.includes('Attacking')) {
          return true;
        }

        return false;
      }) ?? [];

    console.log(new Date(), 'processEnemyOverhelm', countAttacks.length);

    if (
      (countAttacks.length >= 10 && !args.isMainBase) ||
      (countAttacks.length >= 9 && args.isMainBase)
    ) {
      return;
    }

    const randomEnemyBaseId =
      targetBaseIds[Math.floor(Math.random() * targetBaseIds.length)];

    console.log(
      new Date(),
      'processEnemyOverhelm:randomEnemyBaseId',
      randomEnemyBaseId,
    );

    const info = await this._user.getApi().getMovementInfo({
      baseId: args.baseId,
      mode: 'attack',
      targetBaseId: randomEnemyBaseId,
    });

    console.log(
      new Date(),
      'processEnemyOverhelm:getMovementInfo',
      info.troops,
    );

    if (!info) {
      return;
    }

    let notEnoughForStrongAttack = false;
    const chanceIfStrongAttacker = Math.random() < 0.2;

    if (args.isMainBase) {
      if (chanceIfStrongAttacker) {
        // from 20k to 30k
        info.troops[0].selectedCount =
          Math.floor(Math.random() * 10000) + 20000;

        // from 5k to 9k
        info.troops[2].selectedCount = Math.floor(Math.random() * 4000) + 5000;

        console.log(
          new Date(),
          'processEnemyOverhelm:strongAttack',
          info.troops[0].selectedCount,
          info.troops[2].selectedCount,
        );
      }

      // Check if we have enough troops for strong attack
      if (info.troops[0].selectedCount > info.troops[0].count) {
        notEnoughForStrongAttack = true;
      }

      if (info.troops[2].selectedCount > info.troops[2].count) {
        notEnoughForStrongAttack = true;
      }
    }

    if (
      !args.isMainBase ||
      notEnoughForStrongAttack ||
      !chanceIfStrongAttacker
    ) {
      info.troops[0].selectedCount = 0;
      info.troops[2].selectedCount = 0;

      if (info.troops[4].count > 0) {
        info.troops[4].selectedCount = 1; // Select 1 Quantum unit
        info.troops[4].spd = 1500; // Select 1 Quantum unit
      } else if (info.troops[1].count > 0) {
        info.troops[0].selectedCount = 1; // Select 1 Hyperion unit
      } else if (info.troops[0].count > 0) {
        info.troops[2].selectedCount = 1; // Select 1 Neptun unit
      } else {
        return;
      }

      console.log(
        new Date(),
        'processEnemyOverhelm:weakAttack',
        info.troops[0].selectedCount,
        info.troops[2].selectedCount,
        info.troops[4].selectedCount,
      );
    }

    // attack
    const res = await this._user.getApi().attack({
      fromBaseId: args.baseId,
      toBaseId: randomEnemyBaseId,
      troops: info.troops,
    });

    console.log(new Date(), 'processEnemyOverhelm:attack', res);
  }

  public async attackWeakestComet(args: { baseId: number }): Promise<any> {
    try {
      const target = await this._user.getWorld().findWeakestComet({
        baseId: args.baseId,
      });

      console.log(new Date(), 'attackWeakestComet:findWeakestComet', target);

      if (!target) {
        console.log(new Date(), 'attackWeakestComet', 'No comet found');

        return;
      }

      const info = await this._user.getApi().getMovementInfo({
        baseId: args.baseId,
        mode: 'attack',
        targetBaseId: target.baseId,
      });

      console.log(new Date(), 'attackWeakestComet:getMovementInfo', info.trops);

      if (!info) {
        console.log(new Date(), 'attackWeakestComet', 'No movement info found');

        return;
      }

      const heroUnit = info.troops.find((unit: any) => unit.type === 'hero');

      if (!heroUnit) {
        this._nextCombatTimestamp = Date.now() + 1000 * 60 * 1; // 2 minutes
        console.log(new Date(), 'attackWeakestComet', 'No hero unit found');

        return;
      }

      if (heroUnit.count <= 0) {
        this._nextCombatTimestamp = Date.now() + 1000 * 60 * 1; // 2 minutes

        console.log(
          new Date(),
          'attackWeakestComet',
          `Hero unit is not here, next attack in 2 minutes`,
        );

        return;
      }

      const attackTimeSeconds = await this.selectTroopsAndCheckCombatInfo({
        baseId: args.baseId,
        troops: info.troops,
        distance: info.distance,
        target,
      });

      console.log(
        new Date(),
        'attackWeakestComet:selectTroopsAndCheckCombatInfo',
        attackTimeSeconds,
      );

      if (!attackTimeSeconds) {
        return;
      }

      const res = await this._user.getApi().attack({
        fromBaseId: args.baseId,
        toBaseId: target.baseId,
        troops: info.troops,
      });

      console.log(new Date(), 'attackWeakestComet:attack', res);

      if (res.success) {
        this._nextCombatTimestamp = Date.now() + 1000 * attackTimeSeconds * 2; // 5 minutes
      }
    } catch (e) {
      console.error(new Date(), 'attackWeakestComet:error', e);
    }
  }

  public async selectTroopsAndCheckCombatInfo(args: {
    baseId: number;
    distance: number;
    troops: any;
    target: any;
  }) {
    const { baseId, troops, target, distance } = args;

    troops[10].selectedCount = 1; // Select 1 hero unit
    troops[9].selectedCount = troops[9].count; // Select all Quantum units
    troops[4].selectedCount = troops[4].count; // Select all Hyperion units

    const combatInfo = await this._user.getApi().getAttackTimeSecondsAndPower({
      baseId: baseId,
      distance: distance,
      troops: troops,
    });

    const attackerPower = combatInfo.totalAtkPower / 5;
    const defenderPower = target.recommendedAttackPower;

    if (attackerPower < defenderPower) {
      console.log(
        new Date(),
        'attackWeakestComet',
        'Power is not enough',
        combatInfo.totalAtkPower,
        attackerPower,
        defenderPower,
      );

      return false;
    }

    return combatInfo.time;
  }
}
