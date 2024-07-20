import { Base } from './Base.model';
import { User } from './User.model';

export class Clan {
  private _user: User;

  public constructor(args: { user: User }) {
    this._user = args.user;
  }

  public async processBase(base: Base) {
    try {
      if (base.isBuildingsMaxed()) {
        await this.donateTier1(base);

        if (!base.getArmy().isQueueFull()) {
          throw new Error('Clan:processBase:ArmyQueueNotFull');
        }

        await this.donateTier2(base);
      } else {
        if (!base.getArmy().isQueueFull()) {
          throw new Error('Clan:processBase:ArmyQueueNotFull');
        }

        await this.donateTier1(base);
      }
    } catch (e) {
      if (e instanceof Error) {
        console.error(
          new Date(),
          this._user.getEmail(),
          base.getName(),
          e.message,
        );
      }
    }
  }

  private async donateTier2(base: Base) {
    try {
      if (!base.getResources().isTier2Above(550000)) {
        throw new Error('Clan:donateTier2:NotEnoughResources');
      }

      const minValue = 500000;

      await this._user.getApi().donateClan({
        baseId: base.getId(),
        payload: {
          r5: Math.round(base.getResources().getTier2().r5 - minValue),
          r6: Math.round(base.getResources().getTier2().r6 - minValue),
          r7: Math.round(base.getResources().getTier2().r7 - minValue),
          r8: Math.round(base.getResources().getTier2().r8 - minValue),
        },
      });

      console.log(
        new Date(),
        this._user.getEmail(),
        base.getName(),
        'Clan:donateTier2:submitted',
      );
    } catch (e) {
      if (e instanceof Error) {
        console.error(
          new Date(),
          this._user.getEmail(),
          base.getName(),
          e.message,
        );
      }
    }
  }

  private async donateTier1(base: Base) {
    try {
      if (!base.getResources().isTier1Above(1400000)) {
        throw new Error('Clan:donateTier1:NotEnoughResources');
      }

      const minValue = 1000000;

      await this._user.getApi().donateClan({
        baseId: base.getId(),
        payload: {
          r1: Math.round(base.getResources().getTier1().r1 - minValue),
          r2: Math.round(base.getResources().getTier1().r2 - minValue),
          r3: Math.round(base.getResources().getTier1().r3 - minValue),
          r4: Math.round(base.getResources().getTier1().r4 - minValue),
        },
      });

      console.log(
        new Date(),
        this._user.getEmail(),
        base.getName(),
        'Clan:donateTier1:submitted',
      );
    } catch (e) {
      if (e instanceof Error) {
        console.error(
          new Date(),
          this._user.getEmail(),
          base.getName(),
          e.message,
        );
      }
    }
  }
}
