import { Base } from '../../models/Base.model';
import { CENTER_LAND_PRICE } from './CENTER_LAND_PRICE';

export class AddCenterLandTask {
  static async do(base: Base) {
    const price =
      CENTER_LAND_PRICE[
        (base.getCenterBuildingsModel().getTotalCount() +
          1) as keyof typeof CENTER_LAND_PRICE
      ];

    if (!price) {
      console.log(
        new Date(),
        base.getUser().getEmail(),
        base.getName(),
        'AddCenterLandTask:price',
        'no price found for next center land',
        base.getCenterBuildingsModel().getTotalCount() + 1,
        price,
      );

      return false;
    }

    if (
      price.type == 't1' &&
      price.amount > base.getResources().getMinTier1()
    ) {
      console.log(
        new Date(),
        base.getUser().getEmail(),
        base.getName(),
        'AddCenterLandTask:price',
        'not enough tier1',
        price,
        price.amount > base.getResources().getMinTier1(),
      );

      return false;
    }

    if (
      price.type == 't2' &&
      price.amount > base.getResources().getMinTier2()
    ) {
      console.log(
        new Date(),
        base.getUser().getEmail(),
        base.getName(),
        'AddCenterLandTask:price',
        'not enough tier2',
        price,
        price.amount > base.getResources().getMinTier2(),
      );

      return false;
    }

    const emptySpotCount = base
      .getCenterBuildingsModel()
      .getLowestAvailableSpot();

    if (!emptySpotCount) {
      console.log(
        new Date(),
        base.getUser().getEmail(),
        base.getName(),
        'AddCenterLandTask:emptySpotCount',
        emptySpotCount,
      );

      return false;
    }

    await base.getUser().getApi().addEmptyBaseBuilding({
      baseId: base.getId(),
      spot: emptySpotCount,
    });

    console.log(
      new Date(),
      base.getUser().getEmail(),
      base.getName(),
      'AddCenterLandTask:addEmptyBaseBuilding',
      emptySpotCount,
    );

    await base.update();

    return true;
  }
}
