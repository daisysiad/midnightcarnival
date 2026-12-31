/**
 * MIDNIGHT CARNIVAL - Mystery Ticket Booth (#/attraction/mystery-ticket)
 * Five distinct Mystery Ticket types (Golden, Silver, Star, Midnight, Unmarked)
 * using the supplied Sheet 34 ticket illustrations, tactile open animation,
 * configured rewards, Mystery Hunter stamp, and Prize Corner integration.
 */

import { getMysteryTicketById, MYSTERY_TICKETS } from '../../data/special/special-attractions.js';
import { getStarById } from '../../data/stars/stars-365.js';
import { openStarDiscoveryModal } from '../celestial/star-card-modal.js';
import { pickRandomStar } from '../celestial/star-engine.js';
import { assetLoader } from '../core/asset-loader.js';
import { audioManager } from '../core/audio-manager.js';
import { notificationManager } from '../core/notification-manager.js';
import { router } from '../core/router.js';
import { visitorState } from '../core/state.js';
import { storage } from '../core/storage.js';
import { escapeHtml } from '../core/utils.js';

export function renderMysteryTicketPage(rootEl) {
  if (!visitorState.hasVisitorName()) {
    router.navigate('/admission', { replace: true });
    return;
  }

  visitorState.markDistrictVisited('mystery-ticket');

  let activeId = MYSTERY_TICKETS[0].id;
  let tearing = false;
  let tearTimer = null;

  function getGrantedStarForSession() {
    const sess = storage.loadSession();
    if (sess.mysteryStarId) {
      return getStarById(sess.mysteryStarId);
    }
    const discovered = visitorState.getState().celestial.discoveredStars || [];
    if (discovered.length > 0) {
      return getStarById(discovered[discovered.length - 1]);
    }
    return null;
  }

  function render() {
    const state = visitorState.getState();
    const visitorName = visitorState.getVisitorName();
    const openedList = state.progress.mysteryTicketsOpened || [];
    const active = getMysteryTicketById(activeId) || MYSTERY_TICKETS[0];
    const isOpened = openedList.includes(active.id);
    const activeUrl = assetLoader.getUrl(active.assetId);
    const grantedStar = active.id === 'star' && isOpened ? getGrantedStarForSession() : null;

    rootEl.innerHTML = `
      <section class="special-page">
        <div class="mc-container mc-stack mc-stack--lg anim-fade-up">
          <div class="district-back-rail">
            <a href="#/map" class="mc-nav-link" data-sfx-nav>&larr; Kembali ke Peta Karnaval</a>
            <span class="font-mono text-gold" style="font-size:var(--text-xs);">
              ${openedList.length} / ${MYSTERY_TICKETS.length} TIKET DIBUKA
            </span>
          </div>

          <header class="mt-header">
            <h1 class="district-lead-title">Mystery Ticket</h1>
            <p class="mt-lead">
              Ada lima tiket kejutan di sini buat kamu buka, <strong class="text-butter">${escapeHtml(visitorName)}</strong>.
              Tiap jenis tiket isinya beda.
            </p>
          </header>

          <div class="mt-fan-rail" role="tablist" aria-label="Pilih jenis Mystery Ticket">
            ${MYSTERY_TICKETS.map((t) => {
              const url = assetLoader.getUrl(t.assetId);
              const opened = openedList.includes(t.id);
              const selected = t.id === active.id;
              return `
                <button
                  type="button"
                  role="tab"
                  aria-selected="${selected ? 'true' : 'false'}"
                  class="mt-ticket-pick ${selected ? 'is-selected' : ''}"
                  style="--ticket-accent:${t.accent};"
                  data-mt-pick="${t.id}"
                >
                  ${url ? `<img class="mt-ticket-pick__art" src="${url}" alt="${escapeHtml(t.title)}">` : ''}
                  <span class="mt-ticket-pick__name">${escapeHtml(t.shortLabel)}</span>
                  <span class="mt-ticket-pick__state">${opened ? 'Terbuka' : 'Tersegel'}</span>
                </button>
              `;
            }).join('')}
          </div>

          <article class="mt-stage" style="--ticket-accent:${active.accent};">
            <div class="mt-stage__visual">
              ${activeUrl ? `<img class="mt-stage__img ${tearing ? 'is-tearing' : ''}" src="${activeUrl}" alt="${escapeHtml(active.title)}">` : ''}
              <span class="font-mono text-gold" style="font-size:var(--text-xs);">
                ${isOpened ? 'SEGEL TERBUKA' : 'MASIH TERSEGEL'}
              </span>
            </div>

            <div class="mt-stage__body">
              <h2 class="mt-stage__title">${escapeHtml(isOpened ? active.revealTitle : active.title)}</h2>

              ${
                !isOpened
                  ? `
                    <p class="mt-stage__prose">${escapeHtml(active.sealedLine)}</p>
                    <div>
                      <button type="button" class="mc-btn mc-btn--gold" id="btnOpenMysteryTicket" ${tearing ? 'disabled' : ''}>
                        ${tearing ? 'Membuka Segel…' : escapeHtml(active.actionLabel)}
                      </button>
                    </div>
                  `
                  : `
                    <p class="mt-stage__prose">
                      ${
                        active.id === 'unmarked'
                          ? `<strong class="text-butter">${escapeHtml(visitorName)}</strong>, ${escapeHtml(active.revealMessage.charAt(0).toLowerCase() + active.revealMessage.slice(1))}`
                          : escapeHtml(active.revealMessage)
                      }
                    </p>

                    ${
                      grantedStar
                        ? `
                          <div class="mt-star-grant-box">
                            <div>
                              <div class="font-mono text-turquoise" style="font-size:0.72rem;">BINTANG #${escapeHtml(grantedStar.id)}</div>
                              <strong class="font-serif text-butter">${escapeHtml(grantedStar.name)}</strong>
                            </div>
                            <button type="button" class="mc-btn mc-btn--turquoise" id="btnInspectGrantedStar" style="min-height:38px; font-size:var(--text-xs);">
                              Lihat Bintang
                            </button>
                          </div>
                        `
                        : ''
                    }

                    <p class="mt-stage__footnote">${escapeHtml(active.revealFootnote)}</p>

                    <div class="mc-cluster" style="margin-top:0.25rem;">
                      ${
                        active.linkTo
                          ? `<a href="#${active.linkTo}" class="mc-btn mc-btn--turquoise" data-sfx-nav>${escapeHtml(active.linkLabel)} &rarr;</a>`
                          : ''
                      }
                      <a href="#/district/wonder-arcade" class="mc-btn mc-btn--ghost" data-sfx-nav>Buka Prize Corner</a>
                    </div>
                  `
              }
            </div>
          </article>
        </div>
      </section>
    `;

    rootEl.querySelectorAll('[data-sfx-nav]').forEach((a) => {
      a.addEventListener('click', () => audioManager.playSfx('ui-transition'));
    });

    rootEl.querySelectorAll('[data-mt-pick]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (tearing) return;
        activeId = btn.dataset.mtPick;
        audioManager.playSfx('ui-click');
        render();
      });
    });

    rootEl.querySelector('#btnOpenMysteryTicket')?.addEventListener('click', () => {
      if (tearing) return;
      tearing = true;
      audioManager.playSfx('ticket-tear');
      render();

      tearTimer = window.setTimeout(() => {
        tearing = false;
        const result = visitorState.openMysteryTicket(active.id, { tokenBonus: active.tokenBonus });

        if (active.id === 'star') {
          const discovered = visitorState.getState().celestial.discoveredStars || [];
          const picked = pickRandomStar(discovered);
          visitorState.discoverStar(picked.id);
          const sess = storage.loadSession();
          sess.mysteryStarId = picked.id;
          storage.saveSession(sess);
        }

        audioManager.playSfx('mystery-ticket', { duck: true });

        if (result.isNew) {
          notificationManager.show({
            icon: '✦',
            title: `${active.title} Terbuka`,
            message: `+${active.tokenBonus} Koin Karnaval ditambahkan ke koleksimu.`,
            sfx: 'collect-prize',
          });
        }
        render();
      }, 420);
    });

    rootEl.querySelector('#btnInspectGrantedStar')?.addEventListener('click', () => {
      if (grantedStar) openStarDiscoveryModal(grantedStar);
    });
  }

  render();

  return () => {
    if (tearTimer !== null) window.clearTimeout(tearTimer);
  };
}
