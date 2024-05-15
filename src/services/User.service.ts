import { Logs } from '../models/Logs.model';
import { User } from '../models/User.model';
import * as users from '../data/users.json';

export class UserService {
  private static instance: UserService;
  private list: User[] = [];
  private _play: boolean = true;

  public static getInstance() {
    if (!UserService.instance) {
      UserService.instance = new UserService();
    }

    return UserService.instance;
  }

  public addUser(user: User) {
    this.list.push(user);
  }

  public getUsers() {
    return this.list;
  }

  public loadUsers() {
    for (const user of users.list) {
      this.addUser(
        new User({
          logs: new Logs(),
          email: user.email,
          password: user.password,
          sleepDuration: user.sleepDuration,
          emailConfirmed: user.confirmed,
        }),
      );
    }
  }

  public async process() {
    if (!this._play) {
      return;
    }

    for (const user of this.list) {
      if (user.isSleeping()) {
        continue;
      }

      console.log(new Date(), user.getEmail(), 'Processing');

      try {
        if (!user.isOnline()) {
          await user.login();
          await user.updateBases();
        }

        await user.process();
      } catch (e) {
        console.log(e);
      }
    }
  }

  public async logout() {
    this._play = false;

    for (const user of this.list) {
      try {
        await user.logout();
      } catch (e) {}
    }
  }
}
