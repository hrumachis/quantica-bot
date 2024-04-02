export class Logs {
  private list: any[] = [];
  private max: number = 20;

  public addLog(log: any) {
    this.list.push({
      time: new Date().toLocaleTimeString(),
      log,
    });

    if (this.list.length > this.max) {
      this.list.shift();
    }
  }

  public render() {
    console.log();
    console.log(`\x1b[4mLogs\x1b[0m`);

    for (let i = 0; i < this.list.length; i++) {
      console.log(this.list[i]);
    }
  }
}
