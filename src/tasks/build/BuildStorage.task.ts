import { CENTER_BUILDING_TYPE } from '../../constants';
import { Base } from '../../models/Base.model';

export class BuildStorageTask {
  static async do(base: Base) {
    const typeGroups = [
      [
        CENTER_BUILDING_TYPE.CarbonStorage,
        CENTER_BUILDING_TYPE.DiamondsStorage,
      ],
      [
        CENTER_BUILDING_TYPE.TitaniumStorage,
        CENTER_BUILDING_TYPE.DioxideStorage,
      ],
      [
        CENTER_BUILDING_TYPE.AntimatterStorage,
        CENTER_BUILDING_TYPE.GravitonsStorage,
      ],
      [
        CENTER_BUILDING_TYPE.DarkEssenceStorage,
        CENTER_BUILDING_TYPE.DarkMatterStorage,
      ],
    ];

    let count =
      4 - base.getCenterBuildingsModel().getHigherDiffCount(typeGroups);

    if (count > 4) {
      count = 4;
    } else if (count <= 0) {
      count = 4;
    }

    const emptySpotCount = base
      .getCenterBuildingsModel()
      .getCountByType(CENTER_BUILDING_TYPE.EmptySpot);

    if (emptySpotCount < count) {
      console.log(
        new Date(),
        base.getUser().getEmail(),
        base.getName(),
        'BuildStorageTask:emptySpotCount',
        emptySpotCount,
        count,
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
        'BuildStorageTask:isTypeAvailableBySchedule',
        building.type,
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
        'BuildStorageTask:EmptySpotNotFound',
      );

      return false;
    }

    if (!base.getResources().isTier1Above(100)) {
      console.log(
        new Date(),
        base.getUser().getEmail(),
        base.getName(),
        'BuildStorageTask:ResourcesNotEnough',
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
        'BuildStorageTask:startBuilding',
        emptySpot,
      );

      return true;
    } catch (e) {
      console.log(
        new Date(),
        base.getUser().getEmail(),
        base.getName(),
        'BuildStorageTask:startBuilding',
        'Error starting building',
      );

      return false;
    }
  }
}
