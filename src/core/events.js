// Barramento de eventos: os sistemas conversam por aqui sem se conhecerem.
export class Bus {
  constructor() { this.map = new Map(); }
  on(evt, fn) {
    if (!this.map.has(evt)) this.map.set(evt, []);
    this.map.get(evt).push(fn);
    return () => this.off(evt, fn);
  }
  off(evt, fn) {
    const l = this.map.get(evt);
    if (l) this.map.set(evt, l.filter((f) => f !== fn));
  }
  emit(evt, data) {
    const l = this.map.get(evt);
    if (l) for (const fn of l) fn(data);
  }
}
export const bus = new Bus();
