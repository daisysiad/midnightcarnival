/**
 * MIDNIGHT CARNIVAL - Quiet Storybook Header Bar
 * Unobtrusive brass-and-midnight navigation; zero generic SaaS pills or emojis.
 */

import { APP_CONFIG } from '../config.js';
import { audioManager } from '../core/audio-manager.js';
import { eventBus } from '../core/event-bus.js';
import { modalManager } from '../core/modal-manager.js';
import { notificationManager } from '../core/notification-manager.js';
import { router } from '../core/router.js';
import { visitorState } from '../core/state.js';
import { escapeHtml } from '../core/utils.js';

export function mountHeader(headerEl) {
  function render() {
    const state = visitorState.getState();
    const hasName = visitorState.hasVisitorName();
    const name = visitorState.getVisitorName();
    const stampsCount = state.progress.stamps.length;
    const totalStamps = APP_CONFIG.stamps.length;
    const prefs = state.preferences;
    const path = router.getCurrentPath();

    const soundOn = prefs.soundEnabled;
    const volPercent = Math.round(prefs.volume * 100);

    headerEl.innerHTML = `
      <div class="mc-header__inner">
        <div class="mc-header-top">
          <a href="#${hasName ? '/map' : '/entrance'}" class="mc-header-brand" data-nav-link>
            <span>MIDNIGHT CARNIVAL</span>
          </a>

          <div class="mc-audio-control mc-audio-control--mobile">
            <button type="button" class="mc-nav-link" data-sound-toggle aria-label="${soundOn ? 'Matikan suara' : 'Nyalakan suara'}">
              ${soundOn ? '♪ Suara' : '✕ Hening'}
            </button>
          </div>
        </div>

        <nav class="mc-header-tools" aria-label="Navigasi utama">
          ${
            hasName && path !== '/map'
              ? `<a href="#/map" class="mc-nav-link" data-nav-link>Peta</a>`
              : ''
          }
          ${
            hasName
              ? `<a href="#/passport" class="mc-nav-link ${path === '/passport' ? 'is-active' : ''}" data-nav-link>
                   Paspor <span class="font-mono" style="opacity:0.78;">${stampsCount}/${totalStamps}</span>
                 </a>
                 <a href="#/keepsakes" class="mc-nav-link ${path === '/keepsakes' ? 'is-active' : ''}" data-nav-link>
                   Kenangan
                 </a>
                 <button type="button" class="mc-nav-link mc-nav-link--visitor" id="hdrProfileBtn" title="Ubah nama atau reset progres">
                   ${escapeHtml(name)}
                 </button>`
              : ''
          }
          <div class="mc-audio-control mc-audio-control--desktop">
            <button type="button" id="hdrSoundToggle" class="mc-nav-link" data-sound-toggle aria-label="${soundOn ? 'Matikan suara' : 'Nyalakan suara'}">
              ${soundOn ? '♪ Suara' : '✕ Hening'}
            </button>
            <input
              type="range"
              id="hdrVolumeSlider"
              class="mc-volume-slider"
              min="0"
              max="100"
              value="${soundOn ? volPercent : 0}"
              aria-label="Volume suara"
            >
          </div>
        </nav>
      </div>
    `;

    headerEl.querySelectorAll('[data-nav-link]').forEach((a) => {
      a.addEventListener('click', () => audioManager.playSfx('ui-click'));
    });

    headerEl.querySelectorAll('[data-sound-toggle]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        await audioManager.toggleSound();
        render();
      });
    });

    headerEl.querySelector('#hdrVolumeSlider')?.addEventListener('input', async (e) => {
      const val = Number(e.target.value) / 100;
      if (!audioManager.isUnlocked() && val > 0) {
        visitorState.setSoundPreference({ soundChoiceMade: true, soundEnabled: true, volume: val });
        await audioManager.unlockAndStart({ startBgmKey: 'carnival-ambience' });
      } else {
        audioManager.setVolume(val);
      }
    });

    headerEl.querySelector('#hdrProfileBtn')?.addEventListener('click', () => {
      audioManager.playSfx('ui-click');
      openVisitorProfileModal();
    });
  }

  render();
  eventBus.on('state:changed', render);
  eventBus.on('router:navigated', render);
  eventBus.on('audio:unlocked', render);
}

