import { User } from './User.model';

export class Expeditions {
  private _user: User;

  public constructor(args: { user: User }) {
    this._user = args.user;
  }
}
