/**
 * MIDNIGHT CARNIVAL - Wonder Arcade: Prize Corner & Collectibles (#/district/wonder-arcade)
 * Complete digital souvenir showcase with three official shelves:
 *   1. Carnival Collectibles (Badges, Medals, Ribbons, Passport Stamps, Mystery Tickets, Visitor Titles)
 *   2. Digital Souvenirs (Personalized Framed Keepsakes, Wallpapers, Transparent Stickers, Keepsake Vault)
 *   3. Mystery Collection (Embossed Brass Tokens & Rare Memorabilia redeemable via earned Carnival Tokens)
 * Zero real-money purchases. Locked items never display fake download buttons.
 */

import {
  getPrizeById,
  MYSTERY_TICKET_SHOWCASE,
  PRIZE_CATALOG,
} from '../../data/collectibles/prize-catalog.js';
import {
  evaluatePrizeStatus,
  getPrizeSummaryCounts,
  getUnlockedTitles,
} from '../collectibles/prize-engine.js';
import { downloadAdmissionTicketPng } from '../components/ticket.js';
import { APP_CONFIG } from '../config.js';
import { assetLoader } from '../core/asset-loader.js';
import { audioManager } from '../core/audio-manager.js';
import { modalManager } from '../core/modal-manager.js';
import { notificationManager } from '../core/notification-manager.js';
import { router } from '../core/router.js';
import { visitorState } from '../core/state.js';
import { escapeHtml } from '../core/utils.js';
import { downloadCarnivalRecordPdf } from '../keepsakes/carnival-record-pdf.js';
import { downloadPassportPng } from '../keepsakes/passport-export.js';

const SHELF_TABS = [
  { id: 'collectibles', label: 'Rak I: Carnival Collectibles' },
  { id: 'souvenirs', label: 'Rak II: Digital Souvenirs' },
  { id: 'mystery', label: 'Rak III: Mystery Collection' },
];