export function openVisitorProfileModal() {
  const state = visitorState.getState();
  const currentName = state.profile.name || '';
  const ticketId = state.profile.ticketId || '-';

  modalManager.open({
    eyebrow: `TIKET ${escapeHtml(ticketId)}`,
    title: 'Identitas Pengunjung',
    bodyHtml: `
      <form id="editNameForm" class="mc-stack" novalidate>
        <label class="mc-stack" style="gap:0.35rem;">
          <span style="font-size:var(--text-sm); color:var(--color-butter);">Nama pada tiket dan paspor</span>
          <input class="mc-input" type="text" id="editNameInput" maxlength="${APP_CONFIG.nameMaxLength + 4}" value="${escapeHtml(currentName)}" required>
        </label>
        <div id="editNameError" class="admission-error" hidden></div>
        <div class="mc-cluster">
          <button type="submit" class="mc-btn mc-btn--gold">Simpan</button>
          <a href="#/ticket" class="mc-btn mc-btn--ghost" id="modalViewTicketBtn">Lihat Tiket</a>
        </div>
      </form>

      <div class="mc-divider" aria-hidden="true">✦</div>

      <div id="resetConfirmWrap" class="mc-stack" style="gap:0.55rem;">
        <p style="font-size:var(--text-xs); color:var(--color-ink-light-muted);">
          Seluruh catatan hanya disimpan di peramban ini.
        </p>
        <div>
          <button type="button" class="mc-btn mc-btn--ghost" id="btnAskReset" style="border-color:rgba(231,124,131,0.55); color:#FFD2D6;">
            Mulai Ulang Kunjungan
          </button>
        </div>
      </div>
    `,
    onMount(backdrop, closeFn) {
      const form = backdrop.querySelector('#editNameForm');
      const input = backdrop.querySelector('#editNameInput');
      const errEl = backdrop.querySelector('#editNameError');
      input?.focus();

      form?.addEventListener('submit', (e) => {
        e.preventDefault();
        const result = visitorState.setVisitorName(input.value);
        if (!result.ok) {
          errEl.textContent = result.error;
          errEl.hidden = false;
          audioManager.playSfx('ui-error');
          return;
        }
        audioManager.playSfx('ui-success');
        notificationManager.show({
          icon: '✦',
          title: 'Nama diperbarui',
          message: `Tiket dan paspor kini tercatat atas nama ${result.name}.`,
          sfx: null,
        });
        closeFn({ silent: true });
      });

      backdrop.querySelector('#modalViewTicketBtn')?.addEventListener('click', () => {
        audioManager.playSfx('ui-click');
        closeFn({ silent: true });
      });

      const resetWrap = backdrop.querySelector('#resetConfirmWrap');
      backdrop.querySelector('#btnAskReset')?.addEventListener('click', () => {
        audioManager.playSfx('ui-click');
        resetWrap.innerHTML = `
          <div class="mc-stack" style="gap:0.65rem; padding:0.85rem; border:1px solid var(--color-coral); background:rgba(231,124,131,0.1);">
            <strong style="font-size:var(--text-sm); color:#FFD6D9;">Hapus tiket, stempel, dan progres lokal di perangkat ini?</strong>
            <div class="mc-cluster">
              <button type="button" class="mc-btn mc-btn--velvet" id="btnConfirmReset" style="border-color:var(--color-coral);">Ya, Hapus</button>
              <button type="button" class="mc-btn mc-btn--ghost" id="btnCancelReset">Batal</button>
            </div>
          </div>
        `;
        resetWrap.querySelector('#btnCancelReset')?.addEventListener('click', () => closeFn());
        resetWrap.querySelector('#btnConfirmReset')?.addEventListener('click', () => {
          visitorState.resetAllProgress({ keepSoundPreference: true });
          audioManager.playSfx('ui-notify');
          closeFn({ silent: true });
          router.navigate('/entrance', { replace: true });
        });
      });
    },
  });
}
