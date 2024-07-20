import { CENTER_BUILDING_TYPE } from '../../constants';
import { Base } from '../../models/Base.model';

export class DowngradeConverterTask {
  static async do(base: Base) {
    const building = base
      .getCenterBuildingsModel()
      .findByType(CENTER_BUILDING_TYPE.Converter);

    if (!building) {
      throw new Error('DowngradeConverterTask:do:NoBuildingFound');
    }

    if (!base.getStorage().isTier2Above(50000)) {
      throw new Error('DowngradeConverterTask:do:StillNeed');
    }

    if (building.downgrading) {
      throw new Error('DowngradeConverterTask:do:BuildingIsDowngrading');
    }

    try {
      await base
        .getUser()
        .getApi()
        .downgradeBaseBuilding(base.getId(), building.id);

      console.log(
        new Date(),
        base.getUser().getEmail(),
        base.getName(),
        'DowngradeConverterTask:do',
        building,
      );

      return true;
    } catch (e) {
      if (e instanceof Error) {
        throw new Error(`DowngradeConverterTask:do:Failed:${e.message}`);
      }

      throw new Error('DowngradeConverterTask:do:Failed:unknown-error');
    }
  }
}