export function renderPrizeCornerPage(rootEl) {
  if (!visitorState.hasVisitorName()) {
    router.navigate('/admission', { replace: true });
    return;
  }

  visitorState.markDistrictVisited('wonder-arcade');

  let activeShelf = 'collectibles';

  const extUrl = assetLoader.getUrl('scene_13_prize_corner_building');
  const prizeEmblemUrl = assetLoader.getUrl('prize_medal_01');

  function groupItems(items) {
    const groups = new Map();
    items.forEach((item) => {
      if (!groups.has(item.group)) {
        groups.set(item.group, { label: item.groupLabel, items: [] });
      }
      groups.get(item.group).items.push(item);
    });
    return [...groups.values()];
  }

  function openPrizePreviewModal(itemId) {
    const item = getPrizeById(itemId);
    if (!item) return;

    const state = visitorState.getState();
    const status = evaluatePrizeStatus(item, state);
    const artUrl = assetLoader.getUrl(item.assetId);
    const tokens = state.collectibles.tokens || 0;

    let actionHtml = '';
    if (status.unlocked) {
      actionHtml = '';
    } else if (status.canClaimWithTokens) {
      actionHtml = `
        <div class="prize-modal-actions mc-stack" style="align-items:center; gap:0.45rem;">
          <button type="button" class="mc-btn mc-btn--turquoise" id="btnPrizeRedeem">
            Tukar (${status.tokenCost} Koin)
          </button>
          <span class="district-stage-note" style="margin:0;">Saldo Koin Karnavalmu: ${tokens}</span>
        </div>
      `;
    } else {
      actionHtml = `
        <div class="prize-locked-notice">
          <strong>Status: Terkunci</strong>
          <p>${escapeHtml(item.requirement)}</p>
          ${status.needsTokens ? `<p class="font-mono" style="margin-top:0.3rem;">Saldo Koin Karnavalmu saat ini: ${tokens} koin.</p>` : ''}
        </div>
      `;
    }

    modalManager.open({
      eyebrow: '',
      title: item.title,
      bodyHtml: `
        <div class="prize-modal-stage">
          <div class="prize-modal-showcase ${status.unlocked ? '' : 'is-locked'}">
            ${artUrl ? `<img src="${artUrl}" alt="${escapeHtml(item.title)}">` : ''}
          </div>
          <p class="prize-modal-desc">${escapeHtml(item.description)}</p>
          ${actionHtml}
        </div>
      `,
      onMount(backdropEl, closeFn) {
        const redeemBtn = backdropEl.querySelector('#btnPrizeRedeem');
        redeemBtn?.addEventListener('click', () => {
          const res = visitorState.claimCollectible(item.id, { tokenCost: status.tokenCost });
          if (!res.ok) {
            audioManager.playSfx('ui-error');
            notificationManager.show({ icon: '!', title: 'Belum Dapat Ditukar', message: res.error, sfx: null });
            return;
          }
          audioManager.playSfx('collect-prize');
          notificationManager.show({
            icon: '✦',
            title: `${item.title} Masuk Koleksimu!`,
            message: `Ditukar dengan ${status.tokenCost} Koin Karnaval. Sisa saldo: ${res.remainingTokens} koin.`,
            sfx: null,
          });
          closeFn({ silent: true });
          render();
          openPrizePreviewModal(item.id);
        });
      },
    });
  }

  function renderShelfMarkup(state) {
    const shelfItems = PRIZE_CATALOG.filter((item) => item.shelf === activeShelf);
    const grouped = groupItems(shelfItems);

    const catalogSectionsHtml = grouped
      .map(
        (grp) => `
          <section class="prize-shelf-group mc-stack">
            <div class="prize-shelf-group__head">
              <h2 class="font-display text-butter" style="font-size:var(--text-lg);">${escapeHtml(grp.label)}</h2>
              <span class="font-mono text-gold" style="font-size:var(--text-xs);">${grp.items.length} ITEM</span>
            </div>
            <div class="prize-cabinet-grid">
              ${grp.items
                .map((item) => {
                  const status = evaluatePrizeStatus(item, state);
                  const imgUrl = assetLoader.getUrl(item.assetId);
                  return `
                    <button
                      type="button"
                      class="prize-case-item ${status.unlocked ? 'is-unlocked' : status.canClaimWithTokens ? 'is-claimable' : 'is-locked'}"
                      data-prize-id="${escapeHtml(item.id)}"
                    >
                      <div class="prize-case-item__art-wrap">
                        ${imgUrl ? `<img src="${imgUrl}" alt="${escapeHtml(item.title)}" loading="lazy">` : ''}
                      </div>
                      <div class="prize-case-item__title">${escapeHtml(item.title)}</div>
                      ${
                        !status.unlocked
                          ? `<div class="prize-case-item__foot">${status.canClaimWithTokens ? `Tukar (${status.tokenCost} Koin)` : 'Terkunci'}</div>`
                          : ''
                      }
                    </button>
                  `;
                })
                .join('')}
            </div>
          </section>
        `
      )
      .join('');

    if (activeShelf === 'collectibles') {
      const earnedStamps = state.progress.stamps || [];
      const openedMystery = state.progress.mysteryTicketsOpened || [];
      const titles = getUnlockedTitles(state);
      const activeTitle = visitorState.getActiveTitle();

      return `
        <div class="mc-stack mc-stack--lg">
          ${catalogSectionsHtml}

          <!-- Visitor Titles Cabinet -->
          <section class="prize-shelf-group mc-stack">
            <div class="prize-shelf-group__head">
              <h2 class="font-display text-butter" style="font-size:var(--text-lg);">Gelar Pengunjung</h2>
              <span class="font-mono text-gold" style="font-size:var(--text-xs);">AKTIF: ${escapeHtml(activeTitle.toUpperCase())}</span>
            </div>
            <p class="district-stage-note">Gelar aktif tercetak pada paspor dan dokumen arsip karnavalmu.</p>
            <div class="title-ledger-grid">
              ${titles
                .map((t) => {
                  const isActive = t.label === activeTitle;
                  return `
                    <div class="title-ledger-row ${t.unlocked ? 'is-unlocked' : 'is-locked'} ${isActive ? 'is-active' : ''}">
                      <div>
                        <strong class="font-serif text-butter">${escapeHtml(t.label)}</strong>
                        <p style="font-size:var(--text-xs); color:var(--color-ink-light-muted); margin-top:0.2rem;">
                          ${escapeHtml(t.unlocked ? t.note : t.requirement)}
                        </p>
                      </div>
                      ${
                        t.unlocked
                          ? `<button type="button" class="mc-btn ${isActive ? 'mc-btn--turquoise' : 'mc-btn--ghost'}" data-select-title="${escapeHtml(t.label)}" ${isActive ? 'disabled' : ''} style="min-height:36px; padding:0.35rem 0.85rem; font-size:var(--text-xs);">${isActive ? 'Dipakai' : 'Pasang Gelar'}</button>`
                          : `<span class="district-stage-note" style="margin:0;">Terkunci</span>`
                      }
                    </div>
                  `;
                })
                .join('')}
            </div>
          </section>

          <!-- Passport Stamps Mirror -->
          <section class="prize-shelf-group mc-stack">
            <div class="prize-shelf-group__head">
              <h2 class="font-display text-butter" style="font-size:var(--text-lg);">Stempel Carnival Passport</h2>
              <a href="#/passport" class="mc-nav-link" style="font-size:var(--text-xs);">Buka Buku Paspor &rarr;</a>
            </div>
            <div class="prize-mini-strip">
              ${APP_CONFIG.stamps
                .map((st) => {
                  const earned = earnedStamps.includes(st.id);
                  const url = assetLoader.getUrl(st.assetId);
                  return `
                    <div class="prize-mini-tile ${earned ? 'is-earned' : ''}">
                      ${url ? `<img src="${url}" alt="${escapeHtml(st.title)}" style="height:74px; ${earned ? '' : 'opacity:0.22; filter:grayscale(1);'}">` : ''}
                      <strong style="font-size:0.78rem; color:var(--color-butter);">${escapeHtml(st.title)}</strong>
                      <span style="font-size:0.68rem; color:var(--color-ink-light-muted);">${earned ? 'Tercap' : 'Belum'}</span>
                    </div>
                  `;
                })
                .join('')}
            </div>
          </section>

          <!-- Special Mystery Tickets Case -->
          <section class="prize-shelf-group mc-stack">
            <div class="prize-shelf-group__head">
              <h2 class="font-display text-butter" style="font-size:var(--text-lg);">Etalase Mystery Tickets</h2>
              <a href="#/attraction/mystery-ticket" class="mc-nav-link" data-sfx-nav style="font-size:var(--text-xs);">
                Buka Loket Mystery Ticket (${openedMystery.length}/5) &rarr;
              </a>
            </div>
            <p class="district-stage-note">Kelima tiket kejutan ini tercatat otomatis di sini begitu dibuka di loket Mystery Ticket.</p>
            <div class="prize-mini-strip">
              ${MYSTERY_TICKET_SHOWCASE.map((mt) => {
                const opened = openedMystery.includes(mt.id);
                const url = assetLoader.getUrl(mt.assetId);
                return `
                  <div class="prize-mini-tile ${opened ? 'is-earned' : ''}">
                    ${url ? `<img src="${url}" alt="${escapeHtml(mt.title)}" style="height:64px; ${opened ? '' : 'opacity:0.32; filter:grayscale(0.85);'}">` : ''}
                    <strong style="font-size:0.76rem; color:var(--color-butter);">${escapeHtml(mt.title)}</strong>
                    <span style="font-size:0.68rem; color:var(--color-ink-light-muted);">${opened ? 'Terbuka' : 'Tersegel'}</span>
                  </div>
                `;
              }).join('')}
            </div>
          </section>
        </div>
      `;
    }

    if (activeShelf === 'souvenirs') {
      return `
        <div class="mc-stack mc-stack--lg">
          <!-- Personal Keepsake Vault -->
          <section class="prize-shelf-group mc-stack">
            <div class="prize-shelf-group__head">
              <h2 class="font-display text-butter" style="font-size:var(--text-lg);">Brankas Kenangan Pribadi</h2>
              <a href="#/keepsakes" class="mc-nav-link" data-sfx-nav style="font-size:var(--text-xs);">Buka Halaman Kenangan &rarr;</a>
            </div>
            <div class="keepsake-vault-grid">
              <div class="keepsake-vault-row is-ready">
                <div>
                  <strong class="font-serif text-butter">My Midnight Carnival Record</strong>
                  <p>Arsip lengkap seluruh kunjungan, bacaan Tarot &amp; Oracle, bintang, paspor, permainan, dan harapanmu.</p>
                </div>
                <button type="button" class="mc-btn mc-btn--turquoise" data-vault-dl="carnival-record" style="min-height:38px; font-size:var(--text-xs);">Unduh PDF</button>
              </div>

              <div class="keepsake-vault-row is-ready">
                <div>
                  <strong class="font-serif text-butter">Carnival Passport Spread</strong>
                  <p>Sampul paspor personal dan seluruh 7 stempel eksplorasimu.</p>
                </div>
                <button type="button" class="mc-btn mc-btn--gold" data-vault-dl="passport" style="min-height:38px; font-size:var(--text-xs);">Unduh Paspor</button>
              </div>

              <div class="keepsake-vault-row is-ready">
                <div>
                  <strong class="font-serif text-butter">Official Admission Ticket</strong>
                  <p>Tiket masuk pribadi atas nama ${escapeHtml(visitorState.getVisitorName())}.</p>
                </div>
                <button type="button" class="mc-btn mc-btn--gold" data-vault-dl="ticket" style="min-height:38px; font-size:var(--text-xs);">Unduh Tiket</button>
              </div>
            </div>
          </section>
        </div>
      `;
    }

    return `
      <div class="mc-stack mc-stack--lg">
        ${catalogSectionsHtml}
        <section class="prize-shelf-group mc-stack">
          <div class="prize-shelf-group__head">
            <h2 class="font-display text-butter" style="font-size:var(--text-lg);">Sudut Rahasia Karnaval</h2>
            <a href="#/attraction/hidden-secrets" class="mc-nav-link" data-sfx-nav style="font-size:var(--text-xs);">
              Jelajahi 6 Ruang Rahasia (${(state.progress.hiddenSecrets || []).length}/6) &rarr;
            </a>
          </div>
          <p class="district-stage-note">
            Menemukan ruang tersembunyi di sekitar karnaval turut menambah Koin Karnaval dan membuka stempel Mystery Hunter.
          </p>
        </section>
      </div>
    `;
  }

  function render() {
    const state = visitorState.getState();
    const visitorName = visitorState.getVisitorName();
    const tokens = state.collectibles.tokens || 0;
    const summary = getPrizeSummaryCounts(state);

    rootEl.innerHTML = `
      <section class="prize-page">
        <div class="mc-container mc-stack mc-stack--lg anim-fade-up">
          <div class="district-back-rail">
            <a href="#/map" class="mc-nav-link" data-sfx-nav>&larr; Kembali ke Peta Karnaval</a>
          </div>

          <div class="prize-hero-grid">
            <div class="mc-scene-frame mc-scene-frame--fullbleed">
              <img src="${extUrl}" alt="Paviliun Wonder Arcade dan Prize Corner" loading="eager">
            </div>
            <div class="mc-stack" style="gap:0.75rem;">
              <div class="prize-emblem-row">
                ${prizeEmblemUrl ? `<img class="prize-emblem-icon" src="${prizeEmblemUrl}" alt="Medali hadiah Wonder Arcade">` : ''}
                <h1 class="district-lead-title">Wonder Arcade</h1>
              </div>
              <p class="district-voice-quote">
                Semua koleksi, gelar, dan kenangan di Prize Corner kebuka otomatis dari kunjunganmu,
                <strong class="text-butter">${escapeHtml(visitorName)}</strong>. Gratis sepenuhnya, nggak ada transaksi uang beneran.
              </p>

              <div class="prize-ledger-strip">
                <div><span>Koin Karnaval</span><strong class="font-mono text-butter">${tokens}</strong></div>
                <div><span>Koleksi Terbuka</span><strong class="font-mono text-turquoise">${summary.unlocked}/${summary.total}</strong></div>
                <div><span>Gelar Aktif</span><strong class="font-serif text-butter">${escapeHtml(visitorState.getActiveTitle())}</strong></div>
              </div>
            </div>
          </div>

          <div class="alley-filter-rail" role="tablist" aria-label="Pilih etalase Prize Corner">
            ${SHELF_TABS.map(
              (tab) => `
                <button type="button" class="alley-filter-tab ${tab.id === activeShelf ? 'is-active' : ''}" data-shelf-tab="${tab.id}">
                  ${escapeHtml(tab.label)}
                </button>
              `
            ).join('')}
          </div>

          <div id="prizeShelfHost">
            ${renderShelfMarkup(state)}
          </div>
        </div>
      </section>
    `;

    rootEl.querySelectorAll('[data-sfx-nav]').forEach((a) => {
      a.addEventListener('click', () => audioManager.playSfx('ui-transition'));
    });

    rootEl.querySelectorAll('[data-shelf-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeShelf = btn.dataset.shelfTab;
        audioManager.playSfx('ui-click');
        render();
      });
    });

    rootEl.querySelectorAll('[data-prize-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        openPrizePreviewModal(btn.dataset.prizeId);
      });
    });

    rootEl.querySelectorAll('[data-select-title]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const label = btn.dataset.selectTitle;
        visitorState.setActiveTitle(label);
        audioManager.playSfx('collect-stamp');
        notificationManager.show({
          icon: '✦',
          title: 'Gelar Pengunjung Diperbarui',
          message: `"${label}" kini menjadi gelar aktif pada suvenirmu.`,
          sfx: null,
        });
        render();
      });
    });

    rootEl.querySelectorAll('[data-vault-dl]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const kind = btn.dataset.vaultDl;
        const st = visitorState.getState();
        const vName = visitorState.getVisitorName();
        btn.disabled = true;
        try {
          if (kind === 'carnival-record') {
            const res = await downloadCarnivalRecordPdf(st);
            notificationManager.show({
              icon: '✦',
              title: 'My Midnight Carnival Record Tersimpan',
              message: `Dokumen arsip PDF (${res.pageCount} halaman) telah diunduh.`,
              sfx: null,
            });
          } else if (kind === 'passport') {
            await downloadPassportPng(st);
          } else if (kind === 'ticket') {
            await downloadAdmissionTicketPng({ visitorName: vName, ticketId: visitorState.getTicketId() });
          }
          audioManager.playSfx('ui-success');
        } catch (err) {
          console.error('[PrizeCorner] Vault export failed:', err);
          audioManager.playSfx('ui-error');
        } finally {
          btn.disabled = false;
        }
      });
    });
  }

  render();
}
