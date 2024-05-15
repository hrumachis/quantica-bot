import { CENTER_BUILDING_TYPE, MINE_BUILDING_TYPE } from '../../constants';
import { Base } from '../../models/Base.model';

export class BuildBoosterTask {
  static async do(base: Base) {
    if (
      base
        .getCenterBuildingsModel()
        .hasAllTypes([
          CENTER_BUILDING_TYPE.CarbonBooster,
          CENTER_BUILDING_TYPE.TitaniumBooster,
          CENTER_BUILDING_TYPE.AntimatterBooster,
          CENTER_BUILDING_TYPE.DarkEssenceBooster,
        ])
    ) {
      console.log(
        new Date(),
        base.getUser().getEmail(),
        base.getName(),
        'Booster already exists',
      );

      return false;
    }

    const hasAllTypesLevelBuilding = base
      .getProductionBuildingsModel()
      .hasAllTypesLevelBuilding(
        [
          MINE_BUILDING_TYPE.CarbonMine,
          MINE_BUILDING_TYPE.TitaniumMine,
          MINE_BUILDING_TYPE.AntimatterExtractor,
          MINE_BUILDING_TYPE.DarkEssenceCollector,
        ],
        20,
      );

    const hasTier2Miner = base
      .getProductionBuildingsModel()
      .hasAllTypes([
        MINE_BUILDING_TYPE.DiamondsMine,
        MINE_BUILDING_TYPE.DioxideMine,
        MINE_BUILDING_TYPE.GravitonsCollector,
        MINE_BUILDING_TYPE.DarkMatterCollector,
      ]);

    if (!hasAllTypesLevelBuilding && !hasTier2Miner) {
      console.log(
        new Date(),
        base.getUser().getEmail(),
        base.getName(),
        'BuildBoosterTask:lowestProductionBuilding',
        'Level below 20 and no tier 2 miner',
      );

      return false;
    }

    const typeGroups = [
      CENTER_BUILDING_TYPE.CarbonBooster,
      CENTER_BUILDING_TYPE.TitaniumBooster,
      CENTER_BUILDING_TYPE.AntimatterBooster,
      CENTER_BUILDING_TYPE.DarkEssenceBooster,
    ];

    const count =
      4 - base.getCenterBuildingsModel().getHigherDiffCount(typeGroups);

    if (count <= 0) {
      console.log(
        new Date(),
        base.getUser().getEmail(),
        base.getName(),
        'BuildBoosterTask:count',
        'Count below 0',
      );

      return false;
    }

    const emptySpotCount = base
      .getCenterBuildingsModel()
      .getCountByType(CENTER_BUILDING_TYPE.EmptySpot);

    if (emptySpotCount < count) {
      console.log(
        new Date(),
        base.getUser().getEmail(),
        base.getName(),
        'BuildBoosterTask:emptySpotCount',
        'Empty spot count below count',
      );

      return false;
    }

    const building = base
      .getCenterBuildingsModel()
      .getLowestCountByTypes(typeGroups);

    if (
      !base
        .getCenterBuildingsModel()
        .isTypeAvailableBySchedule(building.type, base.isMain())
    ) {
      console.log(
        new Date(),
        base.getUser().getEmail(),
        base.getName(),
        'BuildBoosterTask:isTypeAvailableBySchedule',
        'Type not available by schedule',
      );

      return false;
    }

    const emptySpot = base
      .getCenterBuildingsModel()
      .findByType(CENTER_BUILDING_TYPE.EmptySpot);

    if (!emptySpot) {
      console.log(
        new Date(),
        base.getUser().getEmail(),
        base.getName(),
        'BuildBoosterTask:emptySpot',
        'No empty spot found',
      );

      return false;
    }

    if (!base.getResources().isTier1Above(100)) {
      console.log(
        new Date(),
        base.getUser().getEmail(),
        base.getName(),
        'BuildBoosterTask:resources',
        'Resources below 100',
      );

      return false;
    }

    try {
      await base.startBuilding({
        emptySpotId: emptySpot.id,
        buildingType: building.type,
      });

      console.log(
        new Date(),
        base.getUser().getEmail(),
        base.getName(),
        'BuildBoosterTask:startBuilding',
        building.type,
      );

      return true;
    } catch (error) {
      console.log(
        new Date(),
        base.getUser().getEmail(),
        base.getName(),
        'BuildBoosterTask:startBuilding',
        'Error',
        error,
      );

      return false;
    }
  }
}
