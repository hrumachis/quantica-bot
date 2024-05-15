import { CENTER_BUILDING_TYPE } from '../../constants';
import { Base } from '../../models/Base.model';

export class BuildLaboratoryTask {
  static async do(base: Base) {
    if (
      base
        .getCenterBuildingsModel()
        .hasAnyType([CENTER_BUILDING_TYPE.Laboratory])
    ) {
      console.log(
        new Date(),
        base.getUser().getEmail(),
        base.getName(),
        'Laboratory already exists',
      );

      return false;
    }

    if (
      !base
        .getCenterBuildingsModel()
        .isTypeAvailableBySchedule(
          CENTER_BUILDING_TYPE.Laboratory,
          base.isMain(),
        )
    ) {
      console.log(
        new Date(),
        base.getUser().getEmail(),
        base.getName(),
        'Laboratory is not available by schedule',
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
        'Laboratory:EmptySpotNotFound',
      );

      return false;
    }

    if (!base.getResources().isTier1Above(5000)) {
      console.log(
        new Date(),
        base.getUser().getEmail(),
        base.getName(),
        'Laboratory:NotEnoughResources',
      );

      return false;
    }

    try {
      await base.startBuilding({
        emptySpotId: emptySpot.id,
        buildingType: CENTER_BUILDING_TYPE.Laboratory,
      });

      console.log(
        new Date(),
        base.getUser().getEmail(),
        base.getName(),
        'Laboratory:startBuilding',
        emptySpot,
      );

      return true;
    } catch (error) {
      console.log(
        new Date(),
        base.getUser().getEmail(),
        base.getName(),
        'Laboratory:startBuildingError',
        error,
      );

      return false;
    }
  }
}
