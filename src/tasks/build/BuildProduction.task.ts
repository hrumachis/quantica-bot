import { MINE_BUILDING_TYPE, CENTER_BUILDING_TYPE } from '../../constants';
import { Base } from '../../models/Base.model';

export class BuildProductionTask {
  static async do(base: Base) {
    const typeGroups = [
      [MINE_BUILDING_TYPE.CarbonMine, MINE_BUILDING_TYPE.DiamondsMine],
      [MINE_BUILDING_TYPE.TitaniumMine, MINE_BUILDING_TYPE.DioxideMine],
      [
        MINE_BUILDING_TYPE.AntimatterExtractor,
        MINE_BUILDING_TYPE.GravitonsCollector,
      ],
      [
        MINE_BUILDING_TYPE.DarkEssenceCollector,
        MINE_BUILDING_TYPE.DarkMatterCollector,
      ],
    ];

    let count =
      4 - base.getProductionBuildingsModel().getHigherDiffCount(typeGroups);

    if (count > 4) {
      count = 4;
    } else if (count <= 0) {
      count = 4;
    }

    const emptySpotCount = base
      .getProductionBuildingsModel()
      .getCountByType(CENTER_BUILDING_TYPE.EmptySpot);

    if (emptySpotCount < count) {
      console.log(
        new Date(),
        base.getUser().getEmail(),
        base.getName(),
        'BuildProductionTask:emptySpotCount',
        emptySpotCount,
        count,
      );

      return false;
    }

    const building = base
      .getProductionBuildingsModel()
      .getLowestCountByTypes(typeGroups);

    const emptySpot = base
      .getProductionBuildingsModel()
      .findByType(CENTER_BUILDING_TYPE.EmptySpot);

    if (!emptySpot) {
      console.log(
        new Date(),
        base.getUser().getEmail(),
        base.getName(),
        'BuildProductionTask:EmptySpotNotFound',
      );

      return false;
    }

    if (!base.getResources().isTier1Above(100)) {
      console.log(
        new Date(),
        base.getUser().getEmail(),
        base.getName(),
        'BuildProductionTask:ResourcesNotEnough',
      );

      return false;
    }

    await base.startBuildingProduction({
      emptySpotId: emptySpot.id,
      buildingType: building.type,
    });

    console.log(
      new Date(),
      base.getUser().getEmail(),
      base.getName(),
      'BuildProductionTask:startBuilding',
      building.type,
    );

    return true;
  }
}
