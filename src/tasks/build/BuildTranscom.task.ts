import { CENTER_BUILDING_TYPE } from '../../constants';
import { Base } from '../../models/Base.model';

export class BuildTranscomTask {
  static async do(base: Base) {
    if (
      base.getCenterBuildingsModel().hasAnyType([CENTER_BUILDING_TYPE.Transcom])
    ) {
      console.log(
        new Date(),
        base.getUser().getEmail(),
        base.getName(),
        'Transcom already exists',
      );

      return false;
    }

    if (
      !base
        .getCenterBuildingsModel()
        .isTypeAvailableBySchedule(CENTER_BUILDING_TYPE.Transcom, base.isMain())
    ) {
      console.log(
        new Date(),
        base.getUser().getEmail(),
        base.getName(),
        'Transcom is not available by schedule',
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
        'Transcom:EmptySpotNotFound',
      );

      return false;
    }

    if (!base.getResources().isTier1Above(2000)) {
      console.log(
        new Date(),
        base.getUser().getEmail(),
        base.getName(),
        'Transcom:ResourcesNotEnough',
      );

      return true;
    }

    try {
      await base.startBuilding({
        emptySpotId: emptySpot.id,
        buildingType: CENTER_BUILDING_TYPE.Transcom,
      });

      console.log(
        new Date(),
        base.getUser().getEmail(),
        base.getName(),
        'BuildTranscomTask:startBuilding',
        emptySpot,
      );

      return true;
    } catch (e) {
      console.log(
        new Date(),
        base.getUser().getEmail(),
        base.getName(),
        'Transcom:startBuilding',
        'Error starting building',
      );

      return false;
    }
  }
}
