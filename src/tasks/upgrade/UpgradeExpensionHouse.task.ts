import { CENTER_BUILDING_TYPE } from '../../constants';
import { Base } from '../../models/Base.model';

export class UpgradeExpensionHouseTask {
  static async do(base: Base) {
    if (!base.isMain()) {
      console.log(
        new Date(),
        base.getUser().getEmail(),
        base.getName(),
        'BuildExpensionHouseTask:NotMainBase',
      );

      return false;
    }

    const building = base
      .getCenterBuildingsModel()
      .findByType(CENTER_BUILDING_TYPE.ExpensionHouse);

    if (!building) {
      console.log(
        new Date(),
        base.getUser().getEmail(),
        base.getName(),
        'No ExpensionHouse found',
      );

      return false;
    }

    if (building.upgrading) {
      console.log(
        new Date(),
        base.getUser().getEmail(),
        base.getName(),
        'ExpensionHouse is upgrading',
      );

      return false;
    }

    if (building.level >= building.maxLevel) {
      console.log(
        new Date(),
        base.getUser().getEmail(),
        base.getName(),
        'ExpensionHouse is max level',
      );

      return false;
    }

    const conditionGroups = [
      [building.level < 10],
      [
        building.level < 15,
        base.getStorage().isTier1Above(100000),
        base.getResources().isTier1Above(50000),
      ],
      [building.level < 20, base.isTier1ResourcesAvailable(200000)],
      [building.level < 30, base.isTier2ResourcesAvailable(10000)],
      [building.level < 31, base.isTier2ResourcesAvailable(30000)],
      [building.level < 32, base.isTier2ResourcesAvailable(35000)],
      [building.level < 33, base.isTier2ResourcesAvailable(40000)],
      [building.level < 34, base.isTier2ResourcesAvailable(45000)],
      [building.level < 35, base.isTier2ResourcesAvailable(50000)],
      [building.level == 35, base.isTier2ResourcesAvailable(56000)],
      [building.level == 36, base.isTier2ResourcesAvailable(64000)],
      [building.level == 37, base.isTier2ResourcesAvailable(72000)],
      [building.level == 38, base.isTier2ResourcesAvailable(80000)],
      [building.level == 39, base.isTier2ResourcesAvailable(88000)],
    ];

    if (!conditionGroups.some((conditions) => conditions.every(Boolean))) {
      console.log(
        new Date(),
        base.getUser().getEmail(),
        base.getName(),
        'ExpensionHouse:ConditionsNotMet',
      );

      return false;
    }

    if (!base.getResources().isTier1Above(3000)) {
      console.log(
        new Date(),
        base.getUser().getEmail(),
        base.getName(),
        'ExpensionHouse resources not enough',
      );

      return false;
    }

    try {
      await base.upgradeBuilding(building.id);

      console.log(
        new Date(),
        base.getUser().getEmail(),
        base.getName(),
        'ExpensionHouse upgraded',
      );

      return true;
    } catch (error) {
      console.log(
        new Date(),
        base.getUser().getEmail(),
        base.getName(),
        'UpgradeExpensionHouseTask:do',
        'Error upgrading',
      );

      return false;
    }
  }
}
