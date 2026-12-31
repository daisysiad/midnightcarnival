/**
 * MIDNIGHT CARNIVAL - First-Visit Sound Permission Overlay
 * Approved English header & buttons + concise Indonesian helper note.
 */

import { assetLoader } from '../core/asset-loader.js';
import { audioManager } from '../core/audio-manager.js';
import { visitorState } from '../core/state.js';

export function mountSoundPermissionOverlay(hostEl) {
  const prefs = visitorState.getState().preferences;

  if (prefs.soundChoiceMade) {
    if (prefs.soundEnabled) {
      const resumeOnce = async () => {
        window.removeEventListener('pointerdown', resumeOnce, true);
        window.removeEventListener('keydown', resumeOnce, true);
        if (!audioManager.isUnlocked() && visitorState.getState().preferences.soundEnabled) {
          await audioManager.unlockAndStart({ startBgmKey: 'carnival-ambience' });
          audioManager.preloadSfx(['ui-click', 'ui-transition', 'ui-modal-open', 'collect-stamp', 'ticket-print']);
        }
      };
      window.addEventListener('pointerdown', resumeOnce, true);
      window.addEventListener('keydown', resumeOnce, true);
    }
    return;
  }

  const starUrl = assetLoader.getUrl('star_365th_master') || './public/assets/extracted/celestial/star_365th_master.png';

  const backdrop = document.createElement('div');
  backdrop.className = 'sound-gate-backdrop';
  backdrop.setAttribute('role', 'dialog');
  backdrop.setAttribute('aria-modal', 'true');
  backdrop.setAttribute('aria-labelledby', 'soundGateTitle');

  backdrop.innerHTML = `
    <div class="sound-gate-card anim-fade-up">
      <img class="sound-gate-crest" src="${starUrl}" alt="" aria-hidden="true">
      <h2 class="mc-title-section" id="soundGateTitle" style="font-size:clamp(1.35rem, 2.4vw, 1.9rem);">
        THE CARNIVAL IS ABOUT TO BEGIN
      </h2>
      <p class="mc-tagline" style="margin-top:0.5rem;">
        Would you like to hear the music and sounds of Midnight Carnival?
      </p>
      <p class="sound-gate-note">
        Pengaturan suara selalu bisa diubah dari bilah atas.
      </p>
      <div class="sound-gate-actions">
        <button type="button" class="mc-btn mc-btn--gold" id="btnEnterWithSound">
          ENTER WITH SOUND
        </button>
        <button type="button" class="mc-btn mc-btn--ghost" id="btnEnterSilently">
          ENTER SILENTLY
        </button>
      </div>
    </div>
  `;

  hostEl.appendChild(backdrop);

  const dismiss = () => {
    backdrop.style.transition = 'opacity 280ms ease';
    backdrop.style.opacity = '0';
    window.setTimeout(() => backdrop.remove(), 290);
  };

  backdrop.querySelector('#btnEnterWithSound')?.addEventListener('click', async () => {
    visitorState.setSoundPreference({
      soundChoiceMade: true,
      soundEnabled: true,
      musicEnabled: true,
      effectsEnabled: true,
    });
    await audioManager.unlockAndStart({ startBgmKey: 'carnival-ambience' });
    audioManager.preloadSfx(['ui-click', 'ui-transition', 'ui-modal-open', 'collect-stamp', 'ticket-print', 'ui-notify']);
    audioManager.playSfx('ui-entrance');
    dismiss();
  });

  backdrop.querySelector('#btnEnterSilently')?.addEventListener('click', () => {
    visitorState.setSoundPreference({
      soundChoiceMade: true,
      soundEnabled: false,
    });
    dismiss();
  });
}
