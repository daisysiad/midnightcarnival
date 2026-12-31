/**
 * MIDNIGHT CARNIVAL - Oracle Corner Engine
 * Independent collectible oracle card system using supplied card back (28) & front template (29).
 * Single clear title hierarchy (card title in top banner, central ornament focal point,
 * airy message panel, visitor attribution) matching 1:1 between live screen and PNG export.
 */

import { ORACLE_CATEGORIES, ORACLE_MESSAGES } from '../../data/oracle/oracle-messages.js';
import {
  createHiResCanvas,
  ensureExportFonts,
  fitFontSize,
  safeLoadAsset,
  slugifyVisitor,
  triggerPngDownload,
  wrapLines,
} from '../keepsakes/export-utils.js';

export function drawOracleCard({ categoryId = 'all', excludeId = null } = {}) {
  let pool =
    categoryId === 'all'
      ? ORACLE_MESSAGES
      : ORACLE_MESSAGES.filter((m) => m.category === categoryId);

  if (pool.length > 1 && excludeId) {
    pool = pool.filter((m) => m.id !== excludeId);
  }

  const picked = pool[Math.floor(Math.random() * pool.length)];
  const cat = ORACLE_CATEGORIES.find((c) => c.id === picked.category) || ORACLE_CATEGORIES[0];

  return {
    ...picked,
    categoryTitle: cat.title,
    ornamentAssetId: cat.ornament,
    drawnAt: new Date().toISOString(),
  };
}

/**
 * Classifies an Oracle card's message density so typography scales gracefully
 * inside the painted parchment dotted panel without clipping or shrinking excessively.
 */
export function getOracleDensityTier(card) {
  const msgLen = String(card?.message || '').length;
  if (msgLen > 125) return 'compact';
  if (msgLen > 85) return 'balanced';
  return 'airy';
}

/**
 * Renders the collectible Oracle card onto 29_oracle_card_front_template.png (1259 x 2013)
 * with ONE unified title hierarchy (no competing category vs card titles).
 */
export async function renderOracleKeepsakeToCanvas(card, visitorName) {
  await ensureExportFonts();
  const frontImg = await safeLoadAsset('oracle_card_front_template');
  const ornImg = await safeLoadAsset(card?.ornamentAssetId || 'orn_vintage_lantern');

  const W = frontImg?.naturalWidth || 1259;
  const H = frontImg?.naturalHeight || 2013;
  const { canvas, ctx } = createHiResCanvas(W, H);

  ctx.clearRect(0, 0, W, H);
  if (frontImg) {
    ctx.drawImage(frontImg, 0, 0, W, H);
  }

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // Band 1: Top cream banner plaque (y = 0.0691..0.1172, cy = 0.0935) -> SINGLE PRIMARY CARD TITLE
  const primaryTitle = String(card?.title || 'MIDNIGHT ORACLE').trim().toUpperCase();
  fitFontSize(ctx, primaryTitle, W * 0.45, Math.round(W * 0.032), 20, '"Cinzel Decorative", "Playfair Display", Georgia, serif', '700');
  ctx.fillStyle = '#4A1427';
  ctx.fillText(primaryTitle, W * 0.5, H * 0.0935);

  // Band 2: Upper starburst oval medallion (cy = 0.3393) -> Generous Central Illustration Focal Point
  if (ornImg) {
    const maxOrnW = W * 0.37;
    const maxOrnH = H * 0.225;
    const sc = Math.min(maxOrnW / Math.max(1, ornImg.naturalWidth), maxOrnH / Math.max(1, ornImg.naturalHeight));
    const ow = Math.round(ornImg.naturalWidth * sc);
    const oh = Math.round(ornImg.naturalHeight * sc);
    ctx.drawImage(ornImg, Math.round((W - ow) / 2), Math.round(H * 0.3393 - oh / 2), ow, oh);
  }

  // Band 3: Main parchment panel strictly inside painted gold dotted border (y = 0.562..0.796)
  // Dedicated generously to the Oracle message alone (no competing second title!)
  const panelTop = H * 0.566;
  const panelBot = H * 0.792;
  const panelMaxW = W * 0.62;
  const panelMaxH = panelBot - panelTop;

  const tier = getOracleDensityTier(card);
  let bodySize = Math.round(W * (tier === 'compact' ? 0.034 : tier === 'balanced' ? 0.039 : 0.043));
  let msgLines = [];
  let bodyLineH = 0;

  const msgText = String(card?.message || '').trim() || 'Ambil napas sejenak, biarkan jawaban datang pelan.';
  for (let attempt = 0; attempt < 12; attempt += 1) {
    ctx.font = `500 ${bodySize}px "Playfair Display", Georgia, serif`;
    msgLines = wrapLines(ctx, msgText, panelMaxW);
    bodyLineH = Math.round(bodySize * 1.48);
    if (msgLines.length * bodyLineH <= panelMaxH || bodySize <= 28) break;
    bodySize -= 2;
  }

  const totalH = msgLines.length * bodyLineH;
  const startY = panelTop + (panelMaxH - totalH) / 2 + bodyLineH / 2;

  ctx.fillStyle = '#251B24';
  ctx.font = `500 ${bodySize}px "Playfair Display", Georgia, serif`;
  msgLines.forEach((ln, idx) => {
    ctx.fillText(ln, W * 0.5, startY + idx * bodyLineH);
  });

  // Band 4: Lower ornate bracket plaque (y = 0.8425..0.9076, cy = 0.875)
  const visitorLabel = `Untuk ${String(visitorName || 'Tamu Tengah Malam').trim()}`;
  fitFontSize(ctx, visitorLabel, W * 0.43, Math.round(W * 0.031), 20, '"Playfair Display", Georgia, serif', '700', 'italic');
  ctx.fillStyle = '#4A1427';
  ctx.fillText(visitorLabel, W * 0.5, H * 0.875);

  // Band 5: Bottom small blue-flanked crest plaque (cy = 0.957)
  ctx.fillStyle = '#641F38';
  ctx.font = `700 ${Math.round(W * 0.0175)}px "Playfair Display", Georgia, serif`;
  ctx.fillText('MIDNIGHT CARNIVAL', W * 0.5, H * 0.957);

  return canvas;
}

export async function downloadOracleKeepsakePng(card, visitorName) {
  const canvas = await renderOracleKeepsakeToCanvas(card, visitorName);
  triggerPngDownload(canvas, `midnight-carnival-oracle-${slugifyVisitor(visitorName)}.png`);
}
