/**
 * MIDNIGHT CARNIVAL - Celestial Hill Star Engine & Artwork-Aligned Certificate Exporter
 * Powers all 365-star search, discovery, deterministic personal carnival resonance,
 * cosmic messages, calendar day-of-year conversion, and Canvas PNG Star Certificates.
 */

import { CARNIVAL_CONSTELLATIONS, getConstellationById } from '../../data/stars/constellations.js';
import { getStarById, getStarByNumber, STARS_365 } from '../../data/stars/stars-365.js';
import {
  createHiResCanvas,
  drawCurvedText,
  drawOrnamentalRule,
  ensureExportFonts,
  fitFontSize,
  safeLoadAsset,
  slugifyVisitor,
  triggerPngDownload,
  wrapLines,
} from '../keepsakes/export-utils.js';

export function searchStars({ query = '', constellationId = 'all', classification = 'all', status = 'all', discoveredSet = new Set() } = {}) {
  const q = String(query || '').trim().toLowerCase();
  return STARS_365.filter((star) => {
    if (constellationId !== 'all' && star.constellationId !== constellationId) return false;
    if (classification !== 'all' && star.classification !== classification) return false;
    if (status === 'discovered' && !discoveredSet.has(star.id)) return false;
    if (status === 'undiscovered' && discoveredSet.has(star.id)) return false;
    if (q) {
      const hay = `${star.id} #${star.id} ${star.number} ${star.name} ${star.classification} ${star.constellationTitle} ${star.colorName} ${star.message}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

export function getAllClassifications() {
  return [...new Set(STARS_365.map((s) => s.classification))];
}

/**
 * Picks a random star, prioritizing undiscovered stars so every telescope sweep feels rewarding.
 */
export function pickRandomStar(discoveredList = [], excludeId = null) {
  const discoveredSet = new Set(discoveredList);
  const undiscovered = STARS_365.filter((s) => !discoveredSet.has(s.id) && s.id !== excludeId);
  const pool = undiscovered.length > 0 ? undiscovered : STARS_365.filter((s) => s.id !== excludeId);
  return pool[Math.floor(Math.random() * pool.length)] || STARS_365[0];
}

/**
 * Transparent, playful carnival hash mapping the visitor's name, ticket ID, and optional
 * chosen sky mood to one of the 365 fictional carnival stars.
 * Explicitly playful carnival resonance - never claims real astronomical destiny.
 */
export function computePersonalStar({ visitorName = '', ticketId = '', moodKey = 'tenang' } = {}) {
  const seed = `${String(visitorName).trim().toLowerCase()}|${String(ticketId).trim().toUpperCase()}|${moodKey}`;
  let hash = 2166136261;
  for (let i = 0; i < seed.length; i += 1) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const num = (Math.abs(hash) % 365) + 1;
  return getStarByNumber(num);
}

const DAYS_IN_MONTH_2026 = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

export function dayOfYearFromMonthDay(month, day) {
  const m = Math.max(1, Math.min(12, Number(month) || 1));
  const maxD = DAYS_IN_MONTH_2026[m - 1];
  const d = Math.max(1, Math.min(maxD, Number(day) || 1));
  let total = 0;
  for (let i = 0; i < m - 1; i += 1) {
    total += DAYS_IN_MONTH_2026[i];
  }
  return total + d;
}

export function getCalendarLabelForNumber(num) {
  const n = Math.max(1, Math.min(365, Number(num) || 1));
  const months = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
  let rem = n;
  for (let i = 0; i < 12; i += 1) {
    if (rem <= DAYS_IN_MONTH_2026[i]) {
      return `${rem} ${months[i]}`;
    }
    rem -= DAYS_IN_MONTH_2026[i];
  }
  return '31 Desember';
}

const COSMIC_INTROS = [
  'Satu catatan acak dari bintang koleksimu buat nemenin malam ini,',
  'Dari arsip 365 bintang, malam ini pesan ini muncul buat kamu,',
  'Ini satu pengingat kecil dari koleksi bintangmu,',
  'Pesan singkat dari langit malam buat kamu baca sebelum 2027,',
];

const COSMIC_CLOSINGS = [
  'Simpan aja buat pengingat ringan di awal 2027.',
  'Santai aja, nggak usah buru-buru.',
  'Semoga malam pergantian tahun ini terasa hangat buatmu.',
  'Bawa tenangnya sambil lanjut keliling lagi.',
];

export function composeCosmicMessage(visitorName, discoveredIds = [], excludeStarId = null) {
  let star = null;
  if (discoveredIds.length > 0) {
    const candidates = discoveredIds.filter((id) => id !== excludeStarId);
    const pickId = (candidates.length > 0 ? candidates : discoveredIds)[
      Math.floor(Math.random() * (candidates.length > 0 ? candidates.length : discoveredIds.length))
    ];
    star = getStarById(pickId);
  }
  if (!star) {
    star = pickRandomStar(discoveredIds, excludeStarId);
  }
  const intro = COSMIC_INTROS[Math.floor(Math.random() * COSMIC_INTROS.length)];
  const closing = COSMIC_CLOSINGS[Math.floor(Math.random() * COSMIC_CLOSINGS.length)];
  const constellation = getConstellationById(star.constellationId);
  return {
    star,
    constellation,
    salutation: `${intro} ${visitorName || 'Tamu Tengah Malam'}.`,
    body: star.message,
    closing,
    generatedAt: new Date().toISOString(),
  };
}

export function getConstellationProgress(constellationId, discoveredList = []) {
  const c = getConstellationById(constellationId);
  const set = new Set(discoveredList);
  const [lo, hi] = c.starRange;
  const total = hi - lo + 1;
  let found = 0;
  for (let n = lo; n <= hi; n += 1) {
    if (set.has(String(n).padStart(3, '0'))) found += 1;
  }
  return { found, total };
}

/**
 * Renders the collectible "MY 365TH STAR" Discovery Certificate onto HD
 * `frame_vintage_certificate.png` (exact native ratio 1353:1806).
 */
export async function renderStarCertificateToCanvas(star, visitorName) {
  await ensureExportFonts();
  const W = 1080;
  const H = 1442;
  const { canvas, ctx } = createHiResCanvas(W, H);

  ctx.fillStyle = '#F5ECD8';
  ctx.fillRect(0, 0, W, H);

  const frameImg = await safeLoadAsset('frame_vintage_certificate');
  if (frameImg) {
    ctx.drawImage(frameImg, 0, 0, W, H);
  }

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // 1. Top ornate rectangular plaque (exact measured y = 0.1966..0.2741, mid = 0.2353)
  ctx.fillStyle = '#4A1427';
  ctx.font = '700 40px "Cinzel Decorative", "Playfair Display", Georgia, serif';
  ctx.fillText('MY 365TH STAR', W * 0.5, H * 0.236);

  // 2. Curved scroll ribbon (exact measured y = 0.3544..0.3937, apex = 0.3740)
  ctx.fillStyle = '#641F38';
  ctx.font = '700 24px "Playfair Display", Georgia, serif';
  drawCurvedText(
    ctx,
    `STAR #${star.id}`,
    { x: W * 0.31, y: H * 0.393 },
    { x: W * 0.50, y: H * 0.354 },
    { x: W * 0.69, y: H * 0.393 },
    2.4
  );

  // 3. Star / Constellation artwork as visual centerpiece
  const starArtImg =
    (await safeLoadAsset(star.number === 365 ? 'star_365th_master' : star.illustrationId)) ||
    (await safeLoadAsset('star_365th_master'));

  const artCy = H * 0.464;
  const glow = ctx.createRadialGradient(W * 0.5, artCy, 14, W * 0.5, artCy, 136);
  glow.addColorStop(0, 'rgba(217, 166, 78, 0.22)');
  glow.addColorStop(1, 'rgba(217, 166, 78, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(W * 0.5, artCy, 136, 0, Math.PI * 2);
  ctx.fill();

  if (starArtImg) {
    const maxSz = 192;
    const sc = Math.min(maxSz / Math.max(1, starArtImg.naturalWidth), maxSz / Math.max(1, starArtImg.naturalHeight));
    const aw = Math.round(starArtImg.naturalWidth * sc);
    const ah = Math.round(starArtImg.naturalHeight * sc);
    ctx.drawImage(starArtImg, Math.round((W - aw) / 2), Math.round(artCy - ah / 2), aw, ah);
  }

  // 4. Original English Star Name (dominant typographic emphasis)
  fitFontSize(ctx, star.name, W * 0.66, 52, 28, '"Playfair Display", Georgia, serif', '700');
  ctx.fillStyle = '#202A50';
  ctx.fillText(star.name, W * 0.5, H * 0.556);

  // 5. Constellation & Classification (restrained italic serif, zero loud badges)
  ctx.fillStyle = '#641F38';
  ctx.font = 'italic 600 22px "Playfair Display", Georgia, serif';
  ctx.fillText(`${star.constellationTitle}, ${star.classification}`, W * 0.5, H * 0.590);

  drawOrnamentalRule(ctx, W * 0.5, H * 0.614, 140, 'rgba(100, 31, 56, 0.34)');

  // 6. Discovery Description (strictly clear ABOVE the painted bottom-right wax seal at y >= 0.692)
  ctx.fillStyle = '#2B1F27';
  const msgMaxW = W * 0.62;
  let msgPx = 21;
  ctx.font = `400 ${msgPx}px "Playfair Display", Georgia, serif`;
  let msgLines = wrapLines(ctx, star.message, msgMaxW);
  while (msgLines.length > 3 && msgPx > 16) {
    msgPx -= 1;
    ctx.font = `400 ${msgPx}px "Playfair Display", Georgia, serif`;
    msgLines = wrapLines(ctx, star.message, msgMaxW);
  }
  const msgLineH = Math.round(msgPx * 1.42);
  const msgStartY = H * 0.642;
  msgLines.slice(0, 3).forEach((ln, idx) => {
    ctx.fillText(ln, W * 0.5, msgStartY + idx * msgLineH);
  });

  // 7. Visitor Attribution strictly clear of BOTH bottom-left corner flourish (x<0.21) AND right wax seal (x>0.61)
  const safeVisitor = String(visitorName || 'Tamu Tengah Malam').trim();
  const attrX = W * 0.232;
  ctx.textAlign = 'left';

  ctx.fillStyle = '#7A545E';
  ctx.font = 'italic 600 18px "Playfair Display", Georgia, serif';
  ctx.fillText('Dicatat untuk', attrX, H * 0.742);

  fitFontSize(ctx, safeVisitor, W * 0.36, 29, 17, '"Playfair Display", Georgia, serif', '700');
  ctx.fillStyle = '#202A50';
  ctx.fillText(safeVisitor, attrX, H * 0.773);

  ctx.fillStyle = '#641F38';
  ctx.font = '600 16px "Playfair Display", Georgia, serif';
  ctx.fillText('Celestial Hill Observatory, 2026–2027', attrX, H * 0.803);

  // 8. Embossed seal number centered inside the painted gold wax seal (cx = 0.694, cy = 0.747)
  ctx.textAlign = 'center';
  ctx.fillStyle = '#4A1427';
  ctx.font = '700 24px Consolas, "Courier New", monospace';
  ctx.fillText(`#${star.id}`, W * 0.694, H * 0.747);

  return canvas;
}

export async function downloadStarCertificatePng(star, visitorName) {
  const canvas = await renderStarCertificateToCanvas(star, visitorName);
  triggerPngDownload(canvas, `midnight-carnival-star-${star.id}-${slugifyVisitor(visitorName)}.png`);
}

export { CARNIVAL_CONSTELLATIONS };
