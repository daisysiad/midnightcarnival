/**
 * MIDNIGHT CARNIVAL - Main Midway Hub (#/district/main-midway) & Game Alley (#/game-alley)
 * Clean two-step flow:
 * 1. Main Midway arrival scene (07_main_midway_building.webp) with interactive signboard/archway entry
 * 2. Game Alley interior (08_game_alley_interior.webp) with all 26 playable arcade games
 */

import { GAME_GROUPS, GAME_REGISTRY } from '../../data/games/game-registry.js';
import { assetLoader } from '../core/asset-loader.js';
import { audioManager } from '../core/audio-manager.js';
import { router } from '../core/router.js';
import { visitorState } from '../core/state.js';
import { escapeHtml } from '../core/utils.js';

export function renderMainMidwayHub(rootEl) {
  if (!visitorState.hasVisitorName()) {
    router.navigate('/admission', { replace: true });
    return;
  }

  visitorState.markDistrictVisited('main-midway');

  const exteriorUrl = assetLoader.getUrl('scene_07_main_midway_building');
  const mobileExteriorUrl =
    assetLoader.getUrl('scene_07_main_midway_building_mobile') ||
    './public/assets/scenes/07_main_midway_building_mobile.webp';

  rootEl.innerHTML = `
    <section class="alley-page">
      <div class="mc-container anim-fade-up">
        <div class="district-back-rail">
          <a href="#/map" class="mc-nav-link" data-sfx-nav>&larr; Kembali ke Peta Karnaval</a>
        </div>

        <div class="map-top-note">
          <h1 class="map-top-note__title">Main Midway</h1>
          <p class="map-top-note__cue">Ketuk papan Main Midway atau gerbang di tengah untuk masuk ke Game Alley.</p>
        </div>

        <!-- Desktop 16:9 Landscape Main Midway -->
        <div class="map-viewport-scroll map-view--desktop" id="midwayScrollWrap">
          <div class="midway-map-stage">
            <img
              class="midway-stage__img"
              src="${exteriorUrl}"
              width="2638"
              height="1449"
              style="width:100%; height:auto; display:block; user-select:none;"
              alt="Fasad Main Midway dengan papan nama dan gerbang masuk menuju Game Alley"
              loading="eager"
            >
            <div class="map-overlay" role="navigation" aria-label="Pintu masuk Game Alley di Main Midway">
              <button
                type="button"
                class="map-hotspot midway-hotspot"
                data-enter-alley
                aria-label="Masuk ke Game Alley lewat papan Main Midway"
                style="left: 30.2%; top: 38.63%; width: 22.27%; height: 13.3%;"
              >
                <span class="sr-only">Masuk ke Game Alley</span>
              </button>
              <button
                type="button"
                class="map-hotspot midway-hotspot midway-hotspot--arch"
                data-enter-alley
                aria-label="Masuk ke Game Alley lewat gerbang utama"
                style="left: 33.92%; top: 52.15%; width: 14.95%; height: 25.76%;"
              >
                <span class="sr-only">Masuk ke Game Alley</span>
              </button>
            </div>
          </div>
        </div>

        <!-- Mobile 9:16 Vertical Portrait Main Midway (zero horizontal scrolling) -->
        <div class="map-view--mobile">
          <div class="midway-map-stage midway-map-stage--mobile">
            <img
              class="midway-stage__img"
              src="${mobileExteriorUrl}"
              width="1512"
              height="2688"
              style="width:100%; height:auto; display:block; user-select:none;"
              alt="Fasad vertikal Main Midway dengan papan nama dan gerbang masuk menuju Game Alley"
              loading="eager"
            >
            <div class="map-overlay" role="navigation" aria-label="Pintu masuk Game Alley di Main Midway (tampilan ponsel)">
              <button
                type="button"
                class="map-hotspot midway-hotspot"
                data-enter-alley
                aria-label="Masuk ke Game Alley lewat papan Main Midway"
                style="left: 28.5%; top: 44.5%; width: 36.0%; height: 8.7%;"
              >
                <span class="sr-only">Masuk ke Game Alley</span>
              </button>
              <button
                type="button"
                class="map-hotspot midway-hotspot midway-hotspot--arch"
                data-enter-alley
                aria-label="Masuk ke Game Alley lewat gerbang utama"
                style="left: 34.5%; top: 53.5%; width: 24.0%; height: 17.5%;"
              >
                <span class="sr-only">Masuk ke Game Alley</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  `;

  const scrollWrap = rootEl.querySelector('#midwayScrollWrap');
  if (scrollWrap && scrollWrap.scrollWidth > scrollWrap.clientWidth) {
    scrollWrap.scrollLeft = Math.round((scrollWrap.scrollWidth - scrollWrap.clientWidth) / 2);
  }

  rootEl.querySelectorAll('[data-sfx-nav]').forEach((a) => {
    a.addEventListener('click', () => audioManager.playSfx('ui-transition'));
  });

  rootEl.querySelectorAll('[data-enter-alley]').forEach((btn) => {
    btn.addEventListener('mouseenter', () => {
      audioManager.playSfx('ui-hover', { minIntervalMs: 120 });
    });
    btn.addEventListener('click', () => {
      audioManager.playSfx('ui-transition');
      router.navigate('/game-alley');
    });
  });
}

