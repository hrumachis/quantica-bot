import { CENTER_BUILDING_TYPE, MINE_BUILDING_TYPE } from '../../constants';
import { Base } from '../../models/Base.model';

export class UpgradeStorageTask {
  static async do(base: Base) {
    // Check for t2 first
    const buildingT2 = base
      .getCenterBuildingsModel()
      .findLowestLevelByTypes([
        CENTER_BUILDING_TYPE.DiamondsStorage,
        CENTER_BUILDING_TYPE.DioxideStorage,
        CENTER_BUILDING_TYPE.GravitonsStorage,
        CENTER_BUILDING_TYPE.DarkMatterStorage,
      ]);

    if (buildingT2) {
      try {
        if (!base.getResources().isTier2Above(500)) {
          throw new Error('Tier 2 resources not enough');
        }

        if (
          base.getProductionBuildingsModel().findByTypesAndLevel({
            types: [
              MINE_BUILDING_TYPE.CarbonMine,
              MINE_BUILDING_TYPE.TitaniumMine,
              MINE_BUILDING_TYPE.AntimatterExtractor,
              MINE_BUILDING_TYPE.DarkEssenceCollector,
            ],
            level: 99,
          })
        ) {
          throw new Error('First upgrade mines to tier 2');
        }

        await base.upgradeBuilding(buildingT2.id);

        console.log(
          new Date(),
          base.getUser().getEmail(),
          base.getName(),
          'UpgradeStorageTask:do',
          'Upgraded',
          buildingT2.type,
          'to level',
          buildingT2.level + 1,
        );

        return true;
      } catch (e) {
        console.log(
          new Date(),
          base.getUser().getEmail(),
          base.getName(),
          'UpgradeStorageTask:do',
          'Error upgrading',
          buildingT2.type,
          'to level',
          buildingT2.level + 1,
        );
      }
    }

    const building = base
      .getCenterBuildingsModel()
      .findLowestLevelByTypes([
        CENTER_BUILDING_TYPE.CarbonStorage,
        CENTER_BUILDING_TYPE.TitaniumStorage,
        CENTER_BUILDING_TYPE.AntimatterStorage,
        CENTER_BUILDING_TYPE.DarkEssenceStorage,
      ]);

    if (building) {
      try {
        await base.upgradeBuilding(building.id);

        console.log(
          new Date(),
          base.getUser().getEmail(),
          base.getName(),
          'UpgradeStorageTask:do',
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
          'UpgradeStorageTask:do',
          'Error upgrading',
          building.type,
          'to level',
          building.level + 1,
        );

        return false;
      }
    }

    console.log(
      new Date(),
      base.getUser().getEmail(),
      base.getName(),
      'UpgradeStorageTask:do',
      'No building found',
    );

    return false;
  }
}
