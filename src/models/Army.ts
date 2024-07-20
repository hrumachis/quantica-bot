import { CENTER_BUILDING_TYPE, ITroopTypes } from '../constants';
import { Base } from './Base.model';
import { PotionType } from './Potions';
import { User } from './User.model';

class TroopTrainTask {
  private readonly _amount: number;
  private readonly _type: string;
  private readonly _finishTimestamp: number;

  public constructor(args: {
    amount: number;
    type: string;
    finishTimestamp: number;
  }) {
    this._amount = args.amount;
    this._type = args.type;
    this._finishTimestamp = args.finishTimestamp;
  }

  public getAmount() {
    return this._amount;
  }

  public getType() {
    return this._type;
  }

  public getFinishTimestamp() {
    return this._finishTimestamp;
  }
}

export class Army {
  private _user: User;
  private readonly _base: Base;
  private _queue: TroopTrainTask[] = [];
  private _isPreset = false;

  public constructor(args: { user: User; base: Base }) {
    this._user = args.user;
    this._base = args.base;
  }

  public getMaxQueue() {
    return 10;
  }

  public hasBuilding() {
    return !!this._base
      .getCenterBuildingsModel()
      .findByType(CENTER_BUILDING_TYPE.Army);
  }

  public isMinimumRequiredLevel() {
    return (
      this._base
        .getCenterBuildingsModel()
        .getBuildingLevel(CENTER_BUILDING_TYPE.Army) >= 30
    );
  }

  public isQueueFull() {
    return this._queue.length >= this.getMaxQueue();
  }

  private removeDoneTasks() {
    this._queue = this._queue.filter(
      (task) => task.getFinishTimestamp() > Date.now(),
    );
  }

  public async preset() {
    const trainQueue = await this._user
      .getApi()
      .getQueueTroops(this._base.getId());

    if (!trainQueue.success) {
      throw new Error('Error getting troops queue');
    }

    this._queue = trainQueue.queue.map(
      (task) =>
        new TroopTrainTask({
          amount: task.meta.amount,
          type: task.meta.type,
          finishTimestamp: new Date(task.meta.endTime).getTime(),
        }),
    );
  }

  public async process() {
    try {
      if (!this.hasBuilding()) {
        console.log(
          new Date(),
          this._user.getEmail(),
          this._base.getName(),
          'Army:NoBuilding',
        );

        return;
      }

      if (!this.isMinimumRequiredLevel()) {
        console.log(
          new Date(),
          this._user.getEmail(),
          this._base.getName(),
          'Army:NotMaxLevel',
        );

        return;
      }

      if (!this._isPreset) {
        await this.preset();
        this._isPreset = true;
      }

      this.removeDoneTasks();

      if (this.isQueueFull()) {
        console.log(
          new Date(),
          this._user.getEmail(),
          this._base.getName(),
          'Army:QueueFull',
        );

        return;
      }

      if (this._base.isBuildingsMaxed()) {
        await this.trainT2Army();
      } else {
        await this.trainT1Army();
      }
    } catch (e: unknown) {
      if (e instanceof Error) {
        console.log(
          new Date(),
          this._user.getEmail(),
          this._base.getName(),
          e.message,
        );
      }
    }
  }

  private async trainT1Army() {
    if (!this._user.getPotions().hasPotion(PotionType.TrainingPotion)) {
      throw new Error('Army:TrainT1Army:NoTrainingPotion');
    }

    if (!this._base.isTier1ResourcesAbovePercentage(40)) {
      throw new Error('Army:TrainT1Army:NotEnoughT1Resources');
    }

    const availableTroops = await this._user.getApi().getAvailableTroops({
      baseId: this._base.getId(),
    });

    if (!availableTroops.success) {
      throw new Error('Army:TrainT1Army:ErrorGettingAvailableTroops');
    }

    // Get highest available t1 troop
    const troop =
      availableTroops._availableTroops.t5 ||
      availableTroops._availableTroops.t4 ||
      availableTroops._availableTroops.t3 ||
      availableTroops._availableTroops.t2 ||
      availableTroops._availableTroops.t1;

    if (!troop) {
      throw new Error('Army:TrainT1Army:NoType1');
    }

    const maxResourceCost = Math.max(
      troop.cost.r1,
      troop.cost.r2,
      troop.cost.r3,
      troop.cost.r4,
    );

    const amount = Math.floor(
      this._base.getResources().getMinTier1() / maxResourceCost,
    );

    if (amount === 0) {
      throw new Error('Army:TrainT1Army:NotEnoughResources:0');
    }

    await this.trainTroops({
      type: troop.type,
      time: troop.time,
      amount: amount,
    });
  }

  private async trainT2Army() {
    if (!this._user.getPotions().hasPotion(PotionType.TrainingPotion)) {
      throw new Error('Army:TrainT2Army:NoTrainingPotion');
    }

    if (!this._base.isTier2ResourcesFull()) {
      throw new Error('Army:TrainT2Army:T2IsNotFull');
    }

    const availableTroops = await this._user.getApi().getAvailableTroops({
      baseId: this._base.getId(),
    });

    if (!availableTroops.success) {
      throw new Error('Army:TrainT2Army:ErrorGettingAvailableTroops');
    }

    const troopT10 = availableTroops._availableTroops.t10;

    if (!troopT10) {
      throw new Error('Army:TrainT2Army:NoType8');
    }

    const maxResourceCost = Math.max(
      troopT10.cost.r5,
      troopT10.cost.r6,
      troopT10.cost.r7,
      troopT10.cost.r8,
    );

    const amount = Math.floor(
      this._base.getResources().getMinTier2() / maxResourceCost,
    );

    if (amount === 0) {
      throw new Error('Army:TrainT2Army:NotEnoughResources:0');
    }

    await this.trainTroops({
      type: troopT10.type,
      time: troopT10.time,
      amount,
    });
  }

  private async trainTroops(args: {
    type: ITroopTypes;
    time: number;
    amount: number;
  }) {
    if (!this._user.getPotions().hasPotion(PotionType.TrainingPotion)) {
      throw new Error('Army:trainTroops:NoTrainingPotion');
    }

    if (!this._user.getPotions().isActive(PotionType.TrainingPotion)) {
      args.time = Math.ceil(args.time / 2);
    }

    if (!this._user.getPotions().isActive(PotionType.TrainingPotion)) {
      if (this._user.getPotions().hasPotion(PotionType.TrainingPotion)) {
        await this._user.getPotions().usePotion(PotionType.TrainingPotion);
      }
    }

    const training = await this._user.getApi().submitTrainingTroops({
      baseId: this._base.getId(),
      type: args.type,
      amount: args.amount,
    });

    if (!training.success) {
      throw new Error(`Army:trainTroops:ErrorTrainingTroops ${training.error}`);
    }

    const totalSeconds = args.time * args.amount;

    this._queue.push(
      new TroopTrainTask({
        amount: args.amount,
        type: args.type,
        finishTimestamp: Date.now() + totalSeconds * 1000,
      }),
    );

    console.log(
      new Date(),
      this._user.getEmail(),
      this._base.getName(),
      'Army:trainTroops',
      args.type,
    );
  }
}
