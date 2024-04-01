export class Buildings {
  private list: any[] = [];
  private name: string;

  constructor(name: string) {
    this.name = name;
  }

  // ---> Getters
  // ---> Setters
  setList(list: any) {
    this.list = list;
  }

  // ---> Actions
  findLowestLevelByTypes(types: any) {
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

      if (building.level > lowestLevel) {
        continue;
      }

      lowestLevel = building.level;
      lowestBuilding = building;
    }

    return lowestBuilding;
  }
}
