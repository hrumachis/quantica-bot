import {
  BUILDING_NAME,
  BUILDING_PRODUCTION_NAME,
  CENTER_BUILDING_TYPE,
  MINE_BUILDING_TYPE,
} from '../constants';
import { Buildings } from './Buildings.model';
import { Production } from './Production.model';
import { Resources } from './Resources.model';
import { Storage } from './Storage.model';
import { Tasks } from './Tasks.model';
import { User } from './User.model';

export class UpgradeCentralTask {
  static async do(buildings: Buildings, base: Base) {
    const central = buildings.findByType(CENTER_BUILDING_TYPE.Central);

    if (!central) {
      const emptySpot = buildings.findByType(CENTER_BUILDING_TYPE.EmptySpot);

      if (!emptySpot) {
        return false;
      }

      if (!base.getResources().isTier1Above(100)) {
        return true;
      }

      await base.startBuilding({
        emptySpotId: emptySpot.id,
        buildingType: CENTER_BUILDING_TYPE.Central,
      });

      return true;
    }

    if (central.upgrading) {
      return false;
    }

    if (central.level >= central.maxLevel) {
      return false;
    }

    if (central.level >= 12) {
      return false;
    }

    if (!base.getResources().isTier1Above(1000)) {
      return true;
    }

    await base.upgradeBuilding(central.id);

    return true;
  }
}

export class BuildStorageTask {
  static async do(buildings: Buildings, base: Base) {
    let count = buildings.getHigherDiffCount([
      CENTER_BUILDING_TYPE.CarbonStorage,
      CENTER_BUILDING_TYPE.TitaniumStorage,
      CENTER_BUILDING_TYPE.AntimatterStorage,
      CENTER_BUILDING_TYPE.DarkEssenceStorage,
    ]);

    if (count <= 0) {
      count = 4;
    }

    const emptySpotCount = buildings.getCountByType(
      CENTER_BUILDING_TYPE.EmptySpot,
    );

    // console.log(
    //   base.getUser().getEmail(),
    //   base.getName(),
    //   'BuildStorageTask:emptySpotCount',
    //   emptySpotCount,
    //   count,
    // );

    if (emptySpotCount < count) {
      return false;
    }

    const building = buildings.getLowestCountByTypes([
      CENTER_BUILDING_TYPE.CarbonStorage,
      CENTER_BUILDING_TYPE.TitaniumStorage,
      CENTER_BUILDING_TYPE.AntimatterStorage,
      CENTER_BUILDING_TYPE.DarkEssenceStorage,
    ]);

    const totalCount = buildings.getTotalCount();

    if (building.count > 0 && totalCount < 15) {
      return false;
    }

    const emptySpot = buildings.findByType(CENTER_BUILDING_TYPE.EmptySpot);

    if (!emptySpot) {
      return false;
    }

    if (!base.getResources().isTier1Above(100)) {
      return true;
    }

    await base.startBuilding({
      emptySpotId: emptySpot.id,
      buildingType: building.type,
    });

    return true;
  }
}

export class UpgradeStoragesTask {
  static async do(buildings: Buildings, base: Base) {
    // Check for t2 first
    const buildingT2 = buildings.findLowestLevelByTypes([
      CENTER_BUILDING_TYPE.DiamondsStorage,
      CENTER_BUILDING_TYPE.DioxideStorage,
      CENTER_BUILDING_TYPE.GravitonsStorage,
      CENTER_BUILDING_TYPE.DarkMatterStorage,
    ]);

    if (buildingT2) {
      try {
        await base.upgradeBuilding(buildingT2.id);

        return;
      } catch (e) {}
    }

    const building = buildings.findLowestLevelByTypes([
      CENTER_BUILDING_TYPE.CarbonStorage,
      CENTER_BUILDING_TYPE.TitaniumStorage,
      CENTER_BUILDING_TYPE.AntimatterStorage,
      CENTER_BUILDING_TYPE.DarkEssenceStorage,
    ]);

    if (building) {
      await base.upgradeBuilding(building.id);
    }
  }
}

