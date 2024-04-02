import { Logs } from '../models/Logs.model';
import { User } from '../models/User.model';
import * as users from '../data/users.json';

export class UserService {
  private static instance: UserService;
  private list: User[] = [];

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
        }),
      );
    }
  }

  public async process() {
    for (const user of this.list) {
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
    for (const user of this.list) {
      await user.logout();
    }
  }
}
