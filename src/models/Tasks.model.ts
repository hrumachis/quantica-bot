import { Task } from './Task.model';

export class Tasks {
  private maxTasks = 4;
  private tasks: Task[] = [];
  private upgradingIds: Map<any, any> = new Map();

  // ---> Getters
  getTotalTasks() {
    return this.tasks.length;
  }

  isSpaceAvailable() {
    return this.getTotalTasks() < this.maxTasks;
  }

  // ---> Actions
  checkTasks() {
    let updateNeed = false;

    this.tasks.forEach((task) => {
      if (task.isDone()) {
        this.tasks.splice(this.tasks.indexOf(task), 1);
        this.upgradingIds.delete(task.getId());
        updateNeed = true;
      }
    });

    return updateNeed;
  }

  addNewTask(duration: Date, name: string, id: string, type: any) {
    if (this.upgradingIds.has(id)) {
      return;
    }

    const task = new Task(duration, name, id, type);

    this.tasks.push(task);
    this.upgradingIds.set(id, task);
  }

  render() {
    console.log(
      `\x1b[4mWorkers ${this.getTotalTasks()}/${this.maxTasks}\x1b[0m`,
    );

    for (let i = 1; i <= this.maxTasks; i++) {
      const worker = this.tasks[i - 1];
      const workerJob =
        worker != undefined
          ? `\x1b[34m${worker.getName()} ${worker.getReadableTimeLeft()}\x1b[0m`
          : '\x1b[34mIdle\x1b[0m';
      console.log(`${i}: ${workerJob}`);
    }

    console.log();
  }
}
