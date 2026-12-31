/**
 * MIDNIGHT CARNIVAL - Distinct Art-Directed District & Passport Views
 * Every destination uses a composition matched to its architectural & storybook character.
 */

import { DISTRICTS } from '../../data/districts.js';
import { APP_CONFIG } from '../config.js';
import { parseTicketSerial } from '../components/ticket.js';
import { assetLoader } from '../core/asset-loader.js';
import { audioManager } from '../core/audio-manager.js';
import { eventBus } from '../core/event-bus.js';
import { router } from '../core/router.js';
import { visitorState } from '../core/state.js';
import { escapeHtml, getCountdownRemaining, pad2 } from '../core/utils.js';
import { downloadPassportPng } from '../keepsakes/passport-export.js';

function sceneTag(assetId, alt, loading = 'eager') {
  const entry = assetLoader.getEntry(assetId);
  const url = assetLoader.getUrl(assetId);
  if (!url) return '';
  const cls = entry?.has_baked_storybook_border ? 'mc-scene-frame--baked' : 'mc-scene-frame--fullbleed';
  return `
    <div class="mc-scene-frame ${cls}">
      <img src="${url}" alt="${escapeHtml(alt)}" loading="${loading}">
    </div>
  `;
}

export function renderDistrictPage(rootEl, districtId) {
  if (!visitorState.hasVisitorName()) {
    router.navigate('/admission', { replace: true });
    return;
  }

  const district = DISTRICTS[districtId];
  if (!district) {
    renderNotFoundPage(rootEl, districtId);
    return;
  }

  visitorState.markDistrictVisited(district.id);

  const visitorName = visitorState.getVisitorName();
  const voice = escapeHtml(district.voiceNote).replace(/\{name\}/g, `<strong class="text-butter">${escapeHtml(visitorName)}</strong>`);

  let bodyHtml = '';

  if (district.layout === 'playbill') {
    bodyHtml = `
      <div class="mc-stack mc-stack--lg">
        ${sceneTag(district.exteriorSceneId, `Fasad ${district.title}`)}
        <div class="mc-stack" style="gap:0.45rem;">
          <h1 class="district-lead-title">${escapeHtml(district.title)}</h1>
          <p class="district-lead-sub">${escapeHtml(district.subtitle)}</p>
          <p class="district-voice-quote">${voice}</p>
        </div>
        <div class="midway-playbill">
          ${district.program
            .map(
              (col) => `
                <div class="midway-playbill__col">
                  <div class="midway-playbill__head">
                    <span>${escapeHtml(col.section)}</span>
                    <span class="font-mono" style="font-size:var(--text-xs); color:var(--color-coral);">${escapeHtml(col.count)}</span>
                  </div>
                  <p class="midway-playbill__items">${escapeHtml(col.items)}</p>
                </div>
              `
            )
            .join('')}
        </div>
        ${sceneTag(district.interiorSceneId, 'Lorong Game Alley di dalam Main Midway', 'lazy')}
      </div>
    `;
  } else if (district.layout === 'parlour') {
    bodyHtml = `
      <div class="mc-stack mc-stack--lg">
        <div class="parlour-spread">
          ${sceneTag(district.interiorSceneId, 'Reeveina Yemimavé duduk di meja Tarot Parlour')}
          <div class="mc-stack" style="gap:0.55rem;">
            <h1 class="district-lead-title">${escapeHtml(district.title)}</h1>
            <p class="district-lead-sub">${escapeHtml(district.subtitle)}</p>
            <p class="district-voice-quote" style="font-style:italic;">${voice}</p>
            <div class="parlour-ledger">
              ${district.booths
                .map(
                  (b) => `
                    <div class="parlour-ledger__row">
                      <div class="parlour-ledger__name">${escapeHtml(b.name)}</div>
                      <p style="font-size:var(--text-sm); color:var(--color-ink-light-muted); margin-top:0.2rem;">${escapeHtml(b.detail)}</p>
                    </div>
                  `
                )
                .join('')}
            </div>
          </div>
        </div>
        ${sceneTag(district.exteriorSceneId, 'Eksterior Fortune Square', 'lazy')}
      </div>
    `;
  } else if (district.layout === 'cabinet') {
    bodyHtml = `
      <div class="mc-stack mc-stack--lg">
        ${sceneTag(district.exteriorSceneId, 'Paviliun Wonder Arcade dan Prize Corner')}
        <div class="cabinet-shelves">
          <div class="mc-stack" style="gap:0.5rem;">
            <h1 class="district-lead-title">${escapeHtml(district.title)}</h1>
            <p class="district-lead-sub">${escapeHtml(district.subtitle)}</p>
            <p class="district-voice-quote">${voice}</p>
            <div style="margin-top:0.5rem;">
              ${district.shelves
                .map(
                  (s) => `
                    <div class="cabinet-shelf-row">
                      <strong class="font-serif text-butter">${escapeHtml(s.label)}</strong>
                      <p style="font-size:var(--text-sm); color:var(--color-ink-light-muted); margin-top:0.25rem;">${escapeHtml(s.items)}</p>
                    </div>
                  `
                )
                .join('')}
            </div>
          </div>
          ${sceneTag(district.interiorSceneId, 'Interior etalase hadiah Prize Corner', 'lazy')}
        </div>
      </div>
    `;
  } else if (district.layout === 'observatory') {
    const starUrl = assetLoader.getUrl(district.emblemAssetId);
    bodyHtml = `
      <div class="mc-stack mc-stack--lg">
        ${sceneTag(district.exteriorSceneId, 'Bukit observatorium Celestial Hill')}
        <div class="observatory-header">
          ${starUrl ? `<img class="observatory-emblem" src="${starUrl}" alt="Ilustrasi The 365th Star">` : ''}
          <div class="mc-stack" style="gap:0.4rem;">
            <h1 class="district-lead-title">${escapeHtml(district.title)}</h1>
            <p class="district-lead-sub">${escapeHtml(district.subtitle)}</p>
            <p class="district-voice-quote">${voice}</p>
          </div>
        </div>
        <div class="parlour-ledger">
          ${district.wings
            .map(
              (w) => `
                <div class="parlour-ledger__row">
                  <div class="parlour-ledger__name">${escapeHtml(w.label)}</div>
                  <p style="font-size:var(--text-sm); color:var(--color-ink-light-muted); margin-top:0.2rem;">${escapeHtml(w.detail)}</p>
                </div>
              `
            )
            .join('')}
        </div>
        ${sceneTag(district.interiorSceneId, 'Ruang dalam Observatorium Celestial Hill', 'lazy')}
      </div>
    `;
  } else if (district.layout === 'fountain') {
    bodyHtml = `
      <div class="mc-stack mc-stack--lg" style="max-width:960px; margin-inline:auto; text-align:center; align-items:center;">
        ${sceneTag(district.exteriorSceneId, 'Air Mancur Harapan Wishing Fountain')}
        <div class="mc-stack" style="align-items:center; gap:0.5rem;">
          <h1 class="district-lead-title">${escapeHtml(district.title)}</h1>
          <p class="district-lead-sub">${escapeHtml(district.subtitle)}</p>
          <p class="district-voice-quote">${voice}</p>
        </div>
      </div>
    `;
  } else if (district.layout === 'plaza') {
    bodyHtml = `
      <div class="mc-stack mc-stack--lg" style="text-align:center;">
        ${sceneTag(district.exteriorSceneId, 'Grand Countdown Plaza dengan menara jam')}
        <div class="mc-stack" style="align-items:center; gap:0.4rem;">
          <h1 class="district-lead-title">${escapeHtml(district.title)}</h1>
          <p class="district-lead-sub">${escapeHtml(district.subtitle)}</p>
          <p class="district-voice-quote">${voice}</p>
        </div>
        <div class="countdown-clock-bar" id="plazaLiveCountdown" aria-label="Hitung mundur Tahun Baru 2027 WIB">
          <div class="countdown-cell"><span class="countdown-cell__num" data-cd="days">--</span><span class="countdown-cell__lbl">Hari</span></div>
          <div class="countdown-cell"><span class="countdown-cell__num" data-cd="hours">--</span><span class="countdown-cell__lbl">Jam</span></div>
          <div class="countdown-cell"><span class="countdown-cell__num" data-cd="minutes">--</span><span class="countdown-cell__lbl">Menit</span></div>
          <div class="countdown-cell"><span class="countdown-cell__num" data-cd="seconds">--</span><span class="countdown-cell__lbl">Detik</span></div>
        </div>
        <p id="plazaCountdownNote" class="district-stage-note"></p>
        ${sceneTag(district.interiorSceneId, 'Ilustrasi perayaan kembang api tengah malam', 'lazy')}
      </div>
    `;
  }

  rootEl.innerHTML = `
    <section class="district-page" style="--district-accent:${district.accent};">
      <div class="mc-container mc-stack mc-stack--lg anim-fade-up">
        <div class="district-back-rail">
          <a href="#/map" class="mc-nav-link" data-sfx-back>&larr; Kembali ke Peta Karnaval</a>
          <span class="district-stage-note">${escapeHtml(district.stageNote)}</span>
        </div>

        ${bodyHtml}
      </div>
    </section>
  `;

  rootEl.querySelectorAll('[data-sfx-back]').forEach((a) => {
    a.addEventListener('click', () => audioManager.playSfx('ui-transition'));
  });

  let countdownTimerId = null;
  if (district.showLiveCountdownPreview) {
    const updateClock = () => {
      const rem = getCountdownRemaining();
      const dEl = rootEl.querySelector('[data-cd="days"]');
      const hEl = rootEl.querySelector('[data-cd="hours"]');
      const mEl = rootEl.querySelector('[data-cd="minutes"]');
      const sEl = rootEl.querySelector('[data-cd="seconds"]');
      const noteEl = rootEl.querySelector('#plazaCountdownNote');
      if (!dEl) return;
      dEl.textContent = pad2(rem.days);
      hEl.textContent = pad2(rem.hours);
      mEl.textContent = pad2(rem.minutes);
      sEl.textContent = pad2(rem.seconds);
      if (noteEl) {
        noteEl.textContent = rem.isMidnightPassed
          ? 'Selamat Tahun Baru 2027 (WIB). Perayaan kembang api penuh hadir pada Stage 07.'
          : 'Menggunakan waktu resmi Asia/Jakarta (WIB).';
      }
    };
    updateClock();
    countdownTimerId = window.setInterval(updateClock, 1000);
  }

  return () => {
    if (countdownTimerId !== null) window.clearInterval(countdownTimerId);
  };
}

