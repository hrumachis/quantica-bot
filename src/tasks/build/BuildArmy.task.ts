import { CENTER_BUILDING_TYPE } from '../../constants';
import { Base } from '../../models/Base.model';

export class BuildArmyTask {
  static async do(base: Base) {
    if (
      base.getCenterBuildingsModel().hasAnyType([CENTER_BUILDING_TYPE.Army])
    ) {
      console.log(
        new Date(),
        base.getUser().getEmail(),
        base.getName(),
        'Army already exists',
      );

      return false;
    }

    if (
      !base
        .getCenterBuildingsModel()
        .isTypeAvailableBySchedule(CENTER_BUILDING_TYPE.Army, base.isMain())
    ) {
      console.log(
        new Date(),
        base.getUser().getEmail(),
        base.getName(),
        'Army is not available by schedule',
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
        'Army:EmptySpotNotFound',
      );

      return false;
    }

    if (!base.getResources().isTier1Above(600)) {
      console.log(
        new Date(),
        base.getUser().getEmail(),
        base.getName(),
        'Army:ResourcesNotEnough',
      );

      return false;
    }

    try {
      await base.startBuilding({
        emptySpotId: emptySpot.id,
        buildingType: CENTER_BUILDING_TYPE.Army,
      });

      console.log(
        new Date(),
        base.getUser().getEmail(),
        base.getName(),
        'Army started building',
        emptySpot,
      );

      return true;
    } catch (error) {
      console.log(
        new Date(),
        base.getUser().getEmail(),
        base.getName(),
        'BuildArmyTask:startBuilding:error',
        error,
      );

      return false;
    }
  }
}
