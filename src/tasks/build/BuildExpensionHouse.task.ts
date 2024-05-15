import { CENTER_BUILDING_TYPE } from '../../constants';
import { Base } from '../../models/Base.model';

export class BuildExpensionHouseTask {
  static async do(base: Base) {
    if (!base.isMain()) {
      console.log(
        new Date(),
        base.getUser().getEmail(),
        base.getName(),
        'BuildExpensionHouseTask:NotMainBase',
      );

      return false;
    }

    if (
      base
        .getCenterBuildingsModel()
        .hasAnyType([CENTER_BUILDING_TYPE.ExpensionHouse])
    ) {
      console.log(
        new Date(),
        base.getUser().getEmail(),
        base.getName(),
        'ExpensionHouse already exists',
      );

      return false;
    }

    if (
      !base
        .getCenterBuildingsModel()
        .isTypeAvailableBySchedule(
          CENTER_BUILDING_TYPE.ExpensionHouse,
          base.isMain(),
        )
    ) {
      console.log(
        new Date(),
        base.getUser().getEmail(),
        base.getName(),
        'ExpensionHouse is not available by schedule',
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
        'ExpensionHouse:EmptySpotNotFound',
      );

      return false;
    }

    if (!base.getResources().isTier1Above(3000)) {
      console.log(
        new Date(),
        base.getUser().getEmail(),
        base.getName(),
        'ExpensionHouse:ResourcesNotEnough',
      );

      return false;
    }

    try {
      await base.startBuilding({
        emptySpotId: emptySpot.id,
        buildingType: CENTER_BUILDING_TYPE.ExpensionHouse,
      });

      console.log(
        new Date(),
        base.getUser().getEmail(),
        base.getName(),
        'BuildExpensionHouseTask:startBuilding',
        emptySpot,
      );

      return true;
    } catch (error) {
      console.log(
        new Date(),
        base.getUser().getEmail(),
        base.getName(),
        'BuildExpensionHouseTask:startBuilding',
        error,
      );

      return false;
    }
  }
}
