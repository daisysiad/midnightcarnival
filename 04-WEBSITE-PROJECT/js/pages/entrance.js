/**
 * MIDNIGHT CARNIVAL - Grand Entrance (#/entrance)
 * Lets 04_grand_carnival_entrance.webp (which already carries the hand-painted
 * MIDNIGHT CARNIVAL archway and tagline) stand unobstructed.
 */

import { APP_CONFIG } from '../config.js';
import { parseTicketSerial } from '../components/ticket.js';
import { assetLoader } from '../core/asset-loader.js';
import { audioManager } from '../core/audio-manager.js';
import { router } from '../core/router.js';
import { visitorState } from '../core/state.js';
import { escapeHtml } from '../core/utils.js';

export function renderEntrancePage(rootEl) {
  const entranceImg =
    assetLoader.getUrl('scene_04_grand_carnival_entrance') ||
    './public/assets/scenes/04_grand_carnival_entrance.webp';
  const hasRegistered = visitorState.hasVisitorName();
  const visitorName = visitorState.getVisitorName();

  assetLoader.preload(['admission_ticket_blank', 'scene_05_illustrated_carnival_map']);

  rootEl.innerHTML = `
    <section class="entrance-stage">
      <div class="mc-container">
        <figure class="entrance-gate-wrap anim-fade-up">
          <img
            class="entrance-gate-img"
            src="${entranceImg}"
            alt="Gerbang Utama Midnight Carnival: Where the Night Becomes a Little More Magical"
            loading="eager"
          >
        </figure>

        <div class="entrance-threshold anim-fade-up">
          <h1 class="sr-only">${escapeHtml(APP_CONFIG.name)}: ${escapeHtml(APP_CONFIG.tagline)}</h1>

          <p class="entrance-threshold__note">
            ${
              hasRegistered
                ? `Selamat datang lagi, <strong class="text-butter">${escapeHtml(visitorName)}</strong>.`
                : 'Gerbang udah dibuka. Masuk aja, malam tahun baru baru mulai.'
            }
          </p>

          <div class="mc-cluster" style="justify-content:center; margin-top:0.25rem;">
            <button type="button" class="mc-btn mc-btn--gold" id="btnEnterCarnival">
              ${hasRegistered ? 'Buka Peta Karnaval' : 'Enter Carnival'}
            </button>
          </div>

          ${
            hasRegistered
              ? `
                <p class="entrance-returning">
                  Tiket <span class="font-mono text-gold">${escapeHtml(parseTicketSerial(visitorState.getTicketId()).full)}</span> tersimpan &middot;
                  <a href="#/ticket" id="btnViewMyTicket">Lihat tiket masuk</a>
                </p>
              `
              : ''
          }
        </div>
      </div>
    </section>
  `;

  rootEl.querySelector('#btnEnterCarnival')?.addEventListener('click', async () => {
    const prefs = visitorState.getState().preferences;
    if (prefs.soundEnabled && !audioManager.isUnlocked()) {
      await audioManager.unlockAndStart({ startBgmKey: 'carnival-ambience' });
    }
    audioManager.playSfx('ui-entrance');
    router.navigate(hasRegistered ? '/map' : '/admission');
  });

  rootEl.querySelector('#btnViewMyTicket')?.addEventListener('click', () => {
    audioManager.playSfx('ui-click');
  });
}
