/**
 * MIDNIGHT CARNIVAL - Fortune Square District Hub (#/district/fortune-square)
 * - Desktop (> 720px): Landscape 16:9 `09_fortune_square_building.webp`
 * - Mobile (<= 720px): Dedicated vertical 9:16 portrait `09_fortune_square_building_mobile.webp`
 *   matching the main Grand Carnival Map mobile experience (zero horizontal panning).
 * Uses ONLY the existing painted signboards/ribbons as direct clickable hotspots.
 */

import { assetLoader } from '../core/asset-loader.js';
import { audioManager } from '../core/audio-manager.js';
import { router } from '../core/router.js';
import { visitorState } from '../core/state.js';
import { escapeHtml } from '../core/utils.js';

const DESKTOP_FORTUNE_HOTSPOTS = Object.freeze([
  {
    id: 'oracle-corner',
    title: 'Oracle Corner',
    ariaLabel: 'Oracle Corner: Tarik satu kartu pesan singkat',
    destination: '/fortune/oracle',
    left: 15.77,
    top: 48.8,
    width: 11.86,
    height: 5.49,
    rotateDeg: 2.5,
  },
  {
    id: 'tarot-parlour',
    title: 'Tarot Parlour',
    ariaLabel: 'Tarot Parlour: Bacaan tarot bersama Reeveina Yemimavé',
    destination: '/fortune/tarot',
    left: 44.12,
    top: 48.17,
    width: 11.75,
    height: 5.06,
    rotateDeg: 0,
  },
  {
    id: 'fortune-machines',
    title: 'Fortune Machines',
    ariaLabel: 'Fortune Machines: Coba 14 mesin ramalan mekanik',
    destination: '/fortune/machines',
    left: 68.56,
    top: 42.47,
    width: 14.44,
    height: 5.7,
    rotateDeg: -4.5,
  },
]);

const MOBILE_FORTUNE_HOTSPOTS = Object.freeze([
  {
    id: 'tarot-parlour',
    title: 'Tarot Parlour',
    ariaLabel: 'Tarot Parlour: Bacaan tarot bersama Reeveina Yemimavé',
    destination: '/fortune/tarot',
    left: 38.6,
    top: 42.6,
    width: 22.8,
    height: 2.7,
    rotateDeg: 0,
  },
  {
    id: 'oracle-corner',
    title: 'Oracle Corner',
    ariaLabel: 'Oracle Corner: Tarik satu kartu pesan singkat',
    destination: '/fortune/oracle',
    left: 20.6,
    top: 65.4,
    width: 23.4,
    height: 2.7,
    rotateDeg: 0,
  },
  {
    id: 'fortune-machines',
    title: 'Fortune Machines',
    ariaLabel: 'Fortune Machines: Coba 14 mesin ramalan mekanik',
    destination: '/fortune/machines',
    left: 54.0,
    top: 82.2,
    width: 27.6,
    height: 2.7,
    rotateDeg: 0,
  },
]);

function buildHotspotsHtml(list) {
  return list
    .map(
      (spot) => `
        <button
          type="button"
          class="map-hotspot fortune-hotspot"
          data-spot-id="${escapeHtml(spot.id)}"
          data-destination="${escapeHtml(spot.destination)}"
          aria-label="${escapeHtml(spot.ariaLabel)}"
          title="${escapeHtml(spot.title)}"
          style="
            left: ${spot.left}%;
            top: ${spot.top}%;
            width: ${spot.width}%;
            height: ${spot.height}%;
            ${spot.rotateDeg ? `transform: rotate(${spot.rotateDeg}deg);` : ''}
          "
        >
          <span class="sr-only">${escapeHtml(spot.title)}</span>
        </button>
      `
    )
    .join('');
}

