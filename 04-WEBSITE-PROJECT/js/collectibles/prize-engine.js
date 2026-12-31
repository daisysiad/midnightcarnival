/**
 * MIDNIGHT CARNIVAL - Prize Corner Unlock Evaluator & Digital Souvenir PNG Exporters
 * Evaluates real visitor progress rules honestly (no fake downloads for locked items)
 * and renders artwork-aligned PNG downloads via HTML Canvas.
 */

import { PRIZE_CATALOG, VISITOR_TITLES } from '../../data/collectibles/prize-catalog.js';
import { parseTicketSerial } from '../components/ticket.js';
import { assetLoader } from '../core/asset-loader.js';
import { loadImage } from '../core/utils.js';
import {
  drawOrnamentalRule,
  ensureExportFonts,
} from '../keepsakes/export-utils.js';

export function checkUnlockRule(rule, state) {
  if (!rule || rule.type === 'always') return true;
  const prog = state?.progress || {};
  const fort = state?.fortune || {};
  const cel = state?.celestial || {};

  switch (rule.type) {
    case 'gamesAttempted':
      return (prog.attemptedGames?.length || 0) >= (rule.min || 1);
    case 'gamesCompleted':
      return (prog.completedGames?.length || 0) >= (rule.min || 1);
    case 'fortuneAny':
      return (
        (fort.tarotReadings?.length || 0) +
        (fort.oracleReadings?.length || 0) +
        (fort.machineResults?.length || 0)
      ) >= (rule.min || 1);
    case 'fortuneTotal':
      return (
        (fort.tarotReadings?.length || 0) +
        (fort.oracleReadings?.length || 0) +
        (fort.machineResults?.length || 0)
      ) >= (rule.min || 1);
    case 'tarotCount':
      return (fort.tarotReadings?.length || 0) >= (rule.min || 1);
    case 'starsDiscovered':
      return (cel.discoveredStars?.length || 0) >= (rule.min || 1);
    case 'gamesOrStars':
      return ((prog.attemptedGames?.length || 0) + (cel.discoveredStars?.length || 0)) >= (rule.min || 1);
    case 'constellationsOrSecrets':
      return ((cel.discoveredConstellations?.length || 0) + (prog.hiddenSecrets?.length || 0)) >= (rule.min || 1);
    case 'stampsEarned':
      return (prog.stamps?.length || 0) >= (rule.min || 1);
    case 'visitedDistrict':
      return (prog.visitedDistricts || []).includes(rule.districtId);
    case 'districtsVisited':
      return (prog.visitedDistricts?.length || 0) >= (rule.min || 1);
    case 'tokenClaim':
      return false;
    default:
      return false;
  }
}

export function evaluatePrizeStatus(item, state) {
  const ownedList = state?.collectibles?.owned || [];
  const tokens = state?.collectibles?.tokens || 0;
  const isOwned = ownedList.includes(item.id);
  const milestoneMet = checkUnlockRule(item.rule, state) || (item.altRule ? checkUnlockRule(item.altRule, state) : false);
  const isTokenItem = item.rule?.type === 'tokenClaim';

  if (isOwned || milestoneMet) {
    return {
      unlocked: true,
      owned: isOwned || milestoneMet,
      canClaimWithTokens: false,
      needsTokens: false,
      tokenCost: item.tokenCost || 0,
      statusLabel: isOwned ? 'Dimiliki' : 'Terbuka',
    };
  }

  if (isTokenItem) {
    const cost = item.tokenCost || 1;
    return {
      unlocked: false,
      owned: false,
      canClaimWithTokens: tokens >= cost,
      needsTokens: true,
      tokenCost: cost,
      statusLabel: `${cost} Koin`,
    };
  }

  return {
    unlocked: false,
    owned: false,
    canClaimWithTokens: false,
    needsTokens: false,
    tokenCost: 0,
    statusLabel: 'Terkunci',
  };
}

export function getUnlockedTitles(state) {
  return VISITOR_TITLES.map((t) => ({
    ...t,
    unlocked: checkUnlockRule(t.rule, state),
  }));
}

export function getPrizeSummaryCounts(state) {
  let unlocked = 0;
  PRIZE_CATALOG.forEach((item) => {
    if (evaluatePrizeStatus(item, state).unlocked) unlocked += 1;
  });
  return { unlocked, total: PRIZE_CATALOG.length };
}

