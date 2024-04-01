export class Task {
  private start: Date;
  private end: Date;
  private name: string;
  private id: string;
  private type: any;

  constructor(end: Date, name: string, id: string, type: any) {
    this.start = new Date();
    this.end = end;
    this.name = name;
    this.id = id;
    this.type = type;
  }

  // ---> Getters
  public getTimeLeft() {
    const now = new Date();
    const timeLeft = (this.end as any) - (now as any);

    return timeLeft;
  }

  public getReadableTimeLeft() {
    const timeLeft = this.getTimeLeft();
    const hours = Math.floor(timeLeft / 3600000);
    const minutes = Math.floor((timeLeft - hours * 3600000) / 60000);
    const seconds = Math.floor(
      (timeLeft - hours * 3600000 - minutes * 60000) / 1000,
    );

    if (hours < 0) {
      return 'Done';
    }

    return `${hours}:${minutes}:${seconds}`;
  }

  public getId() {
    return this.id;
  }

  public getName() {
    return this.name;
  }

  // ---> Boolean
  public isDone() {
    const now = new Date();
    return now > this.end;
  }
}
