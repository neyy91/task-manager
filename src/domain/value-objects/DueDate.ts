export class DueDate {
  readonly date: Date;
  constructor(date: Date) {
    if (isNaN(date.getTime())) throw new Error('Invalid date');
    this.date = date;
  }

  isWithinNextHours(hours: number): boolean {
    const now = new Date();
    const diffMs = this.date.getTime() - now.getTime();
    return diffMs > 0 && diffMs <= hours * 3600 * 1000;
  }
}