export class BuildProductionTask {
  static async do(buildings: Buildings, base: Base) {
    let count =
      4 -
      buildings.getHigherDiffCount([
        MINE_BUILDING_TYPE.CarbonMine,
        MINE_BUILDING_TYPE.TitaniumMine,
        MINE_BUILDING_TYPE.AntimatterExtractor,
        MINE_BUILDING_TYPE.DarkEssenceCollector,
      ]);

    if (count > 4) {
      count = 4;
    } else if (count <= 0) {
      count = 4;
    }

    const emptySpotCount = buildings.getCountByType(
      CENTER_BUILDING_TYPE.EmptySpot,
    );

    // console.log(
    //   base.getUser().getEmail(),
    //   base.getName(),
    //   'BuildProductionTask:emptySpotCount',
    //   emptySpotCount,
    //   count,
    // );

    if (emptySpotCount < count) {
      return false;
    }

    const building = buildings.getLowestCountByTypes([
      MINE_BUILDING_TYPE.CarbonMine,
      MINE_BUILDING_TYPE.TitaniumMine,
      MINE_BUILDING_TYPE.AntimatterExtractor,
      MINE_BUILDING_TYPE.DarkEssenceCollector,
    ]);

    const totalCount = buildings.getTotalCount();

    if (building.count > 0 && totalCount < 15) {
      return false;
    }

    const emptySpot = buildings.findByType(CENTER_BUILDING_TYPE.EmptySpot);

    if (!emptySpot) {
      return false;
    }

    if (!base.getResources().isTier1Above(100)) {
      return true;
    }

    await base.startBuildingProduction({
      emptySpotId: emptySpot.id,
      buildingType: building.type,
    });

    return true;
  }
}

export class UpgradeProductionTask {
  public static async do(buildingsProduction: Buildings, base: any) {
    const buildingT2 = buildingsProduction.findLowestLevelByTypes([
      MINE_BUILDING_TYPE.DiamondsMine,
      MINE_BUILDING_TYPE.DioxideMine,
      MINE_BUILDING_TYPE.GravitonsCollector,
      MINE_BUILDING_TYPE.DarkMatterCollector,
    ]);

    if (buildingT2) {
      try {
        await base.upgradeProductionBuilding(buildingT2.id);

        return;
      } catch (e) {}
    }

    const building = buildingsProduction.findLowestLevelByTypes([
      MINE_BUILDING_TYPE.CarbonMine,
      MINE_BUILDING_TYPE.TitaniumMine,
      MINE_BUILDING_TYPE.AntimatterExtractor,
      MINE_BUILDING_TYPE.DarkEssenceCollector,
    ]);

    if (building) {
      await base.upgradeProductionBuilding(building.id);
    }
  }
}

export class Base {
  private readonly id: number;
  private name: string | null = null;
  private population: number | null = null;
  private resources: Resources = new Resources();
  private production: Production = new Production();
  private storage: Storage = new Storage();
  private tasks: Tasks = new Tasks();
  private buildings: Buildings = new Buildings('base');
  private buildingsProduction: Buildings = new Buildings('production');
  private user: User;

  constructor(id: number, user: User) {
    this.id = id;
    this.user = user;
  }

  // ---> Getters
  public getId() {
    return this.id;
  }

  public getName() {
    return this.name;
  }

  public getUser() {
    return this.user;
  }

  public getProuction() {
    return this.production;
  }

  public getResources() {
    return this.resources;
  }

  public getStorage() {
    return this.storage;
  }

  // ---> Setters
  public setName(name: string) {
    this.name = name;
  }

  public setPopulation(population: number) {
    this.population = population;
  }

  // ---> Getters
  public updateInventory(inventory: any) {
    this.resources.setResources(
      inventory.r1,
      inventory.r2,
      inventory.r3,
      inventory.r4,
      inventory.r5,
      inventory.r6,
      inventory.r7,
      inventory.r8,
      inventory.r9,
      inventory.r10,
    );

    this.production.setProduction(
      inventory.r1p,
      inventory.r2p,
      inventory.r3p,
      inventory.r4p,
      inventory.r5p,
      inventory.r6p,
      inventory.r7p,
      inventory.r8p,
      inventory.r9p,
      inventory.r10p,
    );

    this.storage.setStorages(
      inventory.r1Storage,
      inventory.r2Storage,
      inventory.r3Storage,
      inventory.r4Storage,
      inventory.r5Storage,
      inventory.r6Storage,
      inventory.r7Storage,
      inventory.r8Storage,
      inventory.r9Storage,
      inventory.r10Storage,
    );
  }

  public async getBuildings() {
    const res = await this.user.getApi().getBaseBundle(this.id);

    this.buildings.setList(res.baseBuildings);
    this.tasks.setMaxTasks(res.totalWorkers);
    this.updateInventory(res.inventory);
    this.checkIfUpgrading(this.buildings);
  }

  public async getBuildingsProduction() {
    const res = await this.user.getApi().getProductionBundle(this.id);

    this.buildingsProduction.setList(res.productionBuildings);
    this.checkIfUpgrading(this.buildingsProduction);
  }