function triggerCanvasDownload(canvas, filename) {
  const link = document.createElement('a');
  link.download = filename;
  link.href = canvas.toDataURL('image/png');
  link.click();
}

function wrapLines(ctx, text, maxW) {
  const words = String(text || '').split(/\s+/);
  const lines = [];
  let line = '';
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxW && line) {
      lines.push(line);
      line = w;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function evalQuad(p0, p1, p2, t) {
  const mt = 1 - t;
  const x = mt * mt * p0.x + 2 * mt * t * p1.x + t * t * p2.x;
  const y = mt * mt * p0.y + 2 * mt * t * p1.y + t * t * p2.y;
  const dx = 2 * mt * (p1.x - p0.x) + 2 * t * (p2.x - p1.x);
  const dy = 2 * mt * (p1.y - p0.y) + 2 * t * (p2.y - p1.y);
  return { x, y, angle: Math.atan2(dy, dx) };
}

function drawCurvedText(ctx, text, p0, p1, p2, spacing = 1.6) {
  const steps = 160;
  const lut = [{ t: 0, s: 0, ...evalQuad(p0, p1, p2, 0) }];
  let totalLen = 0;
  for (let i = 1; i <= steps; i += 1) {
    const t = i / steps;
    const pt = evalQuad(p0, p1, p2, t);
    totalLen += Math.hypot(pt.x - lut[i - 1].x, pt.y - lut[i - 1].y);
    lut.push({ t, s: totalLen, ...pt });
  }
  const atDist = (d) => {
    const c = Math.max(0, Math.min(totalLen, d));
    for (let i = 1; i < lut.length; i += 1) {
      if (lut[i].s >= c) {
        const a = lut[i - 1];
        const b = lut[i];
        const f = (c - a.s) / Math.max(1e-5, b.s - a.s);
        return { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f, angle: a.angle + (b.angle - a.angle) * f };
      }
    }
    return lut[lut.length - 1];
  };
  const chars = [...text];
  const widths = chars.map((ch) => ctx.measureText(ch).width);
  const textW = widths.reduce((a, b) => a + b, 0) + spacing * Math.max(0, chars.length - 1);
  let cursor = (totalLen - textW) / 2;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  chars.forEach((ch, idx) => {
    const w = widths[idx];
    const pt = atDist(cursor + w / 2);
    ctx.save();
    ctx.translate(pt.x, pt.y);
    ctx.rotate(pt.angle);
    ctx.fillText(ch, 0, 0);
    ctx.restore();
    cursor += w + spacing;
  });
}

function fitFontSize(ctx, text, maxW, startSize, minSize, family, weight = '700', style = '') {
  let sz = startSize;
  const prefix = `${style ? `${style} ` : ''}${weight}`;
  ctx.font = `${prefix} ${sz}px ${family}`;
  while (ctx.measureText(text).width > maxW && sz > minSize) {
    sz -= 2;
    ctx.font = `${prefix} ${sz}px ${family}`;
  }
  return sz;
}

/**
 * 1. Transparent Die-Cut Sticker PNG Download
 */
export async function downloadStickerPng(item) {
  const url = assetLoader.getUrl(item.assetId);
  const img = await loadImage(url);
  const scale = 3;
  const pad = 24;
  const canvas = document.createElement('canvas');
  canvas.width = img.naturalWidth * scale + pad * 2;
  canvas.height = img.naturalHeight * scale + pad * 2;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(img, pad, pad, img.naturalWidth * scale, img.naturalHeight * scale);
  triggerCanvasDownload(canvas, `midnight-carnival-${item.id}.png`);
}

/**
 * 2. Desktop (1920x1080) or Mobile (1080x1920) Illustrated Wallpaper PNG Download
 */
export async function downloadWallpaperPng(item, visitorName) {
  const url = assetLoader.getUrl(item.assetId);
  const img = await loadImage(url);
  const isMobile = item.wallpaperOrientation === 'mobile';
  const W = isMobile ? 1080 : 1920;
  const H = isMobile ? 1920 : 1080;

  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  // Deep starry backdrop
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#141B38');
  bg.addColorStop(0.55, '#202A50');
  bg.addColorStop(1, '#3B1427');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  if (isMobile) {
    // Frame the full artwork cleanly inside upper-middle portrait canvas without cropping it
    const margin = 56;
    const availW = W - margin * 2;
    const drawH = Math.round((img.naturalHeight / img.naturalWidth) * availW);
    const drawY = Math.round((H - drawH) * 0.44);

    ctx.strokeStyle = '#D9A64E';
    ctx.lineWidth = 4;
    ctx.strokeRect(36, 36, W - 72, H - 72);

    ctx.drawImage(img, margin, drawY, availW, drawH);
    ctx.strokeStyle = '#F1DCA8';
    ctx.lineWidth = 3;
    ctx.strokeRect(margin, drawY, availW, drawH);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#F1DCA8';
    ctx.font = '700 44px "Cinzel Decorative", "Playfair Display", Georgia, serif';
    ctx.fillText('MIDNIGHT CARNIVAL', W / 2, drawY - 110);

    ctx.fillStyle = '#D9A64E';
    ctx.font = '600 22px "Playfair Display", Georgia, serif';
    ctx.fillText("NEW YEAR'S EVE 2026–2027", W / 2, drawY - 56);

    ctx.fillStyle = 'rgba(245, 234, 215, 0.85)';
    ctx.font = 'italic 600 24px "Playfair Display", Georgia, serif';
    ctx.fillText(`Kenangan Malam untuk ${visitorName || 'Tamu Tengah Malam'}`, W / 2, drawY + drawH + 92);
  } else {
    // Cover-free crisp wide framing for desktop wallpaper
    const scale = Math.max(W / img.naturalWidth, H / img.naturalHeight);
    const dw = Math.round(img.naturalWidth * scale);
    const dh = Math.round(img.naturalHeight * scale);
    ctx.drawImage(img, Math.round((W - dw) / 2), Math.round((H - dh) / 2), dw, dh);

    // Subtle champagne frame + discreet bottom-right archival mark
    ctx.strokeStyle = 'rgba(217, 166, 78, 0.65)';
    ctx.lineWidth = 4;
    ctx.strokeRect(24, 24, W - 48, H - 48);

    ctx.fillStyle = 'rgba(18, 24, 48, 0.72)';
    ctx.fillRect(W - 430, H - 82, 390, 44);
    ctx.strokeStyle = 'rgba(217, 166, 78, 0.7)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(W - 430, H - 82, 390, 44);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#F1DCA8';
    ctx.font = '700 18px "Playfair Display", Georgia, serif';
    ctx.fillText('MIDNIGHT CARNIVAL · 2026–2027', W - 235, H - 60);
  }

  triggerCanvasDownload(canvas, `midnight-carnival-${item.id}.png`);
}

/**
 * 3. Personalized Artwork-Aligned Souvenir Frames (Sheet 33: portrait, landscape, certificate, square)
 */
export async function renderFramedSouvenirToCanvas(item, state) {
  await ensureExportFonts();
  const frameUrl = assetLoader.getUrl(item.assetId);
  const frameImg = await loadImage(frameUrl);
  const starUrl = assetLoader.getUrl('star_365th_master');
  let starImg = null;
  try {
    if (starUrl) starImg = await loadImage(starUrl);
  } catch {
    starImg = null;
  }

  const name = state?.profile?.name || 'Tamu Tengah Malam';
  const title = state?.profile?.activeTitle || 'Tamu Gerbang Malam';
  const ticketFull = parseTicketSerial(state?.profile?.ticketId).full;
  const gamesCount = state?.progress?.attemptedGames?.length || 0;
  const starsCount = state?.celestial?.discoveredStars?.length || 0;
  const stampsCount = state?.progress?.stamps?.length || 0;

  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  if (item.frameType === 'portrait-tall') {
    // Visitor Keepsake - Vintage Commemorative Attendance Certificate (exact native ratio 1233:1812)
    const W = 1020;
    const H = 1500;
    canvas.width = W;
    canvas.height = H;
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(frameImg, 0, 0, W, H);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    // Top painted cream plaque (exact measured center y = 0.1054)
    ctx.fillStyle = '#4A1427';
    ctx.font = '700 26px "Cinzel Decorative", "Playfair Display", Georgia, serif';
    ctx.fillText('MIDNIGHT CARNIVAL', W * 0.5, H * 0.1055);

    // Center star emblem with subtle warm halo
    const emblemCy = H * 0.258;
    const rad = ctx.createRadialGradient(W * 0.5, emblemCy, 16, W * 0.5, emblemCy, 145);
    rad.addColorStop(0, 'rgba(217, 166, 78, 0.22)');
    rad.addColorStop(1, 'rgba(217, 166, 78, 0)');
    ctx.fillStyle = rad;
    ctx.beginPath();
    ctx.arc(W * 0.5, emblemCy, 145, 0, Math.PI * 2);
    ctx.fill();

    if (starImg) {
      ctx.drawImage(starImg, Math.round(W * 0.5 - 110), Math.round(emblemCy - 110), 220, 220);
    }

    // Commemorative declaration (replaces cold stats header)
    ctx.fillStyle = '#7A545E';
    ctx.font = 'italic 600 22px "Playfair Display", Georgia, serif';
    ctx.fillText('Sertifikat Kehadiran Malam Tahun Baru', W * 0.5, H * 0.382);

    // Visitor Name as commanding centerpiece
    fitFontSize(ctx, name, W * 0.66, 60, 28, '"Playfair Display", Georgia, serif');
    ctx.fillStyle = '#202A50';
    ctx.fillText(name, W * 0.5, H * 0.448);

    // Visitor Title with distinct typographic treatment
    fitFontSize(ctx, title, W * 0.6, 28, 19, '"Playfair Display", Georgia, serif', '600', 'italic');
    ctx.fillStyle = '#641F38';
    ctx.fillText(title, W * 0.5, H * 0.506);

    drawOrnamentalRule(ctx, W * 0.5, H * 0.556, 190, 'rgba(100, 31, 56, 0.35)');

    // Typeset commemorative prose integrating real progress naturally (NO dashboard stats!)
    const parts = [];
    if (gamesCount > 0) parts.push(`mencoba ${gamesCount} permainan di Game Alley`);
    if (starsCount > 0) parts.push(`mencatat ${starsCount} bintang di Celestial Hill`);
    if (stampsCount > 0) parts.push(`mengumpulkan ${stampsCount} dari 7 cap Carnival Passport`);

    let prose =
      'Tercatat resmi sebagai tamu malam pergantian tahun di Midnight Carnival edisi 2026–2027.';
    if (parts.length === 1) {
      prose = `Hadir merayakan malam pergantian tahun di Midnight Carnival dengan ${parts[0]}.`;
    } else if (parts.length === 2) {
      prose = `Hadir merayakan malam pergantian tahun di Midnight Carnival dengan ${parts[0]} serta ${parts[1]}.`;
    } else if (parts.length >= 3) {
      prose = `Hadir merayakan malam pergantian tahun di Midnight Carnival. Sepanjang malam ini telah ${parts[0]}, ${parts[1]}, serta ${parts[2]}.`;
    }

    ctx.fillStyle = '#2B1F27';
    ctx.font = '400 24px "Playfair Display", Georgia, serif';
    const proseLines = wrapLines(ctx, prose, W * 0.64);
    const proseStartY = H * 0.625;
    proseLines.slice(0, 5).forEach((ln, i) => {
      ctx.fillText(ln, W * 0.5, proseStartY + i * 38);
    });

    // Archival date & edition line
    ctx.fillStyle = '#641F38';
    ctx.font = 'italic 600 20px "Playfair Display", Georgia, serif';
    ctx.fillText('31 Desember 2026   Edisi 2026–2027', W * 0.5, H * 0.798);

    // Bottom painted cream nameplate plaque (exact measured center y = 0.8907)
    ctx.fillStyle = '#4A1427';
    ctx.font = '700 22px Consolas, "Courier New", monospace';
    ctx.fillText(ticketFull, W * 0.5, H * 0.891);
  } else if (item.frameType === 'landscape-postcard') {
    const W = 1180;
    const H = 818;
    canvas.width = W;
    canvas.height = H;
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(frameImg, 0, 0, W, H);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    ctx.fillStyle = '#641F38';
    ctx.font = '700 20px "Playfair Display", Georgia, serif';
    ctx.fillText("MIDNIGHT CARNIVAL   NEW YEAR'S EVE 2026–2027", W * 0.5, H * 0.245);

    fitFontSize(ctx, name, W * 0.68, 58, 30, '"Playfair Display", Georgia, serif');
    ctx.fillStyle = '#202A50';
    ctx.fillText(name, W * 0.5, H * 0.385);

    ctx.fillStyle = '#641F38';
    ctx.font = 'italic 700 26px "Playfair Display", Georgia, serif';
    ctx.fillText(title, W * 0.5, H * 0.468);

    drawOrnamentalRule(ctx, W * 0.5, H * 0.53, 180, 'rgba(100, 31, 56, 0.3)');

    ctx.fillStyle = '#2E1F27';
    ctx.font = '400 22px "Playfair Display", Georgia, serif';
    const summary = `Kenangan malam pergantian tahun dengan ${gamesCount} permainan dicoba, ${starsCount} bintang dicatat, serta ${stampsCount} cap paspor.`;
    wrapLines(ctx, summary, W * 0.64).forEach((ln, idx) => {
      ctx.fillText(ln, W * 0.5, H * 0.605 + idx * 34);
    });

    ctx.fillStyle = '#641F38';
    ctx.font = '700 20px Consolas, "Courier New", monospace';
    ctx.fillText(`${ticketFull}   31 DECEMBER 2026`, W * 0.5, H * 0.785);
  } else if (item.frameType === 'explorer-certificate') {
    const W = 1080;
    const H = 1442;
    canvas.width = W;
    canvas.height = H;
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(frameImg, 0, 0, W, H);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    ctx.fillStyle = '#4A1427';
    ctx.font = '700 32px "Cinzel Decorative", "Playfair Display", Georgia, serif';
    ctx.fillText('EXPLORER CERTIFICATE', W * 0.5, H * 0.236);

    ctx.fillStyle = '#641F38';
    ctx.font = '700 20px "Playfair Display", Georgia, serif';
    drawCurvedText(
      ctx,
      'MIDNIGHT CARNIVAL 2026–2027',
      { x: W * 0.31, y: H * 0.393 },
      { x: W * 0.50, y: H * 0.354 },
      { x: W * 0.69, y: H * 0.393 },
      1.8
    );

    ctx.fillStyle = '#7A545E';
    ctx.font = 'italic 600 20px "Playfair Display", Georgia, serif';
    ctx.fillText('Diberikan kepada', W * 0.5, H * 0.468);

    fitFontSize(ctx, name, W * 0.64, 52, 26, '"Playfair Display", Georgia, serif');
    ctx.fillStyle = '#202A50';
    ctx.fillText(name, W * 0.5, H * 0.525);

    ctx.fillStyle = '#641F38';
    ctx.font = 'italic 700 26px "Playfair Display", Georgia, serif';
    ctx.fillText(title, W * 0.5, H * 0.578);

    ctx.fillStyle = '#2E1F27';
    ctx.font = '400 22px "Playfair Display", Georgia, serif';
    const certText = `Telah menjelajahi Midnight Carnival dengan ${stampsCount} cap paspor, ${gamesCount} permainan arkade, serta ${starsCount} catatan bintang.`;
    wrapLines(ctx, certText, W * 0.62).forEach((ln, idx) => {
      ctx.fillText(ln, W * 0.5, H * 0.645 + idx * 32);
    });

    ctx.textAlign = 'left';
    ctx.fillStyle = '#641F38';
    ctx.font = '700 18px Consolas, "Courier New", monospace';
    ctx.fillText(ticketFull, W * 0.172, H * 0.785);
    ctx.fillStyle = '#5D444C';
    ctx.font = '600 17px "Playfair Display", Georgia, serif';
    ctx.fillText('Wonder Arcade, Prize Corner', W * 0.172, H * 0.816);
    ctx.fillText('31 Desember 2026', W * 0.172, H * 0.842);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#4A1427';
    ctx.font = '700 26px Consolas, "Courier New", monospace';
    ctx.fillText('2027', W * 0.694, H * 0.747);
  } else {
    const W = 960;
    const H = 972;
    canvas.width = W;
    canvas.height = H;
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(frameImg, 0, 0, W, H);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    if (starImg) {
      ctx.drawImage(starImg, W * 0.5 - 92, H * 0.21, 184, 184);
    }

    ctx.fillStyle = '#641F38';
    ctx.font = '700 18px "Playfair Display", Georgia, serif';
    ctx.fillText('MIDNIGHT CARNIVAL COLLECTOR', W * 0.5, H * 0.45);

    fitFontSize(ctx, name, W * 0.58, 48, 24, '"Playfair Display", Georgia, serif');
    ctx.fillStyle = '#202A50';
    ctx.fillText(name, W * 0.5, H * 0.535);

    ctx.fillStyle = '#641F38';
    ctx.font = 'italic 700 24px "Playfair Display", Georgia, serif';
    ctx.fillText(title, W * 0.5, H * 0.605);

    ctx.fillStyle = '#2E1F27';
    ctx.font = '600 18px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(`${stampsCount} Cap Paspor   ${gamesCount} Game   ${starsCount} Bintang`, W * 0.5, H * 0.685);

    ctx.fillStyle = '#641F38';
    ctx.font = '700 18px Consolas, "Courier New", monospace';
    ctx.fillText(`${ticketFull}   2026–2027`, W * 0.5, H * 0.755);
  }

  return canvas;
}

export async function downloadFramedSouvenirPng(item, state) {
  const canvas = await renderFramedSouvenirToCanvas(item, state);
  const name = state?.profile?.name || 'Tamu Tengah Malam';
  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'visitor';
  triggerCanvasDownload(canvas, `midnight-carnival-${item.frameType}-${slug}.png`);
}

/**
 * 4. Collectible Showcase Card PNG (for unlocked Badges, Medals, Ribbons, Tokens, Memorabilia)
 */
export async function downloadCollectibleCardPng(item, visitorName) {
  const artUrl = assetLoader.getUrl(item.assetId);
  const artImg = await loadImage(artUrl);
  const W = 720;
  const H = 920;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#1A2346');
  bg.addColorStop(0.6, '#141B36');
  bg.addColorStop(1, '#441528');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  ctx.strokeStyle = '#D9A64E';
  ctx.lineWidth = 4;
  ctx.strokeRect(28, 28, W - 56, H - 56);
  ctx.strokeStyle = 'rgba(241, 220, 168, 0.35)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(42, 42, W - 84, H - 84);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#D9A64E';
  ctx.font = '700 18px "Playfair Display", Georgia, serif';
  ctx.fillText(`WONDER ARCADE · ${item.groupLabel.toUpperCase()}`, W / 2, 92);

  // Subtle spotlight halo behind collectible sprite
  const rad = ctx.createRadialGradient(W / 2, 345, 20, W / 2, 345, 190);
  rad.addColorStop(0, 'rgba(241, 220, 168, 0.2)');
  rad.addColorStop(1, 'rgba(241, 220, 168, 0)');
  ctx.fillStyle = rad;
  ctx.beginPath();
  ctx.arc(W / 2, 345, 190, 0, Math.PI * 2);
  ctx.fill();

  const maxSz = 310;
  const sc = Math.min(maxSz / Math.max(1, artImg.naturalWidth), maxSz / Math.max(1, artImg.naturalHeight));
  const aw = Math.round(artImg.naturalWidth * sc);
  const ah = Math.round(artImg.naturalHeight * sc);
  ctx.drawImage(artImg, Math.round((W - aw) / 2), Math.round(345 - ah / 2), aw, ah);

  fitFontSize(ctx, item.title, W - 140, 38, 24, '"Cinzel Decorative", "Playfair Display", Georgia, serif');
  ctx.fillStyle = '#F1DCA8';
  ctx.fillText(item.title, W / 2, 575);

  ctx.fillStyle = '#F5EAD7';
  ctx.font = '400 20px "Plus Jakarta Sans", sans-serif';
  wrapLines(ctx, item.description, W - 150).slice(0, 3).forEach((ln, i) => {
    ctx.fillText(ln, W / 2, 640 + i * 30);
  });

  ctx.fillStyle = '#D9A64E';
  ctx.font = 'italic 600 20px "Playfair Display", Georgia, serif';
  ctx.fillText(`Koleksi milik ${visitorName || 'Tamu Tengah Malam'}`, W / 2, 790);

  ctx.fillStyle = 'rgba(245, 234, 215, 0.72)';
  ctx.font = '600 16px "Playfair Display", Georgia, serif';
  ctx.fillText('MIDNIGHT CARNIVAL · PRIZE CORNER 2026–2027', W / 2, 845);

  triggerCanvasDownload(canvas, `midnight-carnival-${item.id}.png`);
}
