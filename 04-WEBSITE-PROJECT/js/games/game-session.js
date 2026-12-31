/**
 * MIDNIGHT CARNIVAL - Managed Game Session Lifecycle Helper
 * Automatically tracks and tears down every timer, RAF loop, and DOM listener
 * so reopening or leaving any of the 26 games NEVER leaks timers or duplicates events.
 */

export class GameSession {
  constructor(stageEl, { onFinish }) {
    this.stageEl = stageEl;
    this._onFinish = onFinish;
    this._intervals = new Set();
    this._timeouts = new Set();
    this._rafs = new Set();
    this._listeners = [];
    this._cleanups = [];
    this.destroyed = false;
    this.finished = false;
  }

  setInterval(fn, ms) {
    if (this.destroyed) return null;
    const id = window.setInterval(() => {
      if (!this.destroyed && !this.finished) fn();
    }, ms);
    this._intervals.add(id);
    return id;
  }

  clearInterval(id) {
    if (id == null) return;
    window.clearInterval(id);
    this._intervals.delete(id);
  }

  setTimeout(fn, ms) {
    if (this.destroyed) return null;
    const id = window.setTimeout(() => {
      this._timeouts.delete(id);
      if (!this.destroyed && !this.finished) fn();
    }, ms);
    this._timeouts.add(id);
    return id;
  }

  clearTimeout(id) {
    if (id == null) return;
    window.clearTimeout(id);
    this._timeouts.delete(id);
  }

  rafLoop(stepFn) {
    let lastTs = performance.now();
    const tick = (ts) => {
      if (this.destroyed || this.finished) return;
      const dt = Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;
      stepFn(dt, ts);
      if (!this.destroyed && !this.finished) {
        const nextId = window.requestAnimationFrame(tick);
        this._rafs.add(nextId);
      }
    };
    const id = window.requestAnimationFrame(tick);
    this._rafs.add(id);
    return id;
  }

  listen(target, event, handler, opts) {
    if (this.destroyed || !target) return;
    target.addEventListener(event, handler, opts);
    this._listeners.push({ target, event, handler, opts });
  }

  onCleanup(fn) {
    if (typeof fn === 'function') this._cleanups.push(fn);
  }

  finish(result) {
    if (this.destroyed || this.finished) return;
    this.finished = true;
    this._stopTimers();
    if (typeof this._onFinish === 'function') {
      this._onFinish(result);
    }
  }

  _stopTimers() {
    this._intervals.forEach((id) => window.clearInterval(id));
    this._intervals.clear();
    this._timeouts.forEach((id) => window.clearTimeout(id));
    this._timeouts.clear();
    this._rafs.forEach((id) => window.cancelAnimationFrame(id));
    this._rafs.clear();
  }

  destroy() {
    if (this.destroyed) return;
    this.destroyed = true;
    this._stopTimers();
    this._listeners.forEach(({ target, event, handler, opts }) => {
      try {
        target.removeEventListener(event, handler, opts);
      } catch {
        // noop
      }
    });
    this._listeners = [];
    this._cleanups.forEach((fn) => {
      try {
        fn();
      } catch {
        // noop
      }
    });
    this._cleanups = [];
  }
}
