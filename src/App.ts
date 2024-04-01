import { Logs } from './models/Logs.model';
import { User } from './models/User.model';

export class App {
  private logs: Logs = new Logs();
  private user: User = new User();
  private FPS: number = 1;

  start() {
    this.loop();
  }

  async shutdown() {
    await this.user.logout();
  }

  render() {
    console.clear();
    this.user.renderBases();
    this.logs.render();
  }

  async process() {
    try {
      if (!this.user.isOnline()) {
        await this.user.login();
        await this.user.updateBases();
      }

      await this.user.process();
    } catch (e) {
      this.logs.addLog(e);
    }
  }

  async loop() {
    this.render();
    await this.process();

    setTimeout(() => {
      this.loop();
    }, 1000 / this.FPS);
  }
}
