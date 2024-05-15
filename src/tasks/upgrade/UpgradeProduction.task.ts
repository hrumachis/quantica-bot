import { MINE_BUILDING_TYPE } from '../../constants';

export class UpgradeProductionTask {
  public static async do(base: any) {
    const buildingT2 = base
      .getProductionBuildingsModel()
      .findLowestLevelByTypes([
        MINE_BUILDING_TYPE.DiamondsMine,
        MINE_BUILDING_TYPE.DioxideMine,
        MINE_BUILDING_TYPE.GravitonsCollector,
        MINE_BUILDING_TYPE.DarkMatterCollector,
      ]);

    if (buildingT2) {
      try {
        await base.upgradeProductionBuilding(buildingT2.id);

        console.log(
          new Date(),
          base.getUser().getEmail(),
          base.getName(),
          'Upgraded T2 production building',
          'UpgradeProductionTask:do',
          'Error upgrading',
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
          'UpgradeProductionTask:do',
          'Error upgrading',
          buildingT2.type,
          'to level',
          buildingT2.level + 1,
        );
      }
    }

    const building = base
      .getProductionBuildingsModel()
      .findLowestLevelByTypes([
        MINE_BUILDING_TYPE.CarbonMine,
        MINE_BUILDING_TYPE.TitaniumMine,
        MINE_BUILDING_TYPE.AntimatterExtractor,
        MINE_BUILDING_TYPE.DarkEssenceCollector,
      ]);

    if (building) {
      try {
        await base.upgradeProductionBuilding(building.id);

        console.log(
          new Date(),
          base.getUser().getEmail(),
          base.getName(),
          'Upgraded production building',
          'UpgradeProductionTask:do',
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
          'UpgradeProductionTask:do',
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
      'UpgradeProductionTask:do',
      'No building found',
    );

    return false;
  }
}
