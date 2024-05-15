import { CENTER_BUILDING_TYPE } from '../../constants';
import { Base } from '../../models/Base.model';

export class UpgradeBoosterTask {
  static async do(base: Base) {
    const building = base
      .getCenterBuildingsModel()
      .findLowestLevelByTypes([
        CENTER_BUILDING_TYPE.CarbonBooster,
        CENTER_BUILDING_TYPE.TitaniumBooster,
        CENTER_BUILDING_TYPE.AntimatterBooster,
        CENTER_BUILDING_TYPE.DarkEssenceBooster,
      ]);

    if (building) {
      try {
        await base.upgradeBuilding(building.id);

        console.log(
          new Date(),
          base.getUser().getEmail(),
          base.getName(),
          'UpgradeBoosterTask:do',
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
          'UpgradeBoosterTask:do',
          e,
        );

        return false;
      }
    }

    console.log(
      new Date(),
      base.getUser().getEmail(),
      base.getName(),
      'UpgradeBoosterTask:do',
      'No building found',
    );

    return false;
  }
}
