import { User } from './User.model';

export class Items {
  private _user: User;

  public constructor(args: { user: User }) {
    this._user = args.user;
  }

  public async process() {
    for (let i = 0; i < 500; i++) {
      try {
        await this._user.getApi().useItem(6, 'atk_bonus');
      } catch (e: any) {
        console.log(e.data);
      }
    }
  }
}
