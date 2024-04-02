export interface IBuilding {
  id: number;
  level: number;
  maxLevel: number;
  type: number;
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

  // ---> Actions
  public getTotalCount() {
    return this.list.length;
  }

  public findByType(type: number) {
    return this.list.find((building) => building.type === type) || null;
  }

  public getCountByType(type: number) {
    return this.list.filter((building) => building.type === type).length;
  }

  // Get count how many types are higher and different
  public getHigherDiffCount(types: number[]) {
    const typesCounts = this.getCountsByTypes(types);
    let lowestCount = Infinity;
    let count = 0;

    // establish lowest count
    for (const type in typesCounts) {
      if (typesCounts[type] < lowestCount) {
        lowestCount = typesCounts[type];
      }
    }

    // count how many types are higher and different
    for (const type in typesCounts) {
      if (typesCounts[type] > lowestCount) {
        count++;
      }
    }

    return count;
  }

  public getCountsByTypes(types: number[]) {
    const typesCounts: { [key: number]: number } = {};

    for (const type of types) {
      typesCounts[type] = 0;
    }

    for (let i = 0; i < this.list.length; i++) {
      const building = this.list[i];

      if (!types.includes(building.type)) {
        continue;
      }

      if (typesCounts[building.type] === undefined) {
        continue;
      }

      typesCounts[building.type]++;
    }

    return typesCounts;
  }

  public getLowestCountByTypes(types: number[]) {
    const typesCounts = this.getCountsByTypes(types);
    let lowestType = types[0];
    let lowestCount = Infinity;

    for (const type in typesCounts) {
      if (typesCounts[type] < lowestCount) {
        lowestType = Number(type);
        lowestCount = typesCounts[type];
      }
    }

    return {
      type: lowestType,
      count: lowestCount,
    };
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
