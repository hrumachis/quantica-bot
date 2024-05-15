import { CENTER_BUILDING_TYPE } from '../../constants';
import { Base } from '../../models/Base.model';

export class BuildBasicDiscounterTask {
  static async do(base: Base) {
    if (
      base
        .getCenterBuildingsModel()
        .hasAnyType([
          CENTER_BUILDING_TYPE.BasicDiscounter,
          CENTER_BUILDING_TYPE.AscendedDiscounter,
        ])
    ) {
      console.log(
        new Date(),
        base.getUser().getEmail(),
        base.getName(),
        'BasicDiscounter already exists',
      );

      return false;
    }

    if (
      !base
        .getCenterBuildingsModel()
        .isTypeAvailableBySchedule(
          CENTER_BUILDING_TYPE.BasicDiscounter,
          base.isMain(),
        )
    ) {
      console.log(
        new Date(),
        base.getUser().getEmail(),
        base.getName(),
        'BasicDiscounter is not available by schedule',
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
        'BasicDiscounter:EmptySpotNotFound',
      );

      return false;
    }

    if (!base.getResources().isTier1Above(1300)) {
      console.log(
        new Date(),
        base.getUser().getEmail(),
        base.getName(),
        'BasicDiscounter:Resources:tier1',
      );

      return false;
    }

    try {
      await base.startBuilding({
        emptySpotId: emptySpot.id,
        buildingType: CENTER_BUILDING_TYPE.BasicDiscounter,
      });

      console.log(
        new Date(),
        base.getUser().getEmail(),
        base.getName(),
        'Basic Discounter started building',
        emptySpot,
      );

      return true;
    } catch (error) {
      console.log(
        new Date(),
        base.getUser().getEmail(),
        base.getName(),
        'BasicDiscounter:startBuilding',
        error,
      );

      return false;
    }
  }
}
