/**
 * MIDNIGHT CARNIVAL - Reusable Star Discovery Inspection Sheet & Modal
 * Renders a complete fictional star record (#001–#365) with constellation illustration,
 * observatory lore, discovery prompt, and real Canvas PNG Star Certificate export.
 */

import { getConstellationById } from '../../data/stars/constellations.js';
import { assetLoader } from '../core/asset-loader.js';
import { audioManager } from '../core/audio-manager.js';
import { modalManager } from '../core/modal-manager.js';
import { visitorState } from '../core/state.js';
import { escapeHtml } from '../core/utils.js';
import { getCalendarLabelForNumber } from './star-engine.js';

export function buildStarSpecimenMarkup(star, { visitorName, isNewDiscovery = false, compact = false } = {}) {
  const constellation = getConstellationById(star.constellationId);
  const artAssetId = star.number === 365 ? 'star_365th_master' : star.illustrationId;
  const artUrl = assetLoader.getUrl(artAssetId) || assetLoader.getUrl('star_365th_master');
  const calLabel = getCalendarLabelForNumber(star.number);

  return `
    <article class="star-specimen ${star.number === 365 ? 'star-specimen--365' : ''} ${compact ? 'star-specimen--compact' : ''}">
      <div class="star-specimen__hero">
        <div class="star-specimen__art-wrap" style="--star-glow:${star.colorHex};">
          ${artUrl ? `<img class="star-specimen__art" src="${artUrl}" alt="${escapeHtml(star.name)}">` : ''}
        </div>

        <div class="star-specimen__identity">
          <div class="star-specimen__index">
            <span class="font-mono">No. ${escapeHtml(star.id)}</span>
            <span class="star-specimen__sep" aria-hidden="true">/</span>
            <span>${escapeHtml(calLabel)}</span>
            ${isNewDiscovery ? '<span class="star-specimen__new">✦ Baru tercatat</span>' : ''}
          </div>

          <h2 class="star-specimen__name">${escapeHtml(star.name)}</h2>

          <p class="star-specimen__line">
            <span>${escapeHtml(star.classification)} di rasi ${escapeHtml(constellation.title)}</span>
            <span class="star-specimen__color">
              <i class="star-color-dot" style="background:${star.colorHex};"></i>${escapeHtml(star.colorName)}
            </span>
          </p>

          <blockquote class="star-specimen__message">
            “${escapeHtml(star.message)}”
          </blockquote>
        </div>
      </div>

      <div class="star-specimen__notes">
        <div class="star-specimen__note-block">
          <h3 class="star-specimen__note-lbl">Catatan Observatorium</h3>
          <p>${escapeHtml(star.funFact)}</p>
        </div>
        <div class="star-specimen__note-block">
          <h3 class="star-specimen__note-lbl">Pertanyaan untuk ${escapeHtml(visitorName || 'Kamu')}</h3>
          <p>${escapeHtml(star.discoveryPrompt)}</p>
        </div>
      </div>
    </article>
  `;
}

export function bindStarCertificateButton() {
  // Standalone Star Certificate PNG download removed; discovered stars are consolidated in MY MIDNIGHT CARNIVAL RECORD (PDF).
}

/**
 * Discovers the star in VisitorState (deduplicated, awards Star Gazer stamp)
 * and opens a crisp inspection modal.
 */
export function openStarDiscoveryModal(star, { onAfterDiscover } = {}) {
  if (!star) return;
  const visitorName = visitorState.getVisitorName();
  const { isNew } = visitorState.discoverStar(star.id);
  audioManager.playSfx('celestial-star');
  if (typeof onAfterDiscover === 'function') onAfterDiscover({ star, isNew });

  modalManager.open({
    eyebrow: '',
    title: star.name,
    bodyHtml: buildStarSpecimenMarkup(star, { visitorName, isNewDiscovery: isNew, compact: true }),
    onMount(backdropEl) {
      bindStarCertificateButton(backdropEl, star, visitorName);
    },
  });
}
