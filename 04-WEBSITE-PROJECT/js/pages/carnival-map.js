/**
 * MIDNIGHT CARNIVAL - Interactive Illustrated Grand Carnival Map (#/map)
 * - Desktop (> 720px): Landscape 3:2 illustrated map (`05_illustrated_carnival_map.webp`)
 * - Mobile (<= 720px): Dedicated vertical 9:16 portrait map (`05_illustrated_carnival_map_mobile.webp`)
 *   so visitors scroll naturally top-to-bottom on phones without horizontal panning.
 * - Uses ONLY the existing printed location ribbons on each artwork as clickable hotspots.
 */

import {
  MAP_CONFIG,
  MAP_LOCATIONS,
  MOBILE_MAP_CONFIG,
  MOBILE_MAP_LOCATIONS,
} from '../../data/map-locations.js';
import { assetLoader } from '../core/asset-loader.js';
import { audioManager } from '../core/audio-manager.js';
import { router } from '../core/router.js';
import { visitorState } from '../core/state.js';
import { escapeHtml, hasQueryFlag } from '../core/utils.js';

function buildHotspotsHtml(locations) {
  return locations
    .map(
      (loc) => `
        <button
          type="button"
          class="map-hotspot"
          data-hotspot-id="${escapeHtml(loc.id)}"
          data-destination="${escapeHtml(loc.destination)}"
          aria-label="${escapeHtml(loc.ariaLabel)}"
          title="${escapeHtml(loc.title)}"
          style="
            left: ${loc.left}%;
            top: ${loc.top}%;
            width: ${loc.width}%;
            height: ${loc.height}%;
          "
        >
          <span class="sr-only">${escapeHtml(loc.title)}</span>
        </button>
      `
    )
    .join('');
}

