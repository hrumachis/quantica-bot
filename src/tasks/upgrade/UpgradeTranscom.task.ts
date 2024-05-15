import { CENTER_BUILDING_TYPE } from '../../constants';
import { Base } from '../../models/Base.model';

export class UpgradeTranscomTask {
  static async do(base: Base) {
    const building = base
      .getCenterBuildingsModel()
      .findByType(CENTER_BUILDING_TYPE.Transcom);

    if (building) {
      if (building.upgrading) {
        console.log(
          new Date(),
          base.getUser().getEmail(),
          base.getName(),
          'UpgradeTranscomTask:do',
          'Building is upgrading',
        );

        return false;
      }

      if (building.level >= building.maxLevel) {
        console.log(
          new Date(),
          base.getUser().getEmail(),
          base.getName(),
          'UpgradeTranscomTask:do',
          'Building is max level',
        );

        return false;
      }

      try {
        await base.upgradeBuilding(building.id);

        console.log(
          new Date(),
          base.getUser().getEmail(),
          base.getName(),
          'UpgradeTranscomTask:do',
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
          'UpgradeTranscomTask:do',
          'Error upgrading',
        );

        return false;
      }
    }

    console.log(
      new Date(),
      base.getUser().getEmail(),
      base.getName(),
      'UpgradeTranscomTask:do',
      'No building found',
    );

    return false;
  }
}
