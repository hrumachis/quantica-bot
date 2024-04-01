import { UpgradeProductionTask, UpgradeStoragesTask } from '..';
import { Api } from '../Api';
import { BUILDING_NAMES, BUILDING_PRODUCTION_NAMES } from '../constants';
import { Buildings } from './Buildings.model';
import { Production } from './Production.model';
import { Resources } from './Resources.model';
import { Storage } from './Storage.model';
import { Tasks } from './Tasks.model';

export class Base {
  private id: string | null = null;
  private name: string | null = null;
  private population: number | null = null;
  private resources: Resources = new Resources();
  private production: Production = new Production();
  private storage: Storage = new Storage();
  private tasks: Tasks = new Tasks();
  private buildings: Buildings = new Buildings('base');
  private buildingsProduction: Buildings = new Buildings('production');

  // ---> Getters
  public getId() {
    return this.id;
  }

  // ---> Setters
  public setId(id: string) {
    this.id = id;
  }

  public setName(name: string) {
    this.name = name;
  }

  public setPopulation(population: number) {
    this.population = population;
  }

  // ---> Getters
  public async getInventory() {
    if (this.id === null) {
      return;
    }

    const res = await Api.getBaseInventory(this.id);

    this.resources.setResources(
      res.r1,
      res.r2,
      res.r3,
      res.r4,
      res.r5,
      res.r6,
      res.r7,
      res.r8,
      res.r9,
      res.r10,
    );
    this.production.setProduction(
      res.r1p,
      res.r2p,
      res.r3p,
      res.r4p,
      res.r5p,
      res.r6p,
      res.r7p,
      res.r8p,
      res.r9p,
      res.r10p,
    );
    this.storage.setStorages(
      res.r1Storage,
      res.r2Storage,
      res.r3Storage,
      res.r4Storage,
      res.r5Storage,
      res.r6Storage,
      res.r7Storage,
      res.r8Storage,
      res.r9Storage,
      res.r10Storage,
    );
  }

  public async getBuildings() {
    if (this.id === null) {
      return;
    }

    const res = await Api.getBaseBundle(this.id);

    this.buildings.setList(res.baseBuildings);
    this.checkIfUpgrading(this.buildings);
  }

  public async getBuildingsProduction() {
    if (this.id === null) {
      return;
    }

    const res = await Api.getProductionBundle(this.id);

    this.buildingsProduction.setList(res.productionBuildings);
    this.checkIfUpgrading(this.buildingsProduction);
  }

  // ---> Actions
  public async upgradeBuilding(buildingId: string) {
    if (this.id === null) {
      return;
    }

    await Api.upgradeBaseBuilding(this.id, buildingId);
    await this.getBuildings();
  }

  public async upgradeProductionBuilding(buildingId: string) {
    if (this.id === null) {
      return;
    }

    await Api.upgradeBaseProductionBuilding(this.id, buildingId);
    await this.getBuildingsProduction();
  }

  public checkIfUpgrading(buildings: any) {
    const list = buildings.list;

    for (let i = 0; i < list.length; i++) {
      const building = list[i];

      switch (buildings.name) {
        case 'base':
          building.name = BUILDING_NAMES[building.type];
          break;
        case 'production':
          building.name = BUILDING_PRODUCTION_NAMES[building.type];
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

      this.tasks.addNewTask(upgradeEndDate, upgradeText, id, buildings.name);
    }
  }

  public async checkToDoTasks() {
    if (!this.tasks.isSpaceAvailable()) {
      console.log('NONE');
      return;
    }

    try {
      await UpgradeStoragesTask.do(this.buildings, this);
    //   await UpgradeProductionTask.do(this.buildingsProduction, this);
    } catch (e) {
      //console.log(e);
    }
  }

  public async process() {
    if (this.tasks.checkTasks() === true) {
      await this.update();
    }

    await this.checkToDoTasks();
  }

  public async update() {
    await this.getInventory();
    await this.getBuildings();
    await this.getBuildingsProduction();
  }

  public render() {
    // base name and id
    console.log(
      `\x1b[4m${this.name}(\x1b[36m${this.population}\x1b[34m)\x1b[0m`,
    );

    this.storage.renderRight();
    this.resources.renderRight();
    this.production.renderRight();
    this.tasks.render();
  }
}