export function renderGameAlleyPage(rootEl) {
  if (!visitorState.hasVisitorName()) {
    router.navigate('/admission', { replace: true });
    return;
  }

  visitorState.markDistrictVisited('main-midway');

  const state = visitorState.getState();
  const attempted = state.progress.attemptedGames || [];
  const scores = state.progress.gameScores || {};
  const interiorUrl = assetLoader.getUrl('scene_08_game_alley_interior');
  const alleyEmblemUrl = assetLoader.getUrl('prize_badge_01');

  let activeFilter = 'all';

  function renderBooths() {
    const host = rootEl.querySelector('#alleyWingsHost');
    if (!host) return;

    const groupsToShow =
      activeFilter === 'all' ? GAME_GROUPS : GAME_GROUPS.filter((g) => g.id === activeFilter);

    host.innerHTML = groupsToShow
      .map((grp) => {
        const games = GAME_REGISTRY.filter((g) => g.group === grp.id);
        return `
          <section class="alley-wing" style="--wing-accent:${grp.accent};">
            <header class="alley-wing__header">
              <h2 class="alley-wing__title">${escapeHtml(grp.label)}</h2>
            </header>
            <div class="alley-booth-list">
              ${games
                .map((g) => {
                  const iconUrl = assetLoader.getUrl(g.iconAssetId);
                  const played = attempted.includes(g.id);
                  const rec = scores[g.id];
                  return `
                    <a href="#/game/${escapeHtml(g.id)}" class="alley-booth-row" data-booth-link="${escapeHtml(g.id)}">
                      <img class="alley-booth-row__icon" src="${iconUrl}" alt="" loading="lazy">
                      <div>
                        <div class="alley-booth-row__num">#${escapeHtml(g.number)}</div>
                        <div class="alley-booth-row__name">${escapeHtml(g.title)}</div>
                      </div>
                      <div class="alley-booth-row__status">
                        ${
                          rec?.bestLabel
                            ? `<span class="text-turquoise">&#10003;</span><br>${escapeHtml(rec.bestLabel)}`
                            : played
                              ? `<span class="text-turquoise">&#10003; Dicoba</span>`
                              : `Main &rarr;`
                        }
                      </div>
                    </a>
                  `;
                })
                .join('')}
            </div>
          </section>
        `;
      })
      .join('');

    host.querySelectorAll('[data-booth-link]').forEach((a) => {
      a.addEventListener('click', () => audioManager.playSfx('ui-transition'));
    });
  }

  rootEl.innerHTML = `
    <section class="alley-page">
      <div class="mc-container mc-stack mc-stack--lg anim-fade-up">
        <div class="district-back-rail">
          <a href="#/district/main-midway" class="mc-nav-link" id="alleyBackMidway">&larr; Kembali ke Main Midway</a>
        </div>

        <div class="alley-hero-grid alley-hero-grid--single">
          <div class="mc-scene-frame mc-scene-frame--fullbleed">
            <img src="${interiorUrl}" alt="Interior Game Alley dengan deretan permainan karnaval" loading="eager">
          </div>
          <div class="mc-stack" style="gap:0.75rem;">
            <div class="hero-emblem-row">
              ${alleyEmblemUrl ? `<img class="hero-emblem-icon" src="${alleyEmblemUrl}" alt="Emblem tenda karnaval Game Alley">` : ''}
              <h1 class="district-lead-title">Game Alley</h1>
            </div>
            <p class="district-voice-quote">
              Ada 26 mini-game yang bisa kamu mainin di sini. Sekali coba main, stempel
              <strong>Game Explorer</strong> langsung masuk ke paspormu.
            </p>
            <p class="alley-progress-line">${attempted.length} / ${GAME_REGISTRY.length} LOKET DICOBA</p>
          </div>
        </div>

        <div class="alley-filter-rail" role="tablist" aria-label="Filter kategori permainan">
          <button type="button" class="alley-filter-tab is-active" data-filter="all">Semua (${GAME_REGISTRY.length})</button>
          ${GAME_GROUPS.map(
            (g) => `<button type="button" class="alley-filter-tab" data-filter="${g.id}">${escapeHtml(g.label)}</button>`
          ).join('')}
        </div>

        <div id="alleyWingsHost" class="mc-stack mc-stack--lg"></div>
      </div>
    </section>
  `;

  rootEl.querySelector('#alleyBackMidway')?.addEventListener('click', () => audioManager.playSfx('ui-transition'));

  rootEl.querySelectorAll('[data-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeFilter = btn.dataset.filter;
      rootEl.querySelectorAll('[data-filter]').forEach((b) => b.classList.toggle('is-active', b === btn));
      audioManager.playSfx('ui-click');
      renderBooths();
    });
  });

  renderBooths();
}
