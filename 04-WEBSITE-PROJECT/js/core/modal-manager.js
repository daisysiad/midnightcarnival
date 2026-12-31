/**
 * MIDNIGHT CARNIVAL - Accessible Modal Manager
 * Manages carnival dialogs without corrupting route hash state.
 */

import { audioManager } from './audio-manager.js';

class ModalManager {
  constructor() {
    this._host = null;
    this._activeClose = null;
    this._onKeyDown = (e) => {
      if (e.key === 'Escape' && this._activeClose) {
        this._activeClose();
      }
    };
  }

  init(hostEl) {
    this._host = hostEl;
  }

  open({ title = '', eyebrow = '', bodyHtml = '', dismissible = true, onMount = null, onClose = null } = {}) {
    if (!this._host) return null;
    this.close({ silent: true });

    const backdrop = document.createElement('div');
    backdrop.className = 'mc-modal-backdrop';
    backdrop.setAttribute('role', 'dialog');
    backdrop.setAttribute('aria-modal', 'true');
    if (title) backdrop.setAttribute('aria-label', title);

    backdrop.innerHTML = `
      <div class="mc-modal mc-stack anim-fade-up">
        <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:1rem;">
          <div>
            ${eyebrow ? `<div class="mc-eyebrow">${eyebrow}</div>` : ''}
            ${title ? `<h2 class="mc-title-card text-butter" style="margin-top:0.25rem;">${title}</h2>` : ''}
          </div>
          ${dismissible ? `<button type="button" class="mc-btn mc-btn--ghost mc-modal__close" data-modal-close aria-label="Tutup dialog">✕</button>` : ''}
        </div>
        <div class="mc-modal__body mc-stack">${bodyHtml}</div>
      </div>
    `;

    const closeFn = ({ silent = false } = {}) => {
      if (!backdrop.isConnected) return;
      backdrop.remove();
      document.removeEventListener('keydown', this._onKeyDown);
      this._activeClose = null;
      if (!silent) audioManager.playSfx('ui-modal-close');
      if (typeof onClose === 'function') onClose();
    };

    if (dismissible) {
      backdrop.addEventListener('click', (e) => {
        if (e.target === backdrop) closeFn();
      });
      backdrop.querySelectorAll('[data-modal-close]').forEach((btn) => {
        btn.addEventListener('click', () => closeFn());
      });
      document.addEventListener('keydown', this._onKeyDown);
    }

    this._activeClose = closeFn;
    this._host.appendChild(backdrop);
    audioManager.playSfx('ui-modal-open');

    if (typeof onMount === 'function') {
      onMount(backdrop, closeFn);
    }

    return closeFn;
  }

  close({ silent = false } = {}) {
    if (this._activeClose) {
      this._activeClose({ silent });
    }
  }
}

export const modalManager = new ModalManager();
