import {
  BUILDING_NAME,
  BUILDING_PRODUCTION_NAME,
  CENTER_BUILDING_TYPE,
} from '../constants';
import { BuildProductionTask } from '../tasks/build/BuildProduction.task';
import { BuildStorageTask } from '../tasks/build/BuildStorage.task';
import { UpgradeCentralTask } from '../tasks/upgrade/UpgradeCentral.task';
import { UpgradeProductionTask } from '../tasks/upgrade/UpgradeProduction.task';
import { UpgradeStorageTask } from '../tasks/upgrade/UpgradeStorage.task';
import { Buildings } from './Buildings.model';
import { Production } from './Production.model';
import { Resources } from './Resources.model';
import { Storage } from './Storage.model';
import { Tasks } from './Tasks.model';
import { User } from './User.model';
import { UpgradeBoosterTask } from '../tasks/upgrade/UpgradeBooster.task';
import { UpgradeTranscomTask } from '../tasks/upgrade/UpgradeTranscom.task';
import { Transcom } from './Transcom.model';
import { AddCenterLandTask } from '../tasks/misc/AddCenterLand.task';
import { BuildExpensionHouseTask } from '../tasks/build/BuildExpensionHouse.task';
import { BuildTranscomTask } from '../tasks/build/BuildTranscom.task';
import { BuildBoosterTask } from '../tasks/build/BuildBooster.task';
import { UpgradeExpensionHouseTask } from '../tasks/upgrade/UpgradeExpensionHouse.task';
import { AddMineLandTask } from '../tasks/misc/AddMineLand.task';
import { BuildBasicDiscounterTask } from '../tasks/build/BuildBasicDiscounter.task';
import { UpgradeBasicDiscounterTask } from '../tasks/upgrade/UpgradeBasicDiscounter.task';
import { UpgradeHospitalTask } from '../tasks/upgrade/UpgradeHospital.task';
import { BuildLaboratoryTask } from '../tasks/build/BuildLaboratory.task';
import { BuildArmyTask } from '../tasks/build/BuildArmy.task';
import { BuildConverterTask } from '../tasks/build/BuildConverter.task';
import { UpgradeArmyTask } from '../tasks/upgrade/UpgradeArmy.task';
import { UpgradeConverterTask } from '../tasks/upgrade/UpgradeConverter.task';
import { UpgradeLaboratoryTask } from '../tasks/upgrade/UpgradeLaboratory.task';
import { Converter } from './Converter';
import { Laboratory } from './Laboratory';
import { Army } from './Army';
import { PotionType } from './Potions';
import { DowngradeConverterTask } from '../tasks/downgrade/DowngradeConverter.task';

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
  private readonly _transcom: Transcom;
  private readonly _converter: Converter;
  private readonly _laboratory: Laboratory;
  private readonly _army: Army;
  private readonly _isMain: boolean;

  private user: User;

  constructor(id: number, user: User, isMain: boolean) {
    this.id = id;
    this.user = user;
    this._isMain = isMain;

    this._transcom = new Transcom({ user: this.user, base: this });
    this._converter = new Converter({ user: this.user, base: this });
    this._laboratory = new Laboratory({ user: this.user, base: this });
    this._army = new Army({ user: this.user, base: this });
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

  public getProduction() {
    return this.production;
  }

  public getResources() {
    return this.resources;
  }

  public getStorage() {
    return this.storage;
  }

  public getCenterBuildingsModel() {
    return this.buildings;
  }

  public getProductionBuildingsModel() {
    return this.buildingsProduction;
  }

  public getArmy() {
    return this._army;
  }

  public isMain() {
    return this._isMain;
  }

  public isBuildingsMaxed() {
    return (
      this.getCenterBuildingsModel().isAllMaxeLevel() &&
      this.getProductionBuildingsModel().isAllMaxeLevel()
    );
  }

  public isTier1ResourcesAvailable(amount: number) {
    if (
      this.user.getPotions().isActive(PotionType.DiscountPotion) ||
      this.user.getPotions().hasPotion(PotionType.DiscountPotion)
    ) {
      return this.resources.getMinTier1() >= amount * 0.5;
    }

    return this.resources.getMinTier1() >= amount;
  }

  public isTier2ResourcesAvailable(amount: number) {
    if (
      this.user.getPotions().isActive(PotionType.DiscountPotion) ||
      this.user.getPotions().hasPotion(PotionType.DiscountPotion)
    ) {
      return this.resources.getMinTier2() >= amount * 0.5;
    }

    return this.resources.getMinTier2() >= amount;
  }

  public isTier1ResourcesAbovePercentage(percentage: number) {
    return (
      (this.resources.getMinTier1() / this.storage.getMinTier1()) * 100 >=
      percentage
    );
  }

  public isTier2ResourcesFull() {
    return (
      this.getResources().getMinTier2() / this.getStorage().getMinTier2() >=
      0.95
    );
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
    // await this.getBuildings();
  }

  public async upgradeProductionBuilding(buildingId: number) {
    await this.user.getApi().upgradeBaseProductionBuilding(this.id, buildingId);
    // await this.getBuildingsProduction();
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
      console.log(
        new Date(),
        this.user.getEmail(),
        this.name,
        'No space available for new tasks',
      );

      return;
    }

    const builingTasks = [
      DowngradeConverterTask,
      UpgradeCentralTask,
      UpgradeBoosterTask,
      UpgradeExpensionHouseTask,
      UpgradeTranscomTask,
      UpgradeConverterTask,
      UpgradeLaboratoryTask,
      UpgradeArmyTask,
      UpgradeHospitalTask,
      UpgradeBasicDiscounterTask,
      BuildProductionTask,
      BuildLaboratoryTask,
      BuildExpensionHouseTask,
      BuildTranscomTask,
      BuildBasicDiscounterTask,
      BuildBoosterTask,
      BuildArmyTask,
      BuildConverterTask,
      BuildStorageTask,
    ];

    try {
      const freeWorkers = this.tasks.getFreeTasksCount();

      console.log(
        new Date(),
        this.user.getEmail(),
        this.name,
        'freeWorkers',
        freeWorkers,
      );

      workerFor: for (let i = 0; i < freeWorkers; i++) {
        console.log(
          new Date(),
          this.user.getEmail(),
          this.name,
          `lookingTaskForWorker:${i + 1}/${freeWorkers}`,
        );

        for (let j = 0; j < builingTasks.length; j++) {
          try {
            if (await builingTasks[j].do(this)) {
              continue workerFor;
            }
          } catch (e) {
            if (e instanceof Error) {
              console.log(
                new Date(),
                this.user.getEmail(),
                this.name,
                e.message,
              );
            }
          }
        }

        if (Math.random() > 0.7) {
          if (!(await UpgradeStorageTask.do(this))) {
            await UpgradeProductionTask.do(this);
          }
        } else {
          if (!(await UpgradeProductionTask.do(this))) {
            await UpgradeStorageTask.do(this);
          }
        }
      }
    } catch (e) {
      //console.log(e);
    }
  }

  public async process() {
    await AddCenterLandTask.do(this);
    await AddMineLandTask.do(this);
    await this._transcom.process();
    await this._converter.process();
    await this._laboratory.process();
    await this._army.process();
    await this.getUser().getClan().processBase(this);
    const doneTasks = this.tasks.getDoneTasks();

    console.log(
      new Date(),
      'processing',
      this.id,
      doneTasks.length,
      this.tasks.getAllTasks().length,
    );

    if (doneTasks.length > 0) {
      this.tasks.removeTasksByIds(doneTasks.map((task) => task.getId()));

      this.user.getLogs().addLog({
        base: this.name,
        text: 'Some tasks are done',
        doneTasks: JSON.stringify(doneTasks, null, 2),
        tasks: JSON.stringify(this.tasks.getAllTasks(), null, 2),
      });
    } else {
      this.user.getLogs().addLog({
        base: this.name,
        text: 'No tasks done',
        tasks: JSON.stringify(this.tasks.getAllTasks(), null, 2),
      });
    }

    await this.update();

    if (!this.isBuildingsMaxed()) {
      await this.checkToDoTasks();
    } else {
      console.log(
        new Date(),
        this.user.getEmail(),
        this.name,
        'All buildings are max level',
      );
    }
  }

  public async update() {
    const res = await this.user.getApi().getBaseBundle(this.id);

    this.tasks.setMaxTasks(res.totalWorkers);
    this.updateInventory(res.inventory);

    this.buildings.setList(
      res.baseBuildings.filter((item: any) => !Object.keys(item.meta).length),
    );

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
