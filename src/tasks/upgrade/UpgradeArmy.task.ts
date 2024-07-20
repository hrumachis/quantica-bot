import { CENTER_BUILDING_TYPE } from '../../constants';
import { Base } from '../../models/Base.model';

export class UpgradeArmyTask {
  static async do(base: Base) {
    const building = base
      .getCenterBuildingsModel()
      .findByType(CENTER_BUILDING_TYPE.Army);

    if (!building) {
      console.log(
        new Date(),
        base.getUser().getEmail(),
        base.getName(),
        'UpgradeArmyTask:do',
        'No building found',
      );

      return false;
    }

    if (building.upgrading) {
      console.log(
        new Date(),
        base.getUser().getEmail(),
        base.getName(),
        'UpgradeArmyTask:do',
        'Building is upgrading',
      );

      return false;
    }

    if (building.level >= building.maxLevel) {
      console.log(
        new Date(),
        base.getUser().getEmail(),
        base.getName(),
        'UpgradeArmyTask:do',
        'Building is max level',
      );

      return false;
    }

    const conditionGroups = [
      [building.level < 30],
      [building.level == 30, base.isTier2ResourcesAvailable(4000)],
      [building.level == 31, base.isTier2ResourcesAvailable(6000)],
      [building.level == 32, base.isTier2ResourcesAvailable(10000)],
      [building.level == 33, base.isTier2ResourcesAvailable(14000)],
      [building.level == 34, base.isTier2ResourcesAvailable(18000)],
      [building.level == 35, base.isTier2ResourcesAvailable(22000)],
      [building.level == 36, base.isTier2ResourcesAvailable(27000)],
    ];

    if (!conditionGroups.some((conditions) => conditions.every(Boolean))) {
      console.log(
        new Date(),
        base.getUser().getEmail(),
        base.getName(),
        'UpgradeArmyTask:ConditionsNotMet',
      );

      return false;
    }

    try {
      await base.upgradeBuilding(building.id);

      console.log(
        new Date(),
        base.getUser().getEmail(),
        base.getName(),
        'UpgradeArmyTask:do',
        'Upgraded',
        building.type,
        'to level',
        building.level + 1,
      );

      return true;
    } catch (e) {
      console.log(
        new Date(),
        base.getUser().getEmail(),
        base.getName(),
        'UpgradeArmyTask:do',
        'Error upgrading',
      );

      return false;
    }
  }
}
