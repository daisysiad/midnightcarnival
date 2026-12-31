/**
 * MIDNIGHT CARNIVAL - Hash-Based Static SPA Router
 * - Reliable on static hosting (Vercel) and local file/http servers
 * - Preserves browser Back/Forward history and page refresh routes
 * - Runs clean teardown (`onLeave`) before transitioning views
 * - Renders a designed carnival 404 fallback on unknown routes
 */

import { eventBus } from './event-bus.js';

class CarnivalRouter {
  constructor() {
    this._routes = [];
    this._notFoundHandler = null;
    this._currentCleanup = null;
    this._currentPath = null;
    this._started = false;
  }

  register(pattern, handler) {
    // Convert pattern like "/district/:id" into RegExp + param names
    const paramNames = [];
    const regexStr = pattern
      .replace(/\/+$/, '')
      .replace(/:([A-Za-z0-9_]+)/g, (_, name) => {
        paramNames.push(name);
        return '([^/]+)';
      });
    const regex = new RegExp(`^${regexStr || '/'}$`);
    this._routes.push({ pattern, regex, paramNames, handler });
  }

  setNotFound(handler) {
    this._notFoundHandler = handler;
  }

  getCurrentPath() {
    const rawHash = window.location.hash || '';
    const cleaned = rawHash.replace(/^#/, '').split('?')[0].replace(/\/+$/, '');
    return cleaned || '/entrance';
  }

  navigate(path, { replace = false } = {}) {
    const normalized = path.startsWith('/') ? path : `/${path}`;
    const targetHash = `#${normalized}`;
    if (replace) {
      window.location.replace(targetHash);
      this._resolve();
    } else if (window.location.hash === targetHash) {
      this._resolve();
    } else {
      window.location.hash = targetHash;
    }
  }

  start() {
    if (this._started) return;
    this._started = true;
    window.addEventListener('hashchange', () => this._resolve());
    if (!window.location.hash) {
      window.history.replaceState(null, '', '#/entrance');
    }
    this._resolve();
  }

  _resolve() {
    const path = this.getCurrentPath();

    // Teardown previous view cleanly (timers, listeners, attraction-specific audio)
    if (typeof this._currentCleanup === 'function') {
      try {
        this._currentCleanup();
      } catch (err) {
        console.error('[Router] Error during view cleanup:', err);
      }
      this._currentCleanup = null;
    }

    let matched = null;
    let params = {};
    for (const route of this._routes) {
      const m = path.match(route.regex);
      if (m) {
        matched = route;
        route.paramNames.forEach((name, idx) => {
          params[name] = decodeURIComponent(m[idx + 1]);
        });
        break;
      }
    }

    this._currentPath = path;
    window.scrollTo({ top: 0, behavior: 'instant' });

    if (matched) {
      const cleanup = matched.handler({ path, params });
      if (typeof cleanup === 'function') {
        this._currentCleanup = cleanup;
      }
    } else if (this._notFoundHandler) {
      const cleanup = this._notFoundHandler({ path });
      if (typeof cleanup === 'function') {
        this._currentCleanup = cleanup;
      }
    }

    eventBus.emit('router:navigated', { path, params, found: Boolean(matched) });
  }
}

export const router = new CarnivalRouter();
