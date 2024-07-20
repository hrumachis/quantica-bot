import { CENTER_BUILDING_TYPE } from '../../constants';
import { Base } from '../../models/Base.model';

export class UpgradeLaboratoryTask {
  static async do(base: Base) {
    const building = base
      .getCenterBuildingsModel()
      .findByType(CENTER_BUILDING_TYPE.Laboratory);

    if (!building) {
      console.log(
        new Date(),
        base.getUser().getEmail(),
        base.getName(),
        'UpgradeLaboratoryTask:do',
        'No building found',
      );

      return false;
    }

    if (building.upgrading) {
      console.log(
        new Date(),
        base.getUser().getEmail(),
        base.getName(),
        'UpgradeLaboratoryTask:do',
        'Building is upgrading',
      );

      return false;
    }

    if (building.level >= building.maxLevel) {
      console.log(
        new Date(),
        base.getUser().getEmail(),
        base.getName(),
        'UpgradeLaboratoryTask:do',
        'Building is max level',
      );

      return false;
    }

    const conditionGroups = [
      [building.level == 1 && base.isTier1ResourcesAvailable(6000)],
      [building.level == 2 && base.isTier1ResourcesAvailable(7000)],
      [building.level <= 10 && base.isTier1ResourcesAvailable(18000)],
      [building.level == 11 && base.isTier1ResourcesAvailable(20000)],
      [building.level == 12 && base.isTier1ResourcesAvailable(20000)],
      [building.level == 13 && base.isTier1ResourcesAvailable(22000)],
      [building.level == 14 && base.isTier1ResourcesAvailable(24000)],
      [building.level == 15 && base.isTier1ResourcesAvailable(26000)],
      [building.level == 16 && base.isTier1ResourcesAvailable(28000)],
      [building.level == 17 && base.isTier1ResourcesAvailable(32000)],
      [building.level == 18 && base.isTier1ResourcesAvailable(35000)],
      [building.level == 19 && base.isTier1ResourcesAvailable(38000)],
    ];

    if (!conditionGroups.some((conditions) => conditions.every(Boolean))) {
      console.log(
        new Date(),
        base.getUser().getEmail(),
        base.getName(),
        'UpgradeLaboratoryTask:ConditionsNotMet',
      );

      return false;
    }

    try {
      await base.upgradeBuilding(building.id);

      console.log(
        new Date(),
        base.getUser().getEmail(),
        base.getName(),
        'UpgradeLaboratoryTask:do',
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
        'UpgradeLaboratoryTask:do',
        'Error upgrading',
      );

      return false;
    }
  }
}
