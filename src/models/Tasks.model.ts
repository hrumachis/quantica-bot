import { Task } from './Task.model';

export class Tasks {
  private maxTasks = 4;
  private tasks: Task[] = [];
  private upgradingIds: Map<any, any> = new Map();

  // ---> Getters
  getTotalTasks() {
    return this.tasks.length;
  }

  public getAllTasks() {
    return this.tasks;
  }

  public getFreeTasksCount() {
    return this.maxTasks - this.getTotalTasks();
  }

  isSpaceAvailable() {
    return this.getTotalTasks() < this.maxTasks;
  }

  // ---> Setters
  setMaxTasks(maxTasks: number) {
    this.maxTasks = maxTasks;
  }

  // ---> Actions
  public getDoneTasks() {
    return this.tasks.filter((task) => task.isDone());
  }

  public removeTasksByIds(ids: string[]) {
    for (let i = 0; i < ids.length; i++) {
      const id = ids[i];
      const taskIndex = this.tasks.findIndex((task) => task.getId() === id);

      if (taskIndex === -1) {
        continue;
      }

      this.tasks.splice(taskIndex, 1);
      this.upgradingIds.delete(id);
    }
  }

  addNewTask(duration: Date, name: string, id: string, type: number) {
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
