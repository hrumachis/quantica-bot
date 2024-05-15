import { CENTER_BUILDING_TYPE } from '../../constants';
import { Base } from '../../models/Base.model';

export class UpgradeBasicDiscounterTask {
  static async do(base: Base) {
    if (
      !base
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
        'UpgradeBasicDiscounterTask:do',
        'No building found',
      );

      return false;
    }

    if (
      base
        .getCenterBuildingsModel()
        .hasAnyType([CENTER_BUILDING_TYPE.BasicDiscounter])
    ) {
      if (
        base
          .getCenterBuildingsModel()
          .isMaxLevel(CENTER_BUILDING_TYPE.BasicDiscounter)
      ) {
        console.log(
          new Date(),
          base.getUser().getEmail(),
          base.getName(),
          'UpgradeBasicDiscounterTask:do',
          'Max level reached',
        );

        return false;
      }

      try {
        const building = base
          .getCenterBuildingsModel()
          .findByType(CENTER_BUILDING_TYPE.BasicDiscounter);

        if (!building) {
          console.log(
            new Date(),
            base.getUser().getEmail(),
            base.getName(),
            'UpgradeBasicDiscounterTask:do',
            'Building not found',
          );

          return false;
        }

        if (building.upgrading) {
          console.log(
            new Date(),
            base.getUser().getEmail(),
            base.getName(),
            'UpgradeBasicDiscounterTask:do',
            'Building is upgrading',
          );

          return false;
        }

        await base.upgradeBuilding(building.id);

        console.log(
          new Date(),
          base.getUser().getEmail(),
          base.getName(),
          'UpgradeBasicDiscounterTask:do',
          'Upgrading',
          CENTER_BUILDING_TYPE.BasicDiscounter,
        );

        return true;
      } catch (e) {
        console.log(
          new Date(),
          base.getUser().getEmail(),
          base.getName(),
          'UpgradeBasicDiscounterTask:do',
          'Error upgrading',
        );

        return false;
      }
    }

    if (
      base
        .getCenterBuildingsModel()
        .hasAnyType([CENTER_BUILDING_TYPE.AscendedDiscounter])
    ) {
      if (
        base
          .getCenterBuildingsModel()
          .isMaxLevel(CENTER_BUILDING_TYPE.AscendedDiscounter)
      ) {
        console.log(
          new Date(),
          base.getUser().getEmail(),
          base.getName(),
          'UpgradeBasicDiscounterTask:do',
          'Max level reached',
        );

        return false;
      }

      if (!base.getResources().isTier2Above(5000)) {
        console.log(
          new Date(),
          base.getUser().getEmail(),
          base.getName(),
          'UpgradeBasicDiscounterTask:do',
          'Not enough resources',
        );

        return false;
      }

      try {
        const building = base
          .getCenterBuildingsModel()
          .findByType(CENTER_BUILDING_TYPE.AscendedDiscounter);

        if (!building) {
          console.log(
            new Date(),
            base.getUser().getEmail(),
            base.getName(),
            'UpgradeBasicDiscounterTask:do',
            'Building not found',
          );

          return false;
        }

        if (building.upgrading) {
          console.log(
            new Date(),
            base.getUser().getEmail(),
            base.getName(),
            'UpgradeBasicDiscounterTask:do',
            'Building is upgrading',
          );

          return false;
        }

        await base.upgradeBuilding(building.id);

        console.log(
          new Date(),
          base.getUser().getEmail(),
          base.getName(),
          'UpgradeBasicDiscounterTask:do',
          'Upgrading',
          CENTER_BUILDING_TYPE.AscendedDiscounter,
        );

        return true;
      } catch (e) {
        console.log(
          new Date(),
          base.getUser().getEmail(),
          base.getName(),
          'UpgradeBasicDiscounterTask:do',
          'Error upgrading',
        );

        return false;
      }
    }

    console.log(
      new Date(),
      base.getUser().getEmail(),
      base.getName(),
      'UpgradeBasic DiscounterTask:do',
      'No building found',
    );

    return false;
  }
}