export function renderFortuneSquareHub(rootEl) {
  if (!visitorState.hasVisitorName()) {
    router.navigate('/admission', { replace: true });
    return;
  }

  visitorState.markDistrictVisited('fortune-square');

  const state = visitorState.getState();
  const tarotCount = state.fortune.tarotReadings.length;
  const oracleCount = state.fortune.oracleReadings.length;
  const machineUnique = new Set(state.fortune.machineResults.map((r) => r.machineId)).size;

  const whisperMap = {
    'oracle-corner': `Oracle Corner: Tarik satu kartu pesan singkat (${oracleCount > 0 ? `${oracleCount} kartu dibuka` : 'belum dibuka'}).`,
    'tarot-parlour': `Tarot Parlour: Duduk bersama Reeveina Yemimavé untuk bacaan 1, 3, 5, atau 7 kartu (${tarotCount > 0 ? `${tarotCount} bacaan` : 'belum dibuka'}).`,
    'fortune-machines': `Fortune Machines: 14 mesin ramalan mekanik edisi 2027 (${machineUnique}/14 mesin dicoba).`,
  };

  const desktopUrl =
    assetLoader.getUrl('scene_09_fortune_square_building') ||
    './public/assets/scenes/09_fortune_square_building.webp';
  const mobileUrl =
    assetLoader.getUrl('scene_09_fortune_square_building_mobile') ||
    './public/assets/scenes/09_fortune_square_building_mobile.webp';

  rootEl.innerHTML = `
    <section class="fortune-page">
      <div class="mc-container anim-fade-up">
        <div class="district-back-rail">
          <a href="#/map" class="mc-nav-link" data-sfx-nav>&larr; Kembali ke Peta Karnaval</a>
        </div>

        <div class="map-top-note">
          <h1 class="map-top-note__title">Fortune Square</h1>
          <p class="map-top-note__cue">Ketuk nama tenda pada peta untuk masuk.</p>
        </div>

        <!-- Desktop 16:9 Landscape Fortune Square -->
        <div class="map-viewport-scroll map-view--desktop" id="fortuneScrollWrap">
          <div class="fortune-map-stage">
            <img
              class="map-stage__img"
              src="${desktopUrl}"
              width="2638"
              height="1450"
              alt="Fortune Square dengan tiga ruang interaktif: Oracle Corner di kiri, Tarot Parlour di tengah, dan Fortune Machines di kanan"
              loading="eager"
            >
            <div class="map-overlay" role="navigation" aria-label="Tenda di Fortune Square">
              ${buildHotspotsHtml(DESKTOP_FORTUNE_HOTSPOTS)}
            </div>
          </div>
        </div>

        <!-- Mobile 9:16 Vertical Portrait Fortune Square (zero horizontal scrolling) -->
        <div class="map-view--mobile">
          <div class="map-stage map-stage--mobile">
            <img
              class="map-stage__img"
              src="${mobileUrl}"
              width="1512"
              height="2688"
              alt="Peta vertikal Fortune Square dengan tiga ruang interaktif: Tarot Parlour, Oracle Corner, dan Fortune Machines"
              loading="eager"
            >
            <div class="map-overlay" role="navigation" aria-label="Tenda di Fortune Square (tampilan ponsel)">
              ${buildHotspotsHtml(MOBILE_FORTUNE_HOTSPOTS)}
            </div>
          </div>
        </div>

        <p class="map-whisper-bar" id="fortuneWhisper" aria-live="polite">&nbsp;</p>
      </div>
    </section>
  `;

  const whisperEl = rootEl.querySelector('#fortuneWhisper');

  const setWhisper = (text) => {
    if (!whisperEl) return;
    whisperEl.textContent = text || '\u00A0';
  };

  rootEl.querySelectorAll('[data-sfx-nav]').forEach((a) => {
    a.addEventListener('click', () => audioManager.playSfx('ui-transition'));
  });

  rootEl.querySelectorAll('.fortune-hotspot').forEach((btn) => {
    const id = btn.dataset.spotId;
    const dest = btn.dataset.destination;
    const note = whisperMap[id] || '';

    btn.addEventListener('mouseenter', () => {
      setWhisper(note);
      audioManager.playSfx('ui-hover', { minIntervalMs: 120 });
    });
    btn.addEventListener('mouseleave', () => setWhisper(''));
    btn.addEventListener('focus', () => setWhisper(note));
    btn.addEventListener('blur', () => setWhisper(''));
    btn.addEventListener('click', () => {
      audioManager.playSfx('ui-transition');
      router.navigate(dest);
    });
  });
}
