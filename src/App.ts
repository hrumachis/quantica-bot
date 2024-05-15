import { TradingService } from './services/Trading.service';
import { UserService } from './services/User.service';

export class App {
  private static instance: App;
  private userService: UserService = UserService.getInstance();
  private FPS: number = 30;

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

  async process() {
    TradingService.getInstance().process();
    await this.userService.process();
  }

  async loop() {
    await this.process();
    await new Promise((resolve) => setTimeout(resolve, 1000 / this.FPS));
    await this.loop();
  }
}
