import { BUILD_SCHEDULE } from '../tasks/build/BUILD_SCHEDULE';

export interface IBuilding {
  id: number;
  level: number;
  maxLevel: number;
  type: number;
  spotId: number;
  upgrading: null | number;
}

export class Buildings {
  private list: IBuilding[] = [];
  private name: string;

  constructor(name: string) {
    this.name = name;
  }

  // ---> Getters
  public getList() {
    return this.list;
  }

  // ---> Setters
  public setList(list: IBuilding[]) {
    this.list = list;
  }

  // ---> Booleans
  public hasAllTypes(types: number[]) {
    for (const type of types) {
      if (this.findByType(type) === null) {
        return false;
      }
    }

    return true;
  }

  public hasAnyType(types: number[]) {
    for (const type of types) {
      if (this.findByType(type) !== null) {
        return true;
      }
    }

    return false;
  }

  // ---> Actions
  public getTotalCount() {
    return this.list.length;
  }

  public getTotalBuildingsCount() {
    return this.list.filter((building) => building.type !== 0).length;
  }

  public getLowestAvailableSpot() {
    const spots = new Array(30).fill(0);

    // mark with 1 all spots that are taken
    for (let i = 0; i < this.list.length; i++) {
      const building = this.list[i];

      spots[building.spotId] = 1;
    }

    // find first spot that is not taken
    for (let i = 0; i < spots.length; i++) {
      if (spots[i] !== 0) {
        continue;
      }

      return i;
    }
  }

  public isTypeAvailableBySchedule(type: number, isMain: boolean) {
    const nextBuildingCount = this.getBuildingsCount() + 1;

    const isScheduled = BUILD_SCHEDULE.some(
      (schedule) => schedule.type === type,
    );

    if (!isScheduled) {
      return true;
    }

    for (const schedule of BUILD_SCHEDULE) {
      if (schedule.queue !== nextBuildingCount) {
        continue;
      }

      if (schedule.onlyMain && !isMain) {
        continue;
      }

      if (schedule.onlySubBase && isMain) {
        continue;
      }

      if (schedule.type !== type) {
        continue;
      }

      return true;
    }

    return false;
  }

  public getBuildingsCount() {
    return this.list.filter((building) => building.type !== 0).length;
  }

  public findByType(type: number) {
    return this.list.find((building) => building.type === type) || null;
  }

  public isMaxLevel(type: number) {
    const building = this.findByType(type);

    if (building === null) {
      return false;
    }

    return building.level >= building.maxLevel;
  }

  public getCountByType(type: number) {
    return this.list.filter((building) => building.type === type).length;
  }

  // Get count how many types are higher and different
  public getHigherDiffCount(types: (number | number[])[]) {
    const typesCounts = this.getCountsByTypes(types);
    let lowestCount = Infinity;
    let count = 0;

    // establish lowest count
    for (const type of typesCounts) {
      if (type.count < lowestCount) {
        lowestCount = type.count;
      }
    }

    // count how many types are higher and different
    for (const type of typesCounts) {
      if (type.count > lowestCount) {
        count++;
      }
    }

    return count;
  }

  public getCountsByTypes(types: (number | number[])[]) {
    const counts: {
      types: number[];
      count: number;
    }[] = [];

    for (const type of types) {
      if (Array.isArray(type)) {
        counts.push({
          types: type,
          count: 0,
        });
      } else {
        counts.push({
          types: [type],
          count: 0,
        });
      }
    }

    for (const count of counts) {
      for (let i = 0; i < this.list.length; i++) {
        const building = this.list[i];

        if (!count.types.includes(building.type)) {
          continue;
        }

        count.count++;
      }
    }

    return counts;
  }

  public getLowestCountByTypes(types: (number | number[])[]) {
    const typesCounts = this.getCountsByTypes(types);
    let lowestType = Array.isArray(types[0]) ? types[0][0] : types[0];
    let lowestCount = Infinity;

    for (const type of typesCounts) {
      if (type.count < lowestCount) {
        lowestCount = type.count;
        lowestType = type.types[0];
      }
    }

    return {
      type: lowestType,
      count: lowestCount,
    };
  }

  // Check if has at least one building with required level
  public hasAllTypesLevelBuilding(types: number[], level: number) {
    for (const type of types) {
      if (
        !this.list.some(
          (building) => building.type === type && building.level >= level,
        )
      ) {
        return false;
      }
    }

    return true;
  }

  public findLowestLevelByTypes(types: number[]) {
    let lowestLevel = Infinity;
    let lowestBuilding = null;

    for (let i = 0; i < this.list.length; i++) {
      const building = this.list[i];

      if (!types.includes(building.type)) {
        continue;
      }

      if (building.upgrading !== null) {
        continue;
      }

      if (building.level >= building.maxLevel) {
        continue;
      }

      if (building.level > lowestLevel) {
        continue;
      }

      lowestLevel = building.level;
      lowestBuilding = building;
    }

    return lowestBuilding;
  }
}
