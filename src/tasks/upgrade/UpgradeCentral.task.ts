import { CENTER_BUILDING_TYPE } from '../../constants';
import { Base } from '../../models/Base.model';

export class UpgradeCentralTask {
  static async do(base: Base) {
    const central = base
      .getCenterBuildingsModel()
      .findByType(CENTER_BUILDING_TYPE.Central);

    if (!central) {
      const emptySpot = base
        .getCenterBuildingsModel()
        .findByType(CENTER_BUILDING_TYPE.EmptySpot);

      if (!emptySpot) {
        console.log(
          new Date(),
          base.getUser().getEmail(),
          base.getName(),
          'UpgradeCentralTask:EmptySpotNotFound',
        );

        return false;
      }

      if (!base.getResources().isTier1Above(100)) {
        console.log(
          new Date(),
          base.getUser().getEmail(),
          base.getName(),
          'UpgradeCentralTask:ResourcesNotEnough',
        );

        return true;
      }

      await base.startBuilding({
        emptySpotId: emptySpot.id,
        buildingType: CENTER_BUILDING_TYPE.Central,
      });

      console.log(
        new Date(),
        base.getUser().getEmail(),
        base.getName(),
        'UpgradeCentralTask:startBuilding',
        emptySpot,
      );

      return true;
    }

    if (central.upgrading) {
      console.log(
        new Date(),
        base.getUser().getEmail(),
        base.getName(),
        'UpgradeCentralTask:Upgrading',
      );

      return false;
    }

    if (central.level >= central.maxLevel) {
      console.log(
        new Date(),
        base.getUser().getEmail(),
        base.getName(),
        'UpgradeCentralTask:MaxLevel',
      );

      return false;
    }

    const conditionGroups = [
      [central.level < 12],
      [
        central.level < 20,
        base.getStorage().isTier1Above(20000),
        base.getResources().isTier1Above(3000),
      ],
      [
        central.level < 30,
        base.getStorage().isTier1Above(100000),
        base.getResources().isTier1Above(50000),
      ],
      [central.level < 40, base.getResources().isTier2Above(10000)],
    ];

    if (!conditionGroups.some((conditions) => conditions.every(Boolean))) {
      console.log(
        new Date(),
        base.getUser().getEmail(),
        base.getName(),
        'UpgradeCentralTask:ConditionsNotMet',
      );

      return false;
    }

    try {
      await base.upgradeBuilding(central.id);

      console.log(
        new Date(),
        base.getUser().getEmail(),
        base.getName(),
        'UpgradeCentralTask:upgradeBuilding',
        central,
      );

      return true;
    } catch (e) {
      console.log(
        new Date(),
        base.getUser().getEmail(),
        base.getName(),
        'UpgradeCentralTask:ErrorUpgrading',
      );

      return false;
    }
  }
}
