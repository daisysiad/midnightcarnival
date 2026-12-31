/**
 * MIDNIGHT CARNIVAL - Toast & Stamp Notification Manager
 */

import { audioManager } from './audio-manager.js';
import { eventBus } from './event-bus.js';
import { escapeHtml } from './utils.js';

class NotificationManager {
  constructor() {
    this._host = null;
  }

  init(hostEl) {
    this._host = hostEl;

    eventBus.on('stamp:earned', ({ stamp }) => {
      this.show({
        icon: '★',
        title: `Stempel Baru: ${stamp.title}`,
        message: stamp.description,
        sfx: 'collect-stamp',
      });
    });
  }

  show({ icon = '✦', title = '', message = '', durationMs = 4200, sfx = 'ui-notify' } = {}) {
    if (!this._host) return;
    const toast = document.createElement('div');
    toast.className = 'mc-toast anim-fade-up';
    toast.setAttribute('role', 'status');
    toast.innerHTML = `
      <span style="font-size:1.35rem; color:var(--color-butter); flex-shrink:0;">${escapeHtml(icon)}</span>
      <div style="font-size:var(--text-sm); line-height:1.4;">
        ${title ? `<strong style="display:block; color:var(--color-butter);">${escapeHtml(title)}</strong>` : ''}
        ${message ? `<span>${escapeHtml(message)}</span>` : ''}
      </div>
    `;
    this._host.appendChild(toast);
    if (sfx) audioManager.playSfx(sfx);

    window.setTimeout(() => {
      toast.style.transition = 'opacity 280ms ease, transform 280ms ease';
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(-6px)';
      window.setTimeout(() => toast.remove(), 300);
    }, durationMs);
  }
}

export const notificationManager = new NotificationManager();
