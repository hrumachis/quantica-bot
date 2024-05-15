import { Base } from '../../models/Base.model';
import { MINE_LAND_PRICE } from './MINE_LAND_PRICE';

export class AddMineLandTask {
  static async do(base: Base) {
    const price =
      MINE_LAND_PRICE[
        (base.getProductionBuildingsModel().getTotalCount() +
          1) as keyof typeof MINE_LAND_PRICE
      ];

    if (!price) {
      console.log(
        new Date(),
        base.getUser().getEmail(),
        base.getName(),
        'AddMineLandTask:price',
        'no price found for next center land',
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
        'AddMineLandTask:price',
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
        'AddMineLandTask:price',
        'not enough tier2',
        price,
        price.amount > base.getResources().getMinTier2(),
      );

      return false;
    }

    const emptySpotCount = base
      .getProductionBuildingsModel()
      .getLowestAvailableSpot();

    if (!emptySpotCount) {
      console.log(
        new Date(),
        base.getUser().getEmail(),
        base.getName(),
        'AddMineLandTask:emptySpotCount',
        emptySpotCount,
      );

      return false;
    }

    await base.getUser().getApi().addEmptyProductionBuilding({
      baseId: base.getId(),
      spot: emptySpotCount,
    });

    console.log(
      new Date(),
      base.getUser().getEmail(),
      base.getName(),
      'AddMineLandTask:addEmptyProductionBuilding',
      emptySpotCount,
    );

    await base.update();

    return true;
  }
}
