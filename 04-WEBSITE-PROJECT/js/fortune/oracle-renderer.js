/**
 * MIDNIGHT CARNIVAL - The Oracle Corner Page (#/fortune/oracle)
 * Independent oracle reading using supplied 28_oracle_card_back_design & 29_oracle_card_front_template.
 */

import { ORACLE_CATEGORIES, ORACLE_MESSAGES } from '../../data/oracle/oracle-messages.js';
import { assetLoader } from '../core/asset-loader.js';
import { audioManager } from '../core/audio-manager.js';
import { router } from '../core/router.js';
import { visitorState } from '../core/state.js';
import { escapeHtml } from '../core/utils.js';
import { drawOracleCard, getOracleDensityTier } from './oracle-engine.js';

export function renderOracleCornerPage(rootEl) {
  if (!visitorState.hasVisitorName()) {
    router.navigate('/admission', { replace: true });
    return;
  }

  visitorState.markDistrictVisited('fortune-square');

  const visitorName = visitorState.getVisitorName();
  const interiorUrl = assetLoader.getUrl('scene_11_oracle_corner_interior');
  const backUrl = assetLoader.getUrl('oracle_card_back');
  const frontUrl = assetLoader.getUrl('oracle_card_front_template');

  let activeCategory = 'all';
  let currentCard = null;
  let isFlipped = false;

  function render() {
    const ornUrl = currentCard ? assetLoader.getUrl(currentCard.ornamentAssetId) : '';

    rootEl.innerHTML = `
      <section class="fortune-page">
        <div class="mc-container mc-stack mc-stack--lg anim-fade-up">
          <div class="district-back-rail">
            <a href="#/district/fortune-square" class="mc-nav-link" data-sfx-back>&larr; Kembali ke Fortune Square</a>
          </div>

          <div class="oracle-layout">
            <!-- Left: Interior & Category Shelf -->
            <div class="oracle-info-col mc-stack">
              <div class="mc-scene-frame mc-scene-frame--fullbleed">
                <img src="${interiorUrl}" alt="Interior The Oracle Corner dengan lemari kayu antik" loading="eager">
              </div>
              <div>
                <h1 class="district-lead-title">The Oracle Corner</h1>
                <p class="district-voice-quote" style="margin-top:0.35rem;">
                  Pilih tema atau langsung tarik satu kartu Oracle buat baca pesan singkatmu, <strong class="text-butter">${escapeHtml(visitorName)}</strong>.
                </p>
              </div>

              <div class="oracle-cat-rail" role="tablist" aria-label="Kategori pesan Oracle">
                <button type="button" class="oracle-cat-tab ${activeCategory === 'all' ? 'is-active' : ''}" data-ora-cat="all">
                  Semua
                </button>
                ${ORACLE_CATEGORIES.map(
                  (c) => `
                    <button type="button" class="oracle-cat-tab ${activeCategory === c.id ? 'is-active' : ''}" data-ora-cat="${c.id}">
                      ${escapeHtml(c.title)}
                    </button>
                  `
                ).join('')}
              </div>
            </div>

            <!-- Right: Interactive Supplied Oracle Card (28 -> 29) -->
            <div class="oracle-card-stage">
              <div class="mc-flip-scene oracle-card-wrap">
                <button
                  type="button"
                  class="mc-flip-card oracle-flip-btn ${isFlipped ? 'is-flipped' : ''}"
                  id="oracleCardBtn"
                  aria-label="${isFlipped && currentCard ? `Kartu Oracle: ${currentCard.title}` : 'Tarik satu kartu Oracle'}"
                >
                  <div class="mc-flip-face oracle-face">
                    <img class="oracle-face__art" src="${backUrl}" alt="Punggung kartu Oracle Midnight Carnival">
                  </div>
                  <div class="mc-flip-face mc-flip-face--back oracle-face oracle-face--front">
                    <img class="oracle-face__art" src="${frontUrl}" alt="Bingkai kartu Oracle">
                    ${
                      currentCard
                        ? `
                          <div class="oracle-face__cat">${escapeHtml(currentCard.title)}</div>
                          <div class="oracle-face__orn-box">
                            ${ornUrl ? `<img class="oracle-face__orn" src="${ornUrl}" alt="">` : ''}
                          </div>
                          <div class="oracle-face__msgbox oracle-face__msgbox--${getOracleDensityTier(currentCard)}">
                            <p class="oracle-face__text">${escapeHtml(currentCard.message)}</p>
                          </div>
                          <div class="oracle-face__visitor ${visitorName.length > 18 ? 'is-long' : ''}">Untuk ${escapeHtml(visitorName)}</div>
                          <div class="oracle-face__edition">MIDNIGHT CARNIVAL</div>
                        `
                        : ''
                    }
                  </div>
                </button>
              </div>

              <div class="oracle-actions">
                <button type="button" class="mc-btn mc-btn--gold" id="btnDrawOracle">
                  ${currentCard ? 'Tarik Kartu Baru' : 'Tarik Kartu Oracle'}
                </button>
              </div>

              ${
                currentCard && isFlipped
                  ? `
                    <div class="oracle-reflection anim-fade-up">
                      <h3 class="font-serif text-gold" style="font-size:var(--text-sm); font-weight:700; margin:0;">Catatan untuk ${escapeHtml(visitorName)}</h3>
                      <p class="oracle-reflection__body">
                        ${escapeHtml(currentCard.reflection)}
                      </p>
                    </div>
                  `
                  : `<p class="district-stage-note" style="text-align:center;">Ketuk kartu di atas untuk membuka pesanmu.</p>`
              }
            </div>
          </div>
        </div>
      </section>
    `;

    rootEl.querySelectorAll('[data-sfx-back]').forEach((a) => {
      a.addEventListener('click', () => audioManager.playSfx('ui-transition'));
    });

    rootEl.querySelectorAll('[data-ora-cat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeCategory = btn.dataset.oraCat;
        audioManager.playSfx('ui-click');
        render();
      });
    });

    const triggerDraw = () => {
      const next = drawOracleCard({ categoryId: activeCategory, excludeId: currentCard?.id });
      if (isFlipped) {
        // Flip closed briefly then reveal the fresh card
        isFlipped = false;
        audioManager.playSfx('tarot-draw');
        render();
        window.setTimeout(() => {
          currentCard = next;
          isFlipped = true;
          audioManager.playSfx('oracle-reveal', { duck: true });
          visitorState.recordOracleReading({
            id: next.id,
            title: next.title,
            category: next.categoryTitle,
            message: next.message,
            reflection: next.reflection || '',
            drawnAt: next.drawnAt,
          });
          render();
        }, 360);
      } else {
        currentCard = next;
        isFlipped = true;
        audioManager.playSfx('oracle-reveal', { duck: true });
        visitorState.recordOracleReading({
          id: next.id,
          title: next.title,
          category: next.categoryTitle,
          message: next.message,
          reflection: next.reflection || '',
          drawnAt: next.drawnAt,
        });
        render();
      }
    };

    rootEl.querySelector('#oracleCardBtn')?.addEventListener('click', triggerDraw);
    rootEl.querySelector('#btnDrawOracle')?.addEventListener('click', triggerDraw);
  }

  render();
}
