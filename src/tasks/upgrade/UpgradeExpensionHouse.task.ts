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
      [
        building.level < 20,
        base.getStorage().isTier1Above(200000),
        base.getResources().isTier1Above(200000),
      ],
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
