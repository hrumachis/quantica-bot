import { CENTER_BUILDING_TYPE } from '../../constants';
import { Base } from '../../models/Base.model';

export class BuildConverterTask {
  static async do(base: Base) {
    if (base.getResources().isTier2Above(30000)) {
      console.log(
        new Date(),
        base.getUser().getEmail(),
        base.getName(),
        'BuildConverterTask:NotMainBase',
      );

      return false;
    }

    if (
      base
        .getCenterBuildingsModel()
        .hasAnyType([CENTER_BUILDING_TYPE.Converter])
    ) {
      console.log(
        new Date(),
        base.getUser().getEmail(),
        base.getName(),
        'Converter already exists',
      );

      return false;
    }

    if (base.getStorage().isTier2Above(50000)) {
      console.log(
        new Date(),
        base.getUser().getEmail(),
        base.getName(),
        'BuildConverterTask:do',
        'no need converter',
      );

      return false;
    }

    if (
      !base
        .getCenterBuildingsModel()
        .isTypeAvailableBySchedule(
          CENTER_BUILDING_TYPE.Converter,
          base.isMain(),
        )
    ) {
      console.log(
        new Date(),
        base.getUser().getEmail(),
        base.getName(),
        'Converter is not available by schedule',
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
        'Converter:EmptySpotNotFound',
      );

      return false;
    }

    if (!base.getResources().isTier1Above(13000)) {
      console.log(
        new Date(),
        base.getUser().getEmail(),
        base.getName(),
        'Converter:ResourcesNotEnough',
      );

      return false;
    }

    try {
      await base.startBuilding({
        emptySpotId: emptySpot.id,
        buildingType: CENTER_BUILDING_TYPE.Converter,
      });

      console.log(
        new Date(),
        base.getUser().getEmail(),
        base.getName(),
        'BuildConverterTask:startBuilding',
        emptySpot,
      );

      return true;
    } catch (error) {
      console.log(
        new Date(),
        base.getUser().getEmail(),
        base.getName(),
        'BuildConverterTask:startBuilding:error',
        error,
      );

      return false;
    }
  }
}
