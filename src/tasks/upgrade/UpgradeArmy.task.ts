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

    const conditionGroups = [[building.level < 30]];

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
