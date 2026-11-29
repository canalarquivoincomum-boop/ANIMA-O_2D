export const SEASONS = ['Primavera', 'Verão', 'Outono', 'Inverno'];

export class Clock {
  constructor({ yearSeconds, daySeconds, startHour }) {
    this.yearSeconds = yearSeconds;
    this.daySeconds = daySeconds;
    this.t = (startHour / 24) * daySeconds;
  }
  advance(dt) { this.t += dt; }
  get hour() { return ((this.t % this.daySeconds) / this.daySeconds) * 24; }
  get dayIndex() { return Math.floor(this.t / this.daySeconds); }
  get daysPerYear() { return Math.round(this.yearSeconds / this.daySeconds); }
  get year() { return Math.floor(this.t / this.yearSeconds); }
  get dayOfYear() { return this.dayIndex % this.daysPerYear; }
  get yearFrac() { return (this.t % this.yearSeconds) / this.yearSeconds; }
  get season() { return Math.floor(this.yearFrac * 4) % 4; }
  get seasonName() { return SEASONS[this.season]; }
  ageOf(birthT) { return (this.t - birthT) / this.yearSeconds; }
  stamp() {
    const h = Math.floor(this.hour);
    const m = Math.floor((this.hour - h) * 60);
    return `Ano ${this.year + 1}, dia ${this.dayOfYear + 1}, ${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
  }
}
