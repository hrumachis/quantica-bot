import { UserService } from './services/User.service';

export class App {
  private static instance: App;
  private userService: UserService = UserService.getInstance();
  private FPS: number = 1 / 30;

  public static getInstance() {
    if (!App.instance) {
      App.instance = new App();
    }

    return App.instance;
  }

  private constructor() {
    this.userService.loadUsers();
  }

  start() {
    this.loop();
  }

  async shutdown() {
    await this.userService.logout();
  }

  render() {
    // console.clear();
    // this.user.render();
    // this.logs.render();
  }

  async process() {
    await this.userService.process();
  }

  async loop() {
    this.render();
    await this.process();

    setTimeout(() => {
      this.loop();
    }, 1000 / this.FPS);
  }
}