export function renderPassportPage(rootEl) {
  if (!visitorState.hasVisitorName()) {
    router.navigate('/admission', { replace: true });
    return;
  }

  function render() {
    const state = visitorState.getState();
    const name = visitorState.getVisitorName();
    const ticketId = parseTicketSerial(visitorState.getTicketId()).full;
    const earnedStamps = state.progress.stamps;
    const coverUrl = assetLoader.getUrl('carnival_passport_cover');

    rootEl.innerHTML = `
      <section class="district-page">
        <div class="mc-container mc-stack anim-fade-up">
          <div class="district-back-rail">
            <a href="#/map" class="mc-nav-link" data-sfx-back>&larr; Kembali ke Peta Karnaval</a>
            <span class="district-stage-note">${earnedStamps.length} dari ${APP_CONFIG.stamps.length} stempel terkumpul</span>
          </div>

          <div class="passport-book">
            <aside class="passport-book__cover">
              <div class="passport-cover-frame">
                <img class="passport-cover-frame__art" src="${coverUrl}" alt="Sampul Carnival Passport">
                <div class="passport-cover-frame__plaque" aria-hidden="true">
                  <span class="passport-cover-frame__name ${name.length > 22 ? 'is-very-long' : name.length > 13 ? 'is-long' : ''}">${escapeHtml(name)}</span>
                  <span class="passport-cover-frame__id">${escapeHtml(ticketId)}</span>
                </div>
              </div>
              <div>
                <h1 class="mc-title-card text-butter">Carnival Passport</h1>
                <p style="margin-top:0.25rem; font-size:var(--text-xs); color:var(--color-ink-light-muted);">
                  Lokasi dikunjungi: ${state.progress.visitedDistricts.length} · Tiket Kejutan: ${(state.progress.mysteryTicketsOpened || []).length}/5 · Rahasia: ${(state.progress.hiddenSecrets || []).length}/6
                </p>
                <div class="mc-cluster" style="justify-content:center; margin-top:0.85rem;">
                  <button type="button" class="mc-btn mc-btn--gold" id="btnPassportDlPng" style="min-height:38px; padding:0.4rem 1rem; font-size:var(--text-xs);">
                    Unduh Paspor (PNG)
                  </button>
                  <a href="#/keepsakes" class="mc-btn mc-btn--ghost" data-sfx-back style="min-height:38px; padding:0.4rem 1rem; font-size:var(--text-xs);">
                    Arsip &amp; Kenangan
                  </a>
                </div>
                <div style="display:flex; flex-wrap:wrap; justify-content:center; gap:0.5rem 0.9rem; margin-top:0.75rem; font-size:var(--text-xs);">
                  <a href="#/attraction/mystery-ticket" class="mc-nav-link" data-sfx-back>Mystery Ticket</a>
                  <a href="#/attraction/hidden-secrets" class="mc-nav-link" data-sfx-back>Sudut Rahasia</a>
                  <a href="#/attraction/wishing-fountain" class="mc-nav-link" data-sfx-back>Wishing Fountain</a>
                  <a href="#/attraction/grand-countdown" class="mc-nav-link" data-sfx-back>Countdown 2027</a>
                </div>
              </div>
            </aside>

            <div class="passport-book__pages">
              <div style="display:flex; justify-content:space-between; align-items:baseline; gap:0.5rem; border-bottom:1px solid rgba(100,31,56,0.25); padding-bottom:0.65rem;">
                <h2 class="font-serif text-burgundy" style="font-size:var(--text-lg);">Lembar Stempel</h2>
                <span style="font-size:var(--text-xs); color:var(--color-ink-muted);">Diperoleh dari eksplorasi</span>
              </div>

              <div class="passport-stamp-grid">
                ${APP_CONFIG.stamps
                  .map((stamp) => {
                    const earned = earnedStamps.includes(stamp.id);
                    const imgUrl = assetLoader.getUrl(stamp.assetId);
                    return `
                      <div class="passport-stamp-cell ${earned ? 'is-earned' : ''}">
                        <img
                          class="mc-sprite ${earned ? 'anim-stamp' : ''}"
                          src="${imgUrl}"
                          alt="Stempel ${escapeHtml(stamp.title)}"
                          style="height:98px; ${earned ? '' : 'opacity:0.2; filter:grayscale(1);'}"
                        >
                        <strong style="font-size:0.84rem; color:var(--color-burgundy);">${escapeHtml(stamp.title)}</strong>
                        <span style="font-size:0.72rem; color:var(--color-ink-muted); line-height:1.35;">
                          ${earned ? 'Tercap' : escapeHtml(stamp.description)}
                        </span>
                      </div>
                    `;
                  })
                  .join('')}
              </div>
            </div>
          </div>
        </div>
      </section>
    `;

    rootEl.querySelectorAll('[data-sfx-back]').forEach((a) => {
      a.addEventListener('click', () => audioManager.playSfx('ui-click'));
    });

    rootEl.querySelector('#btnPassportDlPng')?.addEventListener('click', async (e) => {
      const btn = e.currentTarget;
      btn.disabled = true;
      const prev = btn.textContent;
      btn.textContent = 'Mencetak…';
      try {
        await downloadPassportPng(visitorState.getState());
        audioManager.playSfx('ui-success');
      } finally {
        btn.disabled = false;
        btn.textContent = prev;
      }
    });
  }

  render();
  const offName = eventBus.on('visitor:name-updated', render);
  return () => {
    if (typeof offName === 'function') offName();
  };
}

export function renderNotFoundPage(rootEl, badPath = '') {
  rootEl.innerHTML = `
    <section class="district-page">
      <div class="mc-container--narrow" style="text-align:center; padding-block:var(--space-7);">
        <h1 class="district-lead-title">Halaman Tidak Ditemukan</h1>
        <p class="district-voice-quote" style="margin:0.75rem auto 1.5rem;">
          Alamat <code class="text-gold">${escapeHtml(badPath || 'ini')}</code> tidak tercatat pada peta karnaval.
        </p>
        <a href="#/${visitorState.hasVisitorName() ? 'map' : 'entrance'}" class="mc-btn mc-btn--gold">
          Ke ${visitorState.hasVisitorName() ? 'Peta Karnaval' : 'Gerbang Utama'}
        </a>
      </div>
    </section>
  `;
}
