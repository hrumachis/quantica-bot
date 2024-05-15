export class DateHelper {
  // HH:mm:ss:SSS
  public static createReadableTimeLeftByDate(date: Date) {
    if (typeof date === 'string') {
      date = new Date(date);
    }

    const now = new Date();
    const diff = date.getTime() - now.getTime();

    if (diff <= 0) {
      return '00:00:00:000';
    }

    const hours = Math.floor(diff / 1000 / 60 / 60);
    const minutes = Math.floor((diff / 1000 / 60) % 60);
    const seconds = Math.floor((diff / 1000) % 60);
    const milliseconds = diff % 1000;

    return `${hours.toString().padStart(2, '0')}:${minutes
      .toString()
      .padStart(2, '0')}:${seconds.toString().padStart(2, '0')}:${milliseconds
      .toString()
      .padStart(3, '0')}`;
  }

  public static isAfterNow(date: Date) {
    return date.getTime() >= new Date().getTime();
  }
}
