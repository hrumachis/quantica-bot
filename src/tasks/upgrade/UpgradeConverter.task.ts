import { CENTER_BUILDING_TYPE } from '../../constants';
import { Base } from '../../models/Base.model';

export class UpgradeConverterTask {
  static async do(base: Base) {
    const building = base
      .getCenterBuildingsModel()
      .findByType(CENTER_BUILDING_TYPE.Converter);

    if (!building) {
      console.log(
        new Date(),
        base.getUser().getEmail(),
        base.getName(),
        'UpgradeConverterTask:do',
        'No building found',
      );

      return false;
    }

    if (base.getStorage().isTier2Above(50000)) {
      console.log(
        new Date(),
        base.getUser().getEmail(),
        base.getName(),
        'UpgradeConverterTask:do',
        'no need converter',
      );

      return false;
    }

    if (building.upgrading) {
      console.log(
        new Date(),
        base.getUser().getEmail(),
        base.getName(),
        'UpgradeConverterTask:do',
        'Building is upgrading',
      );

      return false;
    }

    if (building.level >= building.maxLevel) {
      console.log(
        new Date(),
        base.getUser().getEmail(),
        base.getName(),
        'UpgradeConverterTask:do',
        'Building is max level',
      );

      return false;
    }

    const conditionGroups = [
      [building.level == 1 && base.getResources().isTier1Above(8000)],
      [building.level == 2 && base.getResources().isTier1Above(16000)],
      [building.level == 3 && base.getResources().isTier1Above(18000)],
      [building.level < 10],
    ];

    if (!conditionGroups.some((conditions) => conditions.every(Boolean))) {
      console.log(
        new Date(),
        base.getUser().getEmail(),
        base.getName(),
        'UpgradeConverterTask:ConditionsNotMet',
      );

      return false;
    }

    try {
      await base.upgradeBuilding(building.id);

      console.log(
        new Date(),
        base.getUser().getEmail(),
        base.getName(),
        'UpgradeConverterTask:do',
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
        'UpgradeConverterTask:do',
        'Error upgrading',
      );

      return false;
    }
  }
}
