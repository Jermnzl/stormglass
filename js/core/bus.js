// Tiny event bus shared by every system.
export function createBus() {
  const map = new Map();
  return {
    on(type, fn) { (map.get(type) || map.set(type, new Set()).get(type)).add(fn); return () => this.off(type, fn); },
    off(type, fn) { map.get(type)?.delete(fn); },
    emit(type, data) { for (const fn of [...(map.get(type) || [])]) fn(data); },
    /** Runs make() and remembers everything that starts listening meanwhile. Returns [what make gave back, a function that silences the lot]. */
    during(make) {
      const mine = [], on = this.on; this.on = (type, fn) => { mine.push([type, fn]); return on.call(this, type, fn); };
      try { return [make(), () => { for (const [type, fn] of mine.splice(0)) this.off(type, fn); }]; } finally { this.on = on; }
    },
  };
}
