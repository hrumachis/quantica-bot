import { CENTER_BUILDING_TYPE } from '../../constants';
import { Base } from '../../models/Base.model';

export class UpgradeHospitalTask {
  static async do(base: Base) {
    const building = base
      .getCenterBuildingsModel()
      .findByType(CENTER_BUILDING_TYPE.Hospital);

    if (building) {
      if (building.upgrading) {
        console.log(
          new Date(),
          base.getUser().getEmail(),
          base.getName(),
          'UpgradeHospitalTask:do',
          'Building is upgrading',
        );

        return false;
      }

      if (building.level >= building.maxLevel) {
        console.log(
          new Date(),
          base.getUser().getEmail(),
          base.getName(),
          'UpgradeHospitalTask:do',
          'Building is max level',
        );

        return false;
      }

      if (building.level >= 50 && !base.getResources().isTier2Above(5000)) {
        console.log(
          new Date(),
          base.getUser().getEmail(),
          base.getName(),
          'UpgradeHospitalTask:do',
          'Resources not enough',
        );

        return false;
      }

      try {
        await base.upgradeBuilding(building.id);

        console.log(
          new Date(),
          base.getUser().getEmail(),
          base.getName(),
          'UpgradeHospitalTask:do',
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
          'UpgradeHospitalTask:do',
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
