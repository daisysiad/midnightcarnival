/**
 * MIDNIGHT CARNIVAL - The Tarot Parlour Page (#/fortune/tarot)
 * Complete 78-card text-based tarot reading hosted by Reeveina Yemimavé.
 * Uses canonical 21_reeveina_tarot_reader_scene.webp + extracted Reeveina poses/expressions.
 */

import { TAROT_SPREADS } from '../../data/tarot/tarot-spreads.js';
import { assetLoader } from '../core/asset-loader.js';
import { audioManager } from '../core/audio-manager.js';
import { router } from '../core/router.js';
import { visitorState } from '../core/state.js';
import { escapeHtml } from '../core/utils.js';
import {
  createTarotReading,
  loadActiveSessionReading,
  saveActiveSessionReading,
} from './tarot-engine.js';

export function renderTarotParlourPage(rootEl) {
  if (!visitorState.hasVisitorName()) {
    router.navigate('/admission', { replace: true });
    return;
  }

  visitorState.markDistrictVisited('fortune-square');

  const visitorName = visitorState.getVisitorName();
  const sceneUrl = assetLoader.getUrl('scene_21_reeveina_tarot_reader_scene');
  let activeReading = loadActiveSessionReading();
  let selectedSpreadId = activeReading?.spreadId || 'three-card';
  let isShuffling = false;

  const REEVEINA_STATES = {
    welcome: {
      pose: 'reeveina_pose_01_seated_reader',
      line: `“Selamat datang di mejaku, ${visitorName}. Tarik napas sebentar, lalu pilih susunan kartu yang ingin kamu buka malam ini.”`,
    },
    shuffling: {
      pose: 'reeveina_pose_03_shuffling_cards',
      line: '“Sebentar… aku mengocok ke-78 kartu Arkana Mayor dan Minor untukmu.”',
    },
    dealt: {
      pose: 'reeveina_pose_04_presenting_card',
      line: '“Kartu sudah siap di meja. Buka satu per satu saat kamu siap membaca pesannya.”',
    },
    complete: {
      pose: 'reeveina_pose_06_thoughtful_interpretation',
      line: `“Semua kartu sudah terbuka, ${visitorName}. Simpan maknanya sebagai teman refleksi memasuki 2027.”`,
    },
  };

  function getReaderState() {
    if (isShuffling) return REEVEINA_STATES.shuffling;
    if (!activeReading) return REEVEINA_STATES.welcome;
    const allOpen = activeReading.cards.every((c) => c.revealed);
    return allOpen ? REEVEINA_STATES.complete : REEVEINA_STATES.dealt;
  }

  function render() {
    const reader = getReaderState();
    const poseUrl = assetLoader.getUrl(reader.pose);
    const allRevealed = activeReading ? activeReading.cards.every((c) => c.revealed) : false;
    const nextUnrevealedIdx = activeReading ? activeReading.cards.findIndex((c) => !c.revealed) : -1;

    rootEl.innerHTML = `
      <section class="fortune-page">
        <div class="mc-container mc-stack mc-stack--lg anim-fade-up">
          <div class="district-back-rail">
            <a href="#/district/fortune-square" class="mc-nav-link" data-sfx-back>&larr; Kembali ke Fortune Square</a>
          </div>

          <!-- Reeveina Yemimavé Parlour Stage -->
          <div class="tarot-parlour-header">
            <div class="mc-scene-frame mc-scene-frame--fullbleed">
              <img src="${sceneUrl}" alt="Reeveina Yemimavé duduk di meja The Tarot Parlour" loading="eager">
            </div>
            <div class="tarot-reader-dialogue">
              <div class="tarot-reader-portrait-row">
                ${poseUrl ? `<img class="tarot-reader-pose" src="${poseUrl}" alt="Reeveina Yemimavé">` : ''}
                <div>
                  <h1 class="district-lead-title" style="font-size:clamp(1.35rem, 2.5vw, 1.95rem);">
                    Reeveina Yemimavé
                  </h1>
                  <p style="font-size:var(--text-xs); color:var(--color-ink-light-muted); margin-top:0.2rem;">
                    Pembaca Tarot Midnight Carnival
                  </p>
                </div>
              </div>
              <p class="tarot-reader-quote">${escapeHtml(reader.line)}</p>
              <p style="font-size:var(--text-xs); color:var(--color-ink-light-muted);">
                Sekadar hiburan dan bahan refleksi santai saja, bukan ramalan pasti.
              </p>
            </div>
          </div>

          ${
            !activeReading
              ? `
                <!-- Spread Selection Ledger -->
                <div class="mc-stack" style="gap:var(--space-4);">
                  <h2 class="font-display text-butter" style="font-size:var(--text-xl);">Pilih Susunan Kartu</h2>
                  <div class="tarot-spread-grid">
                    ${TAROT_SPREADS.map(
                      (sp) => `
                        <button
                          type="button"
                          class="tarot-spread-btn ${sp.id === selectedSpreadId ? 'is-selected' : ''}"
                          data-spread="${sp.id}"
                        >
                          <div class="tarot-spread-btn__count font-mono">${sp.count} KARTU</div>
                          <div class="tarot-spread-btn__title">${escapeHtml(sp.title)}</div>
                          <p class="tarot-spread-btn__desc">${escapeHtml(sp.description)}</p>
                        </button>
                      `
                    ).join('')}
                  </div>

                  <div class="tarot-question-bar">
                    <label class="mc-stack" style="gap:0.35rem; flex:1; min-width:240px;">
                      <span style="font-size:var(--text-xs); color:var(--color-butter); letter-spacing:0.1em; text-transform:uppercase;">
                        Pertanyaan atau Niat 2027 (Opsional)
                      </span>
                      <input
                        class="mc-input"
                        type="text"
                        id="tarotQuestionInput"
                        maxlength="120"
                        placeholder="Misalnya: Fokus apa yang paling penting bagiku di awal 2027?"
                      >
                    </label>
                    <button type="button" class="mc-btn mc-btn--gold" id="btnShuffleDeal" ${isShuffling ? 'disabled' : ''}>
                      ${isShuffling ? 'Mengocok 78 Kartu…' : 'Kocok & Tarik Kartu'}
                    </button>
                  </div>
                </div>
              `
              : `
                <!-- Active Spread Table -->
                <div class="mc-stack mc-stack--lg">
                  <div class="tarot-table-topbar">
                    <div>
                      <h2 class="font-display text-butter" style="font-size:var(--text-xl);">${escapeHtml(activeReading.spreadTitle)}</h2>
                      ${
                        activeReading.question
                          ? `<p style="font-size:var(--text-sm); color:var(--color-ink-light-muted);">Niat: “${escapeHtml(activeReading.question)}”</p>`
                          : ''
                      }
                    </div>
                    <div class="mc-cluster">
                      ${
                        !allRevealed
                          ? `<button type="button" class="mc-btn mc-btn--gold" id="btnRevealNext">Buka Kartu (${nextUnrevealedIdx + 1}/${activeReading.cards.length})</button>`
                          : ''
                      }
                      <button type="button" class="mc-btn mc-btn--ghost" id="btnNewReading">Bacaan Baru</button>
                    </div>
                  </div>

                  <div class="tarot-cards-table tarot-cards-table--n${activeReading.cards.length}">
                    ${activeReading.cards
                      .map((c, idx) => {
                        const isRev = c.orientation === 'reversed';
                        const cardImgUrl = c.imageUrl || `./public/assets/tarot/${c.cardId}.webp`;
                        const themeTag = Array.isArray(c.keywords) && c.keywords[0] ? c.keywords[0] : '';
                        return `
                          <div class="tarot-slot">
                            <div class="tarot-slot__pos">${idx + 1}. ${escapeHtml(c.positionTitle)}</div>
                            <div class="mc-flip-scene tarot-card-shell">
                              <button
                                type="button"
                                class="mc-flip-card tarot-flip-btn ${c.revealed ? 'is-flipped' : ''}"
                                data-card-idx="${idx}"
                                aria-label="${c.revealed ? `${c.name} (${isRev ? 'Terbalik' : 'Tegak'})` : `Buka kartu ${idx + 1}: ${c.positionTitle}`}"
                              >
                                <div class="mc-flip-face tarot-face-back">
                                  <img class="tarot-rws-back" src="./public/assets/tarot/tarot-back.webp" alt="" loading="lazy">
                                  <span class="tarot-face-back__overlay">Ketuk untuk buka</span>
                                </div>
                                <div class="mc-flip-face mc-flip-face--back tarot-face-front ${isRev ? 'is-reversed' : ''}">
                                  <img
                                    class="tarot-rws-img ${isRev ? 'is-inverted' : ''}"
                                    src="${escapeHtml(cardImgUrl)}"
                                    alt="Kartu Tarot ${escapeHtml(c.name)}"
                                    loading="lazy"
                                  >
                                </div>
                              </button>
                            </div>
                            ${
                              c.revealed
                                ? `
                                  <div class="tarot-slot__meaning anim-fade-up">
                                    <div class="tarot-slot__card-head">
                                      <strong class="tarot-slot__card-name">${escapeHtml(c.name)}</strong>
                                      <span class="tarot-slot__orient ${isRev ? 'is-reversed' : ''}">${isRev ? 'Terbalik' : 'Tegak'}</span>
                                    </div>
                                    ${themeTag ? `<div class="tarot-slot__keywords">${escapeHtml(themeTag)}</div>` : ''}
                                    <p style="margin:0;">${escapeHtml(c.interpretation)}</p>
                                  </div>
                                `
                                : `<div class="tarot-slot__hint">${escapeHtml(c.positionMeaning)}</div>`
                            }
                          </div>
                        `;
                      })
                      .join('')}
                  </div>

                  ${
                    allRevealed
                      ? `
                        <div class="tarot-summary-ledger anim-fade-up">
                          <h3 class="font-display text-butter" style="font-size:var(--text-lg); margin:0;">Ringkasan Pembacaan</h3>
                          <p class="tarot-summary-ledger__text">${escapeHtml(activeReading.summary)}</p>
                          <div class="mc-cluster" style="margin-top:var(--space-4);">
                            <button type="button" class="mc-btn mc-btn--ghost" id="btnNewReadingBottom">Tarik Kartu Lagi</button>
                          </div>
                        </div>
                      `
                      : ''
                  }
                </div>
              `
          }
        </div>
      </section>
    `;

    bindEvents();
  }

  function revealCard(idx) {
    if (!activeReading || idx < 0 || idx >= activeReading.cards.length) return;
    const card = activeReading.cards[idx];
    if (card.revealed) return;
    card.revealed = true;
    audioManager.playSfx('tarot-draw');
    audioManager.playSfx('tarot-reveal', { duck: true });

    const allNowOpen = activeReading.cards.every((c) => c.revealed);
    if (allNowOpen && !activeReading.savedToHistory) {
      activeReading.savedToHistory = true;
      visitorState.recordTarotReading({
        readingId: activeReading.readingId,
        spreadId: activeReading.spreadId,
        spreadTitle: activeReading.spreadTitle,
        question: activeReading.question || '',
        cards: activeReading.cards.map((c, cIdx) => ({
          positionIndex: typeof c.positionIndex === 'number' ? c.positionIndex : cIdx,
          cardId: c.cardId,
          numeral: c.numeral,
          name: c.name,
          titleId: c.titleId,
          keywords: c.keywords,
          orientation: c.orientation,
          positionTitle: c.positionTitle,
          positionMeaning: c.positionMeaning || '',
          interpretation: c.interpretation,
        })),
        summary: activeReading.summary,
        createdAt: activeReading.createdAt,
      });
    }
    saveActiveSessionReading(activeReading);
    render();
  }

  function bindEvents() {
    rootEl.querySelectorAll('[data-sfx-back]').forEach((el) => {
      el.addEventListener('click', () => audioManager.playSfx('ui-transition'));
    });

    rootEl.querySelectorAll('[data-spread]').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedSpreadId = btn.dataset.spread;
        audioManager.playSfx('ui-click');
        render();
      });
    });

    rootEl.querySelector('#btnShuffleDeal')?.addEventListener('click', () => {
      const q = rootEl.querySelector('#tarotQuestionInput')?.value || '';
      isShuffling = true;
      audioManager.playSfx('tarot-shuffle');
      render();
      window.setTimeout(() => {
        isShuffling = false;
        activeReading = createTarotReading(selectedSpreadId, { question: q, visitorName });
        audioManager.playSfx('tarot-draw');
        render();
      }, 650);
    });

    rootEl.querySelectorAll('[data-card-idx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        revealCard(Number(btn.dataset.cardIdx));
      });
    });

    rootEl.querySelector('#btnRevealNext')?.addEventListener('click', () => {
      const nextIdx = activeReading?.cards.findIndex((c) => !c.revealed) ?? -1;
      if (nextIdx >= 0) revealCard(nextIdx);
    });

    const resetReading = () => {
      audioManager.playSfx('ui-click');
      activeReading = null;
      saveActiveSessionReading(null);
      render();
    };
    rootEl.querySelector('#btnNewReading')?.addEventListener('click', resetReading);
    rootEl.querySelector('#btnNewReadingBottom')?.addEventListener('click', resetReading);
  }

  render();
}
