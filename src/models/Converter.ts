import { CENTER_BUILDING_TYPE } from '../constants';
import { Base } from './Base.model';
import { User } from './User.model';

export class Converter {
  private _user: User;
  private readonly _base: Base;
  private _earliestFinishConvertTimestamp: number = 0;

  public constructor(args: { user: User; base: Base }) {
    this._user = args.user;
    this._base = args.base;
  }

  public hasBuilding() {
    return !!this._base
      .getCenterBuildingsModel()
      .findByType(CENTER_BUILDING_TYPE.Converter);
  }

  public isMaxLevel() {
    return this._base
      .getCenterBuildingsModel()
      .isMaxLevel(CENTER_BUILDING_TYPE.Converter);
  }

  public isReadyToConvert() {
    return this._earliestFinishConvertTimestamp <= Date.now();
  }

  public async process() {
    try {
      if (!this.hasBuilding()) {
        console.log(
          new Date(),
          this._user.getEmail(),
          this._base.getName(),
          'Converter:NoBuilding',
        );

        return;
      }

      if (!this.isMaxLevel()) {
        console.log(
          new Date(),
          this._user.getEmail(),
          this._base.getName(),
          'Converter:NotMaxLevel',
        );

        return;
      }

      if (!this._base.getStorage().isAnyTier2Above(100)) {
        console.log(
          new Date(),
          this._user.getEmail(),
          this._base.getName(),
          'Converter:NotEnoughTier2',
        );

        return;
      }

      if (this._base.getStorage().isTier2Above(50000)) {
        console.log(
          new Date(),
          this._user.getEmail(),
          this._base.getName(),
          'Converter:NotEnoughTier2',
        );

        return;
      }

      if (!this.isReadyToConvert()) {
        console.log(
          new Date(),
          this._user.getEmail(),
          this._base.getName(),
          'Converter:NotReadyToConvert',
        );

        return;
      }

      await this.convert();
    } catch (e) {}
  }

  private async convert() {
    const currentCoverting = await this._user.getApi().converterGet({
      baseId: this._base.getId(),
    });

    if (!currentCoverting.success) {
      console.error(
        new Date(),
        this._user.getEmail(),
        this._base.getName(),
        'Converter:convert:error',
        currentCoverting,
      );

      return;
    }

    if (currentCoverting.converters.length) {
      this._earliestFinishConvertTimestamp = Math.min(
        ...currentCoverting.converters.map((converter: any) =>
          new Date(converter.finishesAt).getTime(),
        ),
      );

      console.log(
        new Date(),
        this._user.getEmail(),
        this._base.getName(),
        'Converter:nextConvertTimestamp',
        new Date(this._earliestFinishConvertTimestamp),
      );
    }

    if (currentCoverting.converters.length >= 2) {
      console.log(
        new Date(),
        this._user.getEmail(),
        this._base.getName(),
        'Converter:MaxConverters',
      );

      return;
    }

    const minAmount = 100;
    const tier2Current = this._base.getResources().getTier2();

    if (this._base.getResources().getMinTier1() < minAmount * 800) {
      console.log(
        new Date(),
        this._user.getEmail(),
        this._base.getName(),
        'Converter:NotEnoughTier1',
      );

      return;
    }

    // Make tier2 array
    const tier2: {
      type: number;
      amount: number;
    }[] = [
      {
        type: 5,
        amount: tier2Current.r5,
      },
      {
        type: 6,
        amount: tier2Current.r6,
      },
      {
        type: 7,
        amount: tier2Current.r7,
      },
      {
        type: 8,
        amount: tier2Current.r8,
      },
    ];

    // Get lowest tier type by lowset resource amount
    // exclude 0 amount
    const lowestTier = tier2.reduce((prev, current) =>
      prev.amount < current.amount && current.amount > 0 ? prev : current,
    );

    await this._user.getApi().converterConvert({
      baseId: this._base.getId(),
      resourceType: lowestTier.type,
      amount: minAmount,
    });

    console.log(
      new Date(),
      this._user.getEmail(),
      this._base.getName(),
      'Converter:convert',
      lowestTier.type,
      minAmount,
    );

    await this.convert();
  }
}
