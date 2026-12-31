/**
 * MIDNIGHT CARNIVAL - Keepsakes & Visitor Archive Page (#/keepsakes)
 * Houses the final 3 downloadable keepsakes:
 *   1. MY MIDNIGHT CARNIVAL RECORD (Consolidated Personalized Archive PDF)
 *   2. Carnival Admission Ticket (PNG)
 *   3. Carnival Passport (PNG, including earned stamps)
 */

import { getUnlockedTitles } from '../collectibles/prize-engine.js';
import { downloadAdmissionTicketPng } from '../components/ticket.js';
import { APP_CONFIG } from '../config.js';
import { audioManager } from '../core/audio-manager.js';
import { eventBus } from '../core/event-bus.js';
import { notificationManager } from '../core/notification-manager.js';
import { router } from '../core/router.js';
import { visitorState } from '../core/state.js';
import { escapeHtml } from '../core/utils.js';
import { downloadCarnivalRecordPdf } from '../keepsakes/carnival-record-pdf.js';
import { downloadPassportPng } from '../keepsakes/passport-export.js';

export function renderKeepsakesPage(rootEl) {
  if (!visitorState.hasVisitorName()) {
    router.navigate('/admission', { replace: true });
    return;
  }

  function render() {
    const state = visitorState.getState();
    const visitorName = visitorState.getVisitorName();
    const activeTitle = visitorState.getActiveTitle();
    const unlockedTitles = getUnlockedTitles(state).filter((t) => t.unlocked);

    const discoveredIds = state.celestial.discoveredStars || [];
    const stampsCount = state.progress.stamps.length;
    const gamesCount = state.progress.attemptedGames.length;
    const secretsCount = state.progress.hiddenSecrets.length;
    const mysteryCount = state.progress.mysteryTicketsOpened.length;

    const keepsakeRows = [
      {
        id: 'ticket',
        title: 'Carnival Admission Ticket',
        detail: `Tiket resmi atas nama ${visitorName} (${state.profile.ticketId || 'MC-270001'}).`,
        actionLabel: 'Unduh PNG',
      },
      {
        id: 'passport',
        title: 'Carnival Passport',
        detail: `Lembar sampul dan ${stampsCount} dari ${APP_CONFIG.stamps.length} stempel eksplorasi.`,
        actionLabel: 'Unduh PNG',
      },
    ];

    rootEl.innerHTML = `
      <section class="keepsakes-page">
        <div class="mc-container mc-stack mc-stack--lg anim-fade-up">
          <div class="district-back-rail">
            <a href="#/map" class="mc-nav-link" data-sfx-nav>&larr; Kembali ke Peta Karnaval</a>
          </div>

          <header class="ks-intro">
            <h1 class="district-lead-title">Kenangan Karnaval</h1>
            <p class="mt-lead">
              Simpan catatan kunjungan, tiket masuk, dan paspor malam tahun barumu, <strong class="text-butter">${escapeHtml(visitorName)}</strong>.
            </p>
          </header>

          <div class="ks-overview-bar">
            <div class="ks-summary-strip">
              <div><span>Permainan Dicoba</span><strong class="font-mono text-butter">${gamesCount} / 26</strong></div>
              <div><span>Bintang Tercatat</span><strong class="font-mono text-butter">${discoveredIds.length} / 365</strong></div>
              <div><span>Stempel Paspor</span><strong class="font-mono text-turquoise">${stampsCount} / 7</strong></div>
              <div><span>Tiket &amp; Rahasia</span><strong class="font-mono text-butter">${mysteryCount + secretsCount} / 11</strong></div>
            </div>

            <label class="ks-title-picker">
              <span class="font-serif text-butter">Gelar Aktif</span>
              <select id="ksTitleSelect" class="mc-input">
                ${unlockedTitles
                  .map(
                    (t) =>
                      `<option value="${escapeHtml(t.label)}" ${t.label === activeTitle ? 'selected' : ''}>${escapeHtml(t.label)}</option>`
                  )
                  .join('')}
              </select>
            </label>
          </div>

          <!-- 1. MY MIDNIGHT CARNIVAL RECORD (Consolidated Personalized Archive PDF) -->
          <section class="ks-record-archive">
            <div class="ks-record-archive__copy">
              <h2 class="font-display text-butter" style="font-size:var(--text-xl); margin:0;">
                My Midnight Carnival Record
              </h2>
              <p class="ks-record-archive__desc">
                Arsip lengkap kunjunganmu dalam satu dokumen PDF siap baca dan cetak: profil tiket, seluruh pembacaan Tarot dan Oracle, mesin ramalan, daftar bintang yang ditemukan, catatan paspor, permainan arcade, hingga harapanmu malam ini. Bisa diunduh kapan saja tanpa harus menyelesaikan semua wahana.
              </p>
            </div>
            <div class="ks-record-archive__action">
              <button type="button" class="mc-btn mc-btn--turquoise" id="btnDownloadCarnivalRecord">
                Download My Carnival Record
              </button>
            </div>
          </section>

          <!-- 2 & 3. Approved PNG Keepsakes (Admission Ticket & Carnival Passport) -->
          <section class="ks-archive mc-stack">
            <div class="ks-archive__head">
              <h2 class="font-display text-butter" style="font-size:var(--text-xl);">Suvenir Resmi (PNG)</h2>
              <a href="#/district/wonder-arcade" class="mc-nav-link" data-sfx-nav style="font-size:var(--text-xs);">
                Buka Etalase Prize Corner &rarr;
              </a>
            </div>

            <div class="ks-ledger">
              ${keepsakeRows
                .map(
                  (row) => `
                    <div class="ks-ledger-row is-ready">
                      <div style="min-width:0;">
                        <h3 class="ks-ledger-row__title">${escapeHtml(row.title)}</h3>
                        <p class="ks-ledger-row__detail">${escapeHtml(row.detail)}</p>
                      </div>
                      <div class="ks-ledger-row__action">
                        <button type="button" class="mc-btn mc-btn--gold" data-ks-dl="${row.id}" style="min-height:38px; font-size:var(--text-xs);">${escapeHtml(row.actionLabel)}</button>
                      </div>
                    </div>
                  `
                )
                .join('')}
            </div>
          </section>
        </div>
      </section>
    `;

    rootEl.querySelectorAll('[data-sfx-nav]').forEach((a) => {
      a.addEventListener('click', () => audioManager.playSfx('ui-transition'));
    });

    rootEl.querySelector('#ksTitleSelect')?.addEventListener('change', (e) => {
      visitorState.setActiveTitle(e.target.value);
      audioManager.playSfx('ui-click');
    });

    rootEl.querySelector('#btnDownloadCarnivalRecord')?.addEventListener('click', async (e) => {
      const btn = e.currentTarget;
      btn.disabled = true;
      const prev = btn.textContent;
      btn.textContent = 'Menyusun PDF…';
      try {
        const res = await downloadCarnivalRecordPdf(visitorState.getState());
        audioManager.playSfx('ui-success');
        notificationManager.show({
          icon: '✦',
          title: 'My Midnight Carnival Record Tersimpan',
          message: `Dokumen arsip PDF (${res.pageCount} halaman) untuk ${visitorName} telah diunduh.`,
          sfx: null,
        });
      } catch (err) {
        console.error('[Keepsakes] Carnival Record PDF export failed:', err);
        audioManager.playSfx('ui-error');
        notificationManager.show({
          icon: '!',
          title: 'Gagal Menyusun PDF',
          message: 'Terjadi kendala saat membuat dokumen arsip. Silakan coba beberapa saat lagi.',
          sfx: null,
        });
      } finally {
        btn.disabled = false;
        btn.textContent = prev;
      }
    });

    rootEl.querySelectorAll('[data-ks-dl]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const id = btn.dataset.ksDl;
        const st = visitorState.getState();
        const vName = visitorState.getVisitorName();
        btn.disabled = true;
        const prev = btn.textContent;
        btn.textContent = 'Mencetak…';
        try {
          if (id === 'ticket') {
            await downloadAdmissionTicketPng({ visitorName: vName, ticketId: visitorState.getTicketId() });
          } else if (id === 'passport') {
            await downloadPassportPng(st);
          }
          audioManager.playSfx('ui-success');
        } catch (err) {
          console.error('[Keepsakes] Export failed:', err);
          audioManager.playSfx('ui-error');
        } finally {
          btn.disabled = false;
          btn.textContent = prev;
        }
      });
    });
  }

  render();

  const offState = eventBus.on('state:changed', () => {
    render();
  });

  return () => {
    if (typeof offState === 'function') offState();
  };
}