export function renderCarnivalMapPage(rootEl) {
  if (!visitorState.hasVisitorName()) {
    router.navigate('/admission', { replace: true });
    return;
  }

  const desktopMapUrl =
    assetLoader.getUrl(MAP_CONFIG.mapAssetId) ||
    './public/assets/scenes/05_illustrated_carnival_map.webp';
  const mobileMapUrl =
    assetLoader.getUrl(MOBILE_MAP_CONFIG.mapAssetId) ||
    './public/assets/scenes/05_illustrated_carnival_map_mobile.webp';

  const calibrating = hasQueryFlag('calibrate');
  const liveDesktopLocations = MAP_LOCATIONS.map((loc) => ({ ...loc }));
  const liveMobileLocations = MOBILE_MAP_LOCATIONS.map((loc) => ({ ...loc }));

  rootEl.innerHTML = `
    <section class="map-page">
      <div class="mc-container">
        <div class="map-top-note">
          <h1 class="map-top-note__title">Grand Carnival Map</h1>
          <p class="map-top-note__cue">Ketuk nama lokasi pada peta untuk masuk.</p>
        </div>

        <!-- Desktop 3:2 Landscape Map -->
        <div class="map-viewport-scroll map-view--desktop" id="mapScrollWrap">
          <div class="map-stage ${calibrating ? 'is-calibrating' : ''}" id="mapStage">
            <img
              class="map-stage__img"
              src="${desktopMapUrl}"
              width="${MAP_CONFIG.naturalWidth}"
              height="${MAP_CONFIG.naturalHeight}"
              alt="Peta ilustrasi Midnight Carnival dengan tujuh lokasi: Grand Entrance, Main Midway, Wishing Fountain, Grand Countdown Plaza, Fortune Square, Celestial Hill, dan Wonder Arcade"
            >
            <div class="map-overlay" role="navigation" aria-label="Lokasi pada Peta Midnight Carnival">
              ${buildHotspotsHtml(liveDesktopLocations)}
            </div>
          </div>
        </div>

        <!-- Mobile 9:16 Vertical Portrait Map (zero horizontal scrolling) -->
        <div class="map-view--mobile">
          <div class="map-stage map-stage--mobile ${calibrating ? 'is-calibrating' : ''}" id="mapStageMobile">
            <img
              class="map-stage__img"
              src="${mobileMapUrl}"
              width="${MOBILE_MAP_CONFIG.naturalWidth}"
              height="${MOBILE_MAP_CONFIG.naturalHeight}"
              alt="Peta vertikal Midnight Carnival dengan tujuh lokasi: Celestial Hill, Grand Countdown Plaza, Fortune Square, Wishing Fountain, Main Midway, Wonder Arcade, dan Grand Entrance"
            >
            <div class="map-overlay" role="navigation" aria-label="Lokasi pada Peta Vertikal Midnight Carnival">
              ${buildHotspotsHtml(liveMobileLocations)}
            </div>
          </div>
        </div>

        <p class="map-whisper-bar" id="mapWhisper" aria-live="polite">&nbsp;</p>

        ${
          calibrating
            ? `
              <div class="map-calibration-panel mc-stack" id="calibrationPanel">
                <strong class="text-turquoise">DEV CALIBRATION MODE (?calibrate=1)</strong>
                <div>Pilih nama lokasi, lalu klik sudut kiri-atas pita pada peta untuk menyesuaikan posisi (%):</div>
                <div class="mc-cluster" id="calButtons"></div>
                <pre id="calJsonOut" style="white-space:pre-wrap; color:var(--color-butter); margin:0;"></pre>
              </div>
            `
            : ''
        }
      </div>
    </section>
  `;

  const whisperEl = rootEl.querySelector('#mapWhisper');

  const setWhisper = (text) => {
    if (!whisperEl) return;
    whisperEl.textContent = text || '\u00A0';
  };

  const bindHotspots = (stageEl, locations) => {
    if (!stageEl) return;
    stageEl.querySelectorAll('.map-hotspot').forEach((btn) => {
      const loc = locations.find((l) => l.id === btn.dataset.hotspotId);
      if (!loc) return;

      btn.addEventListener('mouseenter', () => {
        setWhisper(`${loc.title}: ${loc.whisperNote}`);
        audioManager.playSfx('ui-hover', { minIntervalMs: 120 });
      });
      btn.addEventListener('mouseleave', () => setWhisper(''));
      btn.addEventListener('focus', () => setWhisper(`${loc.title}: ${loc.whisperNote}`));
      btn.addEventListener('blur', () => setWhisper(''));

      btn.addEventListener('click', (e) => {
        if (calibrating) {
          e.preventDefault();
          setWhisper(`${loc.title}: left=${loc.left}%, top=${loc.top}%, width=${loc.width}%, height=${loc.height}%`);
          return;
        }
        audioManager.playSfx('ui-transition');
        router.navigate(loc.destination);
      });
    });
  };

  bindHotspots(rootEl.querySelector('#mapStage'), liveDesktopLocations);
  bindHotspots(rootEl.querySelector('#mapStageMobile'), liveMobileLocations);

  if (calibrating) {
    const isMobile = window.matchMedia('(max-width: 720px)').matches;
    const mapStage = rootEl.querySelector(isMobile ? '#mapStageMobile' : '#mapStage');
    const activeLocs = isMobile ? liveMobileLocations : liveDesktopLocations;
    const calButtons = rootEl.querySelector('#calButtons');
    const calJsonOut = rootEl.querySelector('#calJsonOut');
    let selectedId = activeLocs[0].id;

    const refreshCal = () => {
      calButtons.innerHTML = activeLocs
        .map(
          (l) => `
            <button type="button" class="mc-btn ${l.id === selectedId ? 'mc-btn--turquoise' : 'mc-btn--ghost'}"
              data-cal-id="${l.id}" style="min-height:34px; padding:0.25rem 0.65rem; font-size:0.72rem;">
              ${escapeHtml(l.title)}
            </button>
          `
        )
        .join('');
      calButtons.querySelectorAll('[data-cal-id]').forEach((b) => {
        b.addEventListener('click', () => {
          selectedId = b.dataset.calId;
          refreshCal();
        });
      });
      calJsonOut.textContent = JSON.stringify(
        activeLocs.map(({ id, left, top, width, height }) => ({ id, left, top, width, height })),
        null,
        2
      );
    };

    mapStage?.addEventListener('click', (e) => {
      if (e.target.closest('.map-hotspot')) return;
      const rect = mapStage.getBoundingClientRect();
      const loc = activeLocs.find((l) => l.id === selectedId);
      if (!loc) return;
      loc.left = Number((((e.clientX - rect.left) / rect.width) * 100 - loc.width / 2).toFixed(2));
      loc.top = Number((((e.clientY - rect.top) / rect.height) * 100 - loc.height / 2).toFixed(2));
      const el = mapStage.querySelector(`[data-hotspot-id="${loc.id}"]`);
      if (el) {
        el.style.left = `${loc.left}%`;
        el.style.top = `${loc.top}%`;
      }
      refreshCal();
    });

    refreshCal();
  }
}