  // ---> Actions
  public async startBuilding(args: {
    emptySpotId: number;
    buildingType: CENTER_BUILDING_TYPE;
  }) {
    await this.user.getApi().startBuildingBase({
      baseId: this.id,
      type: args.buildingType,
      emptyId: args.emptySpotId,
    });

    await this.getBuildings();
  }

  public async startBuildingProduction(args: {
    emptySpotId: number;
    buildingType: CENTER_BUILDING_TYPE;
  }) {
    await this.user.getApi().startBuildingProduction({
      baseId: this.id,
      type: args.buildingType,
      emptyId: args.emptySpotId,
    });

    await this.getBuildingsProduction();
  }

  public async upgradeBuilding(buildingId: number) {
    await this.user.getApi().upgradeBaseBuilding(this.id, buildingId);
    await this.getBuildings();
  }

  public async upgradeProductionBuilding(buildingId: number) {
    await this.user.getApi().upgradeBaseProductionBuilding(this.id, buildingId);
    await this.getBuildingsProduction();
  }

  public checkIfUpgrading(buildings: any) {
    const list = buildings.list;

    for (let i = 0; i < list.length; i++) {
      const building = list[i];

      switch (buildings.name) {
        case 'base':
          building.name =
            BUILDING_NAME[('_' + building.type) as keyof typeof BUILDING_NAME];

          break;

        case 'production':
          building.name =
            BUILDING_PRODUCTION_NAME[
              ('_' + building.type) as keyof typeof BUILDING_PRODUCTION_NAME
            ];

          break;
      }

      if (building.upgrading === null) {
        continue;
      }

      const upgradeEndDate = new Date(building.upgrading);

      const upgradeText = `${building.name}(\x1b[36m${
        building.id
      }\x1b[34m)\x1b[0m \x1b[33m${
        building.level
      }\x1b[0m \x1b[32m->\x1b[0m \x1b[33m${building.level + 1}\x1b[0m`;

      const id = buildings.name + '-' + building.id;

      // this.user.getLogs().addLog({
      //   base: this.name,
      //   text: `Upgrading ${upgradeText}`,
      // });

      this.tasks.addNewTask(upgradeEndDate, upgradeText, id, buildings.name);
    }
  }

  public async checkToDoTasks() {
    if (!this.tasks.isSpaceAvailable()) {
      this.user.getLogs().addLog({
        base: this.name,
        text: 'No space for more tasks',
      });

      return;
    }

    try {
      const freeWorkers = this.tasks.getFreeTasksCount();

      for (let i = 0; i < freeWorkers; i++) {
        if (await UpgradeCentralTask.do(this.buildings, this)) {
          continue;
        }

        if (await BuildProductionTask.do(this.buildingsProduction, this)) {
          continue;
        }

        if (await BuildStorageTask.do(this.buildings, this)) {
          continue;
        }

        if (Math.random() > 0.7) {
          await UpgradeStoragesTask.do(this.buildings, this);
        } else {
          await UpgradeProductionTask.do(this.buildingsProduction, this);
        }
      }
    } catch (e) {
      //console.log(e);
    }
  }

  public async process() {
    const doneTasks = this.tasks.getDoneTasks();

    if (doneTasks.length > 0) {
      this.tasks.removeTasksByIds(doneTasks.map((task) => task.getId()));

      this.user.getLogs().addLog({
        base: this.name,
        text: 'Some tasks are done',
        doneTasks: JSON.stringify(doneTasks, null, 2),
        tasks: JSON.stringify(this.tasks.getAllTasks(), null, 2),
      });

      await this.update();
    } else {
      this.user.getLogs().addLog({
        base: this.name,
        text: 'No tasks done',
        tasks: JSON.stringify(this.tasks.getAllTasks(), null, 2),
      });
    }

    await this.checkToDoTasks();
  }

  public async update() {
    const res = await this.user.getApi().getBaseBundle(this.id);

    this.tasks.setMaxTasks(res.totalWorkers);

    this.updateInventory(res.inventory);

    this.buildings.setList(res.baseBuildings);
    this.checkIfUpgrading(this.buildings);

    await this.getBuildingsProduction();
  }

  public render() {
    // base name and id
    console.log(
      `\x1b[4m${this.name}(\x1b[36m${this.population}\x1b[34m)\x1b[0m`,
    );

    // this.storage.renderRight();
    this.resources.renderRight();
    // this.production.renderRight();
    this.tasks.render();
  }
}
