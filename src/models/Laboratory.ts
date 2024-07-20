import { CENTER_BUILDING_TYPE } from '../constants';
import { Base } from './Base.model';
import { PotionType } from './Potions';
import { User } from './User.model';

export enum RESEARCH_TYPE {
  Upgrade = 'upgrade',
  Research = 'research',
}

class ResearchTask {
  private readonly _finishTimestamp: number;
  private readonly _researchType: RESEARCH_TYPE;

  public constructor(args: {
    finishTimestamp: number;
    researchType: RESEARCH_TYPE;
  }) {
    this._finishTimestamp = args.finishTimestamp;
    this._researchType = args.researchType;
  }

  public getFinishTimestamp() {
    return this._finishTimestamp;
  }

  public getResearchType() {
    return this._researchType;
  }
}

export class Laboratory {
  private readonly _user: User;
  private readonly _base: Base;
  private _allResearched: boolean = false;
  private _queue: ResearchTask[] = [];
  private _isPreset: boolean = false;

  public constructor(args: { user: User; base: Base }) {
    this._user = args.user;
    this._base = args.base;
  }

  public hasBuilding() {
    return !!this._base
      .getCenterBuildingsModel()
      .findByType(CENTER_BUILDING_TYPE.Laboratory);
  }

  public hasQueueSpace() {
    return this._queue.length < this.calcMaxQueue();
  }

  public hasResearchTaskInProgress() {
    const task = this._queue.find(
      (researchTask) =>
        researchTask.getResearchType() === RESEARCH_TYPE.Research,
    );

    if (!task) {
      return false;
    }

    return task.getFinishTimestamp() > Date.now();
  }

  public isMaxLevel() {
    return this._base
      .getCenterBuildingsModel()
      .isMaxLevel(CENTER_BUILDING_TYPE.Laboratory);
  }

  public getLevel() {
    return this._base
      .getCenterBuildingsModel()
      .getBuildingLevel(CENTER_BUILDING_TYPE.Laboratory);
  }

  public calcMaxQueue() {
    if (this.getLevel() >= 16) {
      return 4;
    }

    if (this.getLevel() >= 11) {
      return 3;
    }

    if (this.getLevel() >= 6) {
      return 2;
    }

    return 1;
  }

  public async process() {
    try {
      if (!this.hasBuilding()) {
        throw new Error('Laboratory:NoBuilding');
      }

      if (!this._isPreset) {
        await this.preset();

        this._isPreset = true;
      }

      this.removeDoneTasks();

      if (this._allResearched) {
        throw new Error('Laboratory:AllResearched');
      }

      if (!this.hasQueueSpace()) {
        throw new Error('Laboratory:QueueFull');
      } else {
        console.log(
          new Date(),
          this._user.getEmail(),
          this._base.getName(),
          `Laboratory:QueueSpace:check-space:${
            this._queue.length
          }/${this.calcMaxQueue()}`,
        );
      }

      if (!this._user.getPotions().isActive(PotionType.MindPotion)) {
        if (!this._user.getPotions().hasPotion(PotionType.MindPotion)) {
          throw new Error('Laboratory:NoMindPotion');
        }
      }

      await this.checkForResearches();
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

  private removeDoneTasks() {
    console.log(
      new Date(),
      this._user.getEmail(),
      this._base.getName(),
      `Laboratory:RemoveDoneTasks:before`,
      this._queue,
    );

    this._queue = this._queue.filter(
      (researchTask) => researchTask.getFinishTimestamp() > Date.now(),
    );

    console.log(
      new Date(),
      this._user.getEmail(),
      this._base.getName(),
      `Laboratory:RemoveDoneTasks:after`,
      this._queue,
    );
  }

  private async preset() {
    const labQueue = await this._user.getApi().getQueueLab(this._base.getId());

    console.log(
      new Date(),
      this._user.getEmail(),
      this._base.getName(),
      `Laboratory:preset:Queue`,
      labQueue,
    );

    for (const labTask of labQueue.queue) {
      this._queue.push(
        new ResearchTask({
          finishTimestamp: new Date(labTask.finishesAt).getTime(),
          researchType: labTask.action,
        }),
      );
    }

    console.log(
      new Date(),
      this._user.getEmail(),
      this._base.getName(),
      `Laboratory:preset:finished`,
      this._queue,
    );
  }

  private async checkForResearches() {
    if (this.hasResearchTaskInProgress()) {
      throw `Laboratory:ResearchInProgress`;
    }

    console.log(
      new Date(),
      this._user.getEmail(),
      this._base.getName(),
      `Laboratory:QueueLength`,
      this._queue,
      this._queue.length,
    );

    const availableStuff = await this._user
      .getApi()
      .getAvailableStuffLab(this._base.getId());

    if (availableStuff._availableTroops.length === 0) {
      throw new Error('Laboratory:NoAvailableStuff');
    }

    const troopsLength = availableStuff._availableTroops.length;
    const lastTroop = availableStuff._availableTroops[troopsLength - 1];

    if (lastTroop.researched) {
      this._allResearched = true;

      console.log(
        new Date(),
        this._user.getEmail(),
        this._base.getName(),
        `Laboratory:AllResearched`,
      );

      return;
    }

    const cost = lastTroop.research_price;

    if ('r1' in cost) {
      const maxPrice = Math.max(cost.r1, cost.r2, cost.r3, cost.r4) * 0.5; // half because of potion

      if (!this._base.getResources().isTier1Above(maxPrice)) {
        throw new Error(`Laboratory:NotEnoughResources`);
      }
    } else {
      const maxPrice = Math.max(cost.r5, cost.r6, cost.r7, cost.r8) * 0.5; // half because of potion

      if (!this._base.getResources().isTier2Above(maxPrice)) {
        throw new Error(`Laboratory:NotEnoughResources`);
      }
    }

    const finishTimestamp =
      Date.now() + lastTroop.research_time * 1000 * 0.5 + 5000;

    const newResearchTask = new ResearchTask({
      finishTimestamp,
      researchType: RESEARCH_TYPE.Research,
    });

    if (!this._user.getPotions().isActive(PotionType.MindPotion)) {
      if (this._user.getPotions().hasPotion(PotionType.MindPotion)) {
        await this._user.getPotions().usePotion(PotionType.MindPotion);
      }
    }

    await this._user.getApi().submitResearchLab(this._base.getId());

    this._queue.push(newResearchTask);

    console.log(
      new Date(),
      this._user.getEmail(),
      this._base.getName(),
      `Laboratory:ResearchStarted`,
    );
  }
}
