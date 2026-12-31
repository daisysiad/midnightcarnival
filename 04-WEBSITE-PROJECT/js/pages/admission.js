/**
 * MIDNIGHT CARNIVAL - Admission Office (#/admission) & Personalized Ticket (#/ticket)
 */

import { APP_CONFIG } from '../config.js';
import {
  downloadAdmissionTicketPng,
  renderIllustratedTicketMarkup,
  updateTicketPreviewName,
} from '../components/ticket.js';
import { assetLoader } from '../core/asset-loader.js';
import { audioManager } from '../core/audio-manager.js';
import { notificationManager } from '../core/notification-manager.js';
import { router } from '../core/router.js';
import { visitorState } from '../core/state.js';
import { escapeHtml } from '../core/utils.js';

export function renderAdmissionPage(rootEl) {
  const existingName = visitorState.getState().profile.name || '';
  const previewTicketId = visitorState.getTicketId() || 'MC-270001';

  assetLoader.preload(['scene_05_illustrated_carnival_map']);

  rootEl.innerHTML = `
    <section class="admission-page">
      <div class="mc-container mc-stack mc-stack--lg">
        <div>
          <a href="#/entrance" class="mc-nav-link" data-back-link>&larr; Kembali ke Gerbang</a>
        </div>

        <div class="admission-layout anim-fade-up">
          <div class="admission-window mc-stack">
            <div>
              <h1 class="mc-title-section">Loket Tiket Masuk</h1>
            </div>

            <form id="admissionForm" class="mc-stack" novalidate>
              <label class="mc-stack" style="gap:0.45rem;">
                <span style="font-family:var(--font-serif); font-size:var(--text-base); color:var(--color-ivory);">
                  Atas nama siapa tiket malam ini dicetak?
                </span>
                <input
                  class="mc-input"
                  type="text"
                  id="visitorNameInput"
                  name="visitorName"
                  autocomplete="nickname"
                  placeholder="Tulis nama panggilanmu…"
                  value="${escapeHtml(existingName)}"
                  maxlength="${APP_CONFIG.nameMaxLength + 8}"
                  required
                >
              </label>

              <div style="display:flex; justify-content:flex-end; font-size:var(--text-xs); color:var(--color-ink-light-muted);">
                <span class="font-mono" id="nameCharCount">${existingName.length}/${APP_CONFIG.nameMaxLength}</span>
              </div>

              <div id="admissionError" class="admission-error" role="alert" hidden></div>

              <div style="margin-top:0.25rem;">
                <button type="submit" class="mc-btn mc-btn--gold">
                  Cetak Tiket Masuk
                </button>
              </div>
            </form>
          </div>

          <div>
            ${renderIllustratedTicketMarkup({
              visitorName: existingName || 'Namamu di Sini',
              ticketId: previewTicketId,
            })}
          </div>
        </div>
      </div>
    </section>
  `;

  const input = rootEl.querySelector('#visitorNameInput');
  const countEl = rootEl.querySelector('#nameCharCount');
  const errEl = rootEl.querySelector('#admissionError');

  input?.focus();

  input?.addEventListener('input', () => {
    const trimmed = input.value.replace(/\s+/g, ' ').trim();
    countEl.textContent = `${trimmed.length}/${APP_CONFIG.nameMaxLength}`;
    countEl.style.color = trimmed.length > APP_CONFIG.nameMaxLength ? 'var(--color-coral)' : '';
    updateTicketPreviewName(rootEl, trimmed);
    if (!errEl.hidden) errEl.hidden = true;
  });

  rootEl.querySelector('[data-back-link]')?.addEventListener('click', () => {
    audioManager.playSfx('ui-click');
  });

  rootEl.querySelector('#admissionForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const res = visitorState.setVisitorName(input.value);
    if (!res.ok) {
      errEl.textContent = res.error;
      errEl.hidden = false;
      audioManager.playSfx('ui-error');
      input.focus();
      return;
    }

    audioManager.playSfx('ticket-print');
    router.navigate('/ticket');
  });
}

export function renderTicketPage(rootEl) {
  if (!visitorState.hasVisitorName()) {
    router.navigate('/admission', { replace: true });
    return;
  }

  const name = visitorState.getVisitorName();
  const ticketId = visitorState.getTicketId();

  assetLoader.preload(['scene_05_illustrated_carnival_map']);

  rootEl.innerHTML = `
    <section class="mc-container">
      <div class="ticket-issued-stage mc-stack mc-stack--lg anim-fade-up">
        <div>
          <h1 class="mc-title-section">
            Tiketmu siap, ${escapeHtml(name)}.
          </h1>
        </div>

        <div class="anim-stamp">
          ${renderIllustratedTicketMarkup({ visitorName: name, ticketId })}
        </div>

        <div class="mc-cluster" style="justify-content:center;">
          <button type="button" class="mc-btn mc-btn--gold" id="btnContinueToMap">
            Buka Peta Karnaval
          </button>
          <button type="button" class="mc-btn mc-btn--ghost" id="btnDownloadTicket">
            Simpan Tiket (PNG)
          </button>
        </div>

        <div>
          <a href="#/admission" class="mc-nav-link" id="btnEditTicketName" style="font-size:var(--text-xs);">
            Ubah nama pada tiket
          </a>
        </div>
      </div>
    </section>
  `;

  rootEl.querySelector('#btnContinueToMap')?.addEventListener('click', () => {
    audioManager.playSfx('ui-transition');
    router.navigate('/map');
  });

  rootEl.querySelector('#btnEditTicketName')?.addEventListener('click', () => {
    audioManager.playSfx('ui-click');
  });

  rootEl.querySelector('#btnDownloadTicket')?.addEventListener('click', async (e) => {
    const btn = e.currentTarget;
    btn.disabled = true;
    btn.textContent = 'Menyiapkan…';
    try {
      await downloadAdmissionTicketPng({ visitorName: name, ticketId });
      audioManager.playSfx('ui-success');
      notificationManager.show({
        icon: '✦',
        title: 'Tiket tersimpan',
        message: 'Berkas PNG tiket masukmu sudah diunduh.',
        sfx: null,
      });
    } catch (err) {
      console.error('[Ticket] PNG export failed:', err);
      audioManager.playSfx('ui-error');
    } finally {
      btn.disabled = false;
      btn.textContent = 'Simpan Tiket (PNG)';
    }
  });
}
