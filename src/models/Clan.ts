import { Base } from './Base.model';
import { User } from './User.model';

export class Clan {
  private _user: User;

  public constructor(args: { user: User }) {
    this._user = args.user;
  }

  public async processBase(base: Base) {
    try {
      if (base.getResources().isTier1Above(2000000)) {
        const minValue = 1000000;

        this._user.getApi().donateClan({
          baseId: base.getId(),
          payload: {
            r1: Math.round(base.getResources().getR1().getValue() - minValue),
            r2: Math.round(base.getResources().getR2().getValue() - minValue),
            r3: Math.round(base.getResources().getR3().getValue() - minValue),
            r4: Math.round(base.getResources().getR4().getValue() - minValue),
          },
        });
      }
    } catch (e) {
      console.error(new Date(), 'Clan:process:error', e);
    }
  }
}
