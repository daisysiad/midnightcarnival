/**
 * MIDNIGHT CARNIVAL - MY MIDNIGHT CARNIVAL RECORD (Personalized Visitor Archive PDF)
 * Multi-page A4 archival editorial PDF generated dynamically from actual visitor state.
 * - Calm vintage carnival print aesthetic (book/archive tone, never a noisy poster/dashboard)
 * - Two-pass pagination engine (automatic page breaks, keep-with-next headings, exact Page X of Y)
 * - High-DPI (216 DPI / 3x A4) rendering using loaded Midnight Carnival typography
 * - Preserves all 7 sections: Visitor Info, Fortune Records (all Tarot spreads & multiple readings,
 *   Oracle records, Fortune Machines), Celestial Records (all stars), Carnival Passport (7 stamps,
 *   never auto-granting unearned ones), Game Alley Records, Special Discoveries, and Letter from Midnight.
 */

import { PRIZE_CATALOG } from '../../data/collectibles/prize-catalog.js';
import { FORTUNE_MACHINES, getMachineById } from '../../data/fortunes/fortune-machines.js';
import { GAME_GROUPS, GAME_REGISTRY } from '../../data/games/game-registry.js';
import { ORACLE_MESSAGES } from '../../data/oracle/oracle-messages.js';
import { HIDDEN_SECRETS, MYSTERY_TICKETS } from '../../data/special/special-attractions.js';
import { CARNIVAL_CONSTELLATIONS } from '../../data/stars/constellations.js';
import { getStarById } from '../../data/stars/stars-365.js';
import { TAROT_DECK } from '../../data/tarot/tarot-deck.js';
import { TAROT_SPREADS } from '../../data/tarot/tarot-spreads.js';
import { evaluatePrizeStatus, getUnlockedTitles } from '../collectibles/prize-engine.js';
import { parseTicketSerial } from '../components/ticket.js';
import { APP_CONFIG } from '../config.js';
import {
  drawFourPointStar,
  drawPaperGrain,
  ensureExportFonts,
  safeLoadAsset,
  wrapLines,
} from './export-utils.js';
import { buildMultiPagePdf, canvasToJpegBytes, triggerPdfDownload } from './pdf-writer.js';

// ISO A4 in PDF points (1 pt = 1/72 in) rendered at 3x = 216 DPI
const PAGE_W = 595.28;
const PAGE_H = 841.89;
const RENDER_SCALE = 3;
const CANVAS_W = Math.round(PAGE_W * RENDER_SCALE); // 1786 px
const CANVAS_H = Math.round(PAGE_H * RENDER_SCALE); // 2526 px

const MARGIN_X = 52;
const CONTENT_W = PAGE_W - MARGIN_X * 2; // 491.28 pt
const CONTENT_TOP_FIRST = 44;
const CONTENT_TOP_NEXT = 70;
const CONTENT_BOTTOM = 776;

const PALETTE = Object.freeze({
  paper: '#FAF5EB',
  panelTint: '#F2E9D8',
  panelSoft: '#F6EFE1',
  burgundy: '#641F38',
  navy: '#202A50',
  gold: '#C49343',
  goldMuted: '#9A7434',
  goldRule: 'rgba(196, 147, 67, 0.48)',
  burgundyRule: 'rgba(100, 31, 56, 0.24)',
  turquoise: '#2E7873',
  violet: '#624F91',
  coral: '#B84C55',
  ink: '#2A1D23',
  inkMuted: '#5F4B53',
  inkLight: '#7D6870',
});

const FONT_DISPLAY = '"Cinzel Decorative", "Playfair Display", Georgia, serif';
const FONT_SERIF = '"Playfair Display", Georgia, serif';
const FONT_SANS = '"Plus Jakarta Sans", "Segoe UI", system-ui, sans-serif';
const FONT_MONO = '"JetBrains Mono", Consolas, "Courier New", monospace';

const MONTHS_ID = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];

export function sanitizeRecordFilename(visitorName) {
  const cleaned = String(visitorName || '')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^A-Za-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
  return `My-Midnight-Carnival-Record-${cleaned || 'Visitor'}.pdf`;
}

function formatIndonesianDate(isoString) {
  const d = isoString ? new Date(isoString) : null;
  if (!d || Number.isNaN(d.getTime())) {
    return '31 Desember 2026';
  }
  return `${d.getDate()} ${MONTHS_ID[d.getMonth()]} ${d.getFullYear()}`;
}

function formatIndonesianTime(isoString) {
  const d = isoString ? new Date(isoString) : null;
  if (!d || Number.isNaN(d.getTime())) return '';
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  return `${hh}:${mm}`;
}

function drawTrackedText(ctx, text, x, y, spacing = 1.4, align = 'left') {
  const chars = [...String(text || '')];
  if (chars.length === 0) return;
  const widths = chars.map((ch) => ctx.measureText(ch).width);
  const totalW = widths.reduce((a, b) => a + b, 0) + spacing * Math.max(0, chars.length - 1);
  let cursor = x;
  if (align === 'center') cursor = x - totalW / 2;
  else if (align === 'right') cursor = x - totalW;

  ctx.save();
  ctx.textAlign = 'left';
  chars.forEach((ch, idx) => {
    ctx.fillText(ch, cursor, y);
    cursor += widths[idx] + spacing;
  });
  ctx.restore();
}

/**
 * Hydrates a visitor state snapshot with canonical catalog lookups so that older saved
 * records (missing e.g. oracle reflection, machine body, or tarot positionMeaning) still
 * render complete archival details without fabricating missing visitor activity.
 */
function buildArchiveModel(rawState) {
  const state = rawState || {};
  const profile = state.profile || {};
  const progress = state.progress || {};
  const fortune = state.fortune || {};
  const celestial = state.celestial || {};
  const collectibles = state.collectibles || {};
  const celebration = state.celebration || {};

  const visitorName = String(profile.name || '').trim() || 'Tamu Tengah Malam';
  const hasTicket = Boolean(profile.ticketId);
  const ticketSerial = hasTicket ? parseTicketSerial(profile.ticketId).full : 'Belum tercetak';
  const visitDate = formatIndonesianDate(profile.createdAt || profile.updatedAt);
  const activeTitle = String(profile.activeTitle || 'Tamu Gerbang Malam').trim();
  const unlockedTitles = getUnlockedTitles(state)
    .filter((t) => t.unlocked)
    .map((t) => t.label);

  // Tarot readings (preserve every reading in chronological order)
  const tarotDeckById = new Map(TAROT_DECK.map((c) => [c.id, c]));
  const spreadById = new Map(TAROT_SPREADS.map((s) => [s.id, s]));
  const spreadByTitle = new Map(TAROT_SPREADS.map((s) => [s.title.toLowerCase(), s]));

  const tarotReadings = (Array.isArray(fortune.tarotReadings) ? fortune.tarotReadings : []).map(
    (reading, rIdx) => {
      const spreadDef =
        spreadById.get(reading.spreadId) ||
        spreadByTitle.get(String(reading.spreadTitle || '').toLowerCase()) ||
        null;

      const cards = (Array.isArray(reading.cards) ? reading.cards : []).map((card, cIdx) => {
        const deckCard = tarotDeckById.get(card.cardId);
        const posIdx = typeof card.positionIndex === 'number' ? card.positionIndex : cIdx;
        const spreadPos = spreadDef?.positions?.[posIdx] || null;
        const orientation = card.orientation === 'reversed' ? 'reversed' : 'upright';
        const fallbackInterp = deckCard
          ? orientation === 'reversed'
            ? deckCard.reversed
            : deckCard.upright
          : '';

        return {
          positionNumber: posIdx + 1,
          positionTitle: card.positionTitle || spreadPos?.title || `Kartu ${posIdx + 1}`,
          positionMeaning: card.positionMeaning || spreadPos?.meaning || '',
          name: card.name || deckCard?.name || 'Kartu Tarot',
          numeral: card.numeral || deckCard?.numeral || '',
          orientation,
          orientationLabel: orientation === 'reversed' ? 'Terbalik' : 'Tegak',
          interpretation:
            String(card.interpretation || '').trim() ||
            fallbackInterp ||
            'Catatan interpretasi kartu tidak tersedia.',
        };
      });

      return {
        index: rIdx + 1,
        spreadTitle: reading.spreadTitle || spreadDef?.title || `${cards.length}-Card Spread`,
        question: String(reading.question || '').trim(),
        cards,
        summary: String(reading.summary || '').trim(),
        dateLabel: reading.createdAt
          ? `${formatIndonesianDate(reading.createdAt)}${formatIndonesianTime(reading.createdAt) ? `, ${formatIndonesianTime(reading.createdAt)}` : ''}`
          : '',
      };
    }
  );

  // Oracle readings (preserve every reading, hydrate reflection if absent)
  const oracleById = new Map(ORACLE_MESSAGES.map((m) => [m.id, m]));
  const oracleReadings = (Array.isArray(fortune.oracleReadings) ? fortune.oracleReadings : []).map(
    (entry, idx) => {
      const def = oracleById.get(entry.id) || null;
      return {
        index: idx + 1,
        title: entry.title || def?.title || 'Kartu Oracle',
        category: entry.category || 'Oracle Corner',
        message: String(entry.message || def?.message || '').trim(),
        reflection: String(entry.reflection || def?.reflection || '').trim(),
        dateLabel: entry.drawnAt
          ? `${formatIndonesianDate(entry.drawnAt)}${formatIndonesianTime(entry.drawnAt) ? `, ${formatIndonesianTime(entry.drawnAt)}` : ''}`
          : '',
      };
    }
  );

  // Fortune Machines (preserve every try, hydrate full body text if absent)
  const machineResults = (Array.isArray(fortune.machineResults) ? fortune.machineResults : []).map(
    (entry, idx) => {
      const def = getMachineById(entry.machineId) || FORTUNE_MACHINES.find((m) => m.title === entry.machineTitle);
      let body = String(entry.body || '').trim();
      if (!body && def) {
        const matched = def.results.find((r) => {
          const renderedHead = r.headline.replace(/\{name\}/g, visitorName);
          return renderedHead === entry.headline || r.headline === entry.headline;
        });
        if (matched) {
          body = matched.body.replace(/\{name\}/g, visitorName);
        }
      }
      return {
        index: idx + 1,
        machineNumber: def?.number || '',
        machineTitle: entry.machineTitle || def?.title || 'Mesin Ramalan',
        subtitleId: entry.subtitleId || def?.subtitleId || '',
        headline: String(entry.headline || '').trim() || 'Hasil tercatat',
        body,
        dateLabel: entry.createdAt
          ? `${formatIndonesianDate(entry.createdAt)}${formatIndonesianTime(entry.createdAt) ? `, ${formatIndonesianTime(entry.createdAt)}` : ''}`
          : '',
      };
    }
  );

  // Celestial stars (preserve every discovered star)
  const discoveredStarIds = Array.isArray(celestial.discoveredStars) ? celestial.discoveredStars : [];
  const stars = discoveredStarIds
    .map((id) => getStarById(id))
    .filter(Boolean);

  const constellationById = new Map(CARNIVAL_CONSTELLATIONS.map((c) => [c.id, c]));
  const tracedConstellations = (Array.isArray(celestial.discoveredConstellations)
    ? celestial.discoveredConstellations
    : []
  )
    .map((cid) => constellationById.get(cid))
    .filter(Boolean);

  // Passport stamps (all 7 official stamps, strictly truthful earned status)
  const earnedStampSet = new Set(Array.isArray(progress.stamps) ? progress.stamps : []);
  const attemptedGameIds = Array.isArray(progress.attemptedGames) ? progress.attemptedGames : [];
  const openedMysteryIds = Array.isArray(progress.mysteryTicketsOpened) ? progress.mysteryTicketsOpened : [];
  const foundSecretIds = Array.isArray(progress.hiddenSecrets) ? progress.hiddenSecrets : [];
  const allWishes = Array.isArray(state.wishes) ? state.wishes : [];
  const fountainWishes = allWishes.filter((w) => w.source === 'wishing-fountain');
  const shootingStarWishes = allWishes.filter((w) => w.source === 'shooting-star');

  const stamps = APP_CONFIG.stamps.map((st) => {
    const earned = earnedStampSet.has(st.id);
    let discoveryNote = '';
    if (earned) {
      if (st.id === 'first-arrival') {
        discoveryNote = hasTicket ? `Tercatat melalui tiket ${ticketSerial}.` : 'Diperoleh saat registrasi tamu.';
      } else if (st.id === 'game-explorer') {
        discoveryNote =
          attemptedGameIds.length > 0
            ? `${attemptedGameIds.length} permainan dicoba di Game Alley.`
            : 'Diperoleh melalui kunjungan Game Alley.';
      } else if (st.id === 'fortune-seeker') {
        const parts = [];
        if (tarotReadings.length) parts.push(`${tarotReadings.length} Tarot`);
        if (oracleReadings.length) parts.push(`${oracleReadings.length} Oracle`);
        if (machineResults.length) parts.push(`${machineResults.length} Mesin Ramalan`);
        discoveryNote = parts.length ? `Diperoleh lewat ${parts.join(', ')}.` : 'Diperoleh di Fortune Square.';
      } else if (st.id === 'star-gazer') {
        discoveryNote =
          stars.length > 0
            ? `${stars.length} bintang dicatat di Celestial Hill.`
            : 'Diperoleh saat mengamati langit Celestial Hill.';
      } else if (st.id === 'wish-maker') {
        discoveryNote =
          fountainWishes.length > 0
            ? `${fountainWishes.length} harapan dilepaskan di Wishing Fountain.`
            : 'Diperoleh di Wishing Fountain.';
      } else if (st.id === 'mystery-hunter') {
        const secretParts = [];
        if (openedMysteryIds.length) secretParts.push(`${openedMysteryIds.length} Mystery Ticket`);
        if (foundSecretIds.length) secretParts.push(`${foundSecretIds.length} Sudut Rahasia`);
        discoveryNote =
          secretParts.length > 0
            ? `Stempel rahasia (terhubung ke Prize Corner & eksplorasi misteri): ${secretParts.join(' dan ')}.`
            : 'Stempel rahasia diperoleh melalui eksplorasi misteri karnaval.';
      } else if (st.id === 'midnight-guest') {
        discoveryNote = celebration.celebrationViewed
          ? 'Hadir hingga perayaan Tahun Baru 2027 di Grand Countdown Plaza.'
          : 'Mengunjungi Grand Countdown Plaza.';
      }
    }
    return {
      ...st,
      earned,
      discoveryNote,
    };
  });

  // Game Alley Records
  const gameById = new Map(GAME_REGISTRY.map((g) => [g.id, g]));
  const groupById = new Map(GAME_GROUPS.map((g) => [g.id, g]));
  const gameScores = progress.gameScores || {};
  const attemptedGames = attemptedGameIds
    .map((gid) => {
      const meta = gameById.get(gid);
      if (!meta) return null;
      const rec = gameScores[gid] || null;
      const grp = groupById.get(meta.group);
      return {
        id: meta.id,
        number: meta.number,
        title: meta.title,
        groupLabel: grp?.label || 'Game Alley',
        bestLabel: rec?.bestLabel ? String(rec.bestLabel).trim() : '',
        plays: rec?.plays || 1,
      };
    })
    .filter(Boolean);

  // Special Discoveries
  const mysteryById = new Map(MYSTERY_TICKETS.map((t) => [t.id, t]));
  const openedMysteryTickets = openedMysteryIds
    .map((id) => mysteryById.get(id))
    .filter(Boolean);

  const secretById = new Map(HIDDEN_SECRETS.map((s) => [s.id, s]));
  const hiddenSecrets = foundSecretIds
    .map((id) => secretById.get(id))
    .filter(Boolean);

  const unlockedPrizes = PRIZE_CATALOG.filter((item) => evaluatePrizeStatus(item, state).unlocked);
  const redeemedMysteryItems = PRIZE_CATALOG.filter(
    (item) => item.shelf === 'mystery' && (collectibles.owned || []).includes(item.id)
  );

  return {
    visitorName,
    hasTicket,
    ticketSerial,
    visitDate,
    activeTitle,
    unlockedTitles,
    tarotReadings,
    oracleReadings,
    machineResults,
    stars,
    tracedConstellations,
    stamps,
    earnedStampCount: stamps.filter((s) => s.earned).length,
    attemptedGames,
    openedMysteryTickets,
    hiddenSecrets,
    fountainWishes,
    shootingStarWishes,
    countdownVisited: Boolean(celebration.countdownVisited),
    celebrationViewed: Boolean(celebration.celebrationViewed),
    unlockedPrizeCount: unlockedPrizes.length,
    totalPrizeCount: PRIZE_CATALOG.length,
    redeemedMysteryItems,
    tokenBalance: collectibles.tokens || 0,
    hasMidnightLetter: foundSecretIds.includes('last-midnight-letter'),
  };
}

/**
 * Paginated archival PDF document builder with two-pass measurement (dryRun -> render).
 */
class ArchivalPdfSession {
  constructor({ assets, totalPages = 1, dryRun = false }) {
    this.assets = assets;
    this.totalPages = totalPages;
    this.dryRun = dryRun;
    this.pageIndex = 0;
    this.currentSectionLabel = 'Visitor Information';
    this.y = CONTENT_TOP_FIRST;
    this.pages = [];

    this.canvas = document.createElement('canvas');
    this.canvas.width = CANVAS_W;
    this.canvas.height = CANVAS_H;
    this.ctx = this.canvas.getContext('2d');
    this.ctx.imageSmoothingEnabled = true;
    this.ctx.imageSmoothingQuality = 'high';
  }

  async startFirstPage() {
    this.pageIndex = 1;
    this.y = CONTENT_TOP_FIRST;
    if (!this.dryRun) {
      this._prepareCanvasPage(true);
    }
  }

  async _commitCurrentPage() {
    if (this.dryRun) return;
    this._drawFooter(this.pageIndex, this.totalPages);
    const jpegBytes = await canvasToJpegBytes(this.canvas, 0.9);
    this.pages.push({
      jpegBytes,
      widthPx: CANVAS_W,
      heightPx: CANVAS_H,
      widthPt: PAGE_W,
      heightPt: PAGE_H,
    });
  }

  async nextPage() {
    await this._commitCurrentPage();
    this.pageIndex += 1;
    this.y = CONTENT_TOP_NEXT;
    if (!this.dryRun) {
      this._prepareCanvasPage(false);
    }
  }

  async finish() {
    await this._commitCurrentPage();
    return {
      pageCount: this.pageIndex,
      pages: this.pages,
    };
  }

  async ensureSpace(neededPt) {
    if (this.y + neededPt > CONTENT_BOTTOM) {
      await this.nextPage();
    }
  }

  _prepareCanvasPage(isFirst) {
    const ctx = this.ctx;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
    ctx.scale(RENDER_SCALE, RENDER_SCALE);

    // Calm archival warm ivory paper stock (no outer rectangle box border)
    ctx.fillStyle = PALETTE.paper;
    ctx.fillRect(0, 0, PAGE_W, PAGE_H);
    drawPaperGrain(ctx, 0, 0, PAGE_W, PAGE_H, 0.015);

    if (!isFirst) {
      // Quiet minimal running header on pages 2+ (no right-side section label, no rule)
      ctx.textBaseline = 'middle';
      ctx.fillStyle = PALETTE.burgundy;
      ctx.font = `700 8px ${FONT_SERIF}`;
      drawTrackedText(ctx, 'MY MIDNIGHT CARNIVAL RECORD', MARGIN_X, 38, 1.3, 'left');
    }
  }

  _drawFooter(pageNum, totalPages) {
    const ctx = this.ctx;
    ctx.save();
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'right';
    ctx.fillStyle = PALETTE.navy;
    ctx.font = `600 8.5px ${FONT_SANS}`;
    ctx.fillText(`Halaman ${pageNum} dari ${totalPages}`, PAGE_W - MARGIN_X, 811);
    ctx.restore();
  }

  measureWrapped(text, maxW, font) {
    this.ctx.font = font;
    return wrapLines(this.ctx, text, maxW);
  }

  drawDocumentMasthead() {
    const ctx = this.ctx;
    const startY = this.y;

    if (!this.dryRun) {
      ctx.save();
      ctx.textBaseline = 'middle';

      // Purposeful small celestial star emblem centered at top
      const starImg = this.assets.headerStar;
      if (starImg) {
        const s = 32;
        ctx.drawImage(starImg, PAGE_W / 2 - s / 2, startY, s, s);
      } else {
        drawFourPointStar(ctx, PAGE_W / 2, startY + 16, 11, PALETTE.gold);
      }

      ctx.fillStyle = PALETTE.burgundy;
      ctx.font = `700 9px ${FONT_SERIF}`;
      drawTrackedText(ctx, 'MIDNIGHT CARNIVAL', PAGE_W / 2, startY + 46, 2.4, 'center');

      ctx.textAlign = 'center';
      ctx.fillStyle = PALETTE.navy;
      ctx.font = `700 20px ${FONT_DISPLAY}`;
      ctx.fillText('MY MIDNIGHT CARNIVAL RECORD', PAGE_W / 2, startY + 72);

      ctx.fillStyle = PALETTE.inkMuted;
      ctx.font = `italic 500 10.5px ${FONT_SERIF}`;
      ctx.fillText("Arsip Kunjungan Pribadi, New Year's Eve 2026–2027", PAGE_W / 2, startY + 95);

      ctx.restore();
    }

    this.y = startY + 124;
  }

  async drawSectionHeading(numStr, title, minFollowPt = 72) {
    this.currentSectionLabel = `${numStr}. ${title}`;
    const headingBlockH = 42;
    await this.ensureSpace(headingBlockH + minFollowPt);

    const ctx = this.ctx;
    const y = this.y;

    if (!this.dryRun) {
      ctx.save();
      ctx.textBaseline = 'middle';
      ctx.textAlign = 'left';

      ctx.fillStyle = PALETTE.goldMuted;
      ctx.font = `700 8px ${FONT_SANS}`;
      drawTrackedText(ctx, `SECTION ${numStr}`, MARGIN_X, y + 6, 1.5, 'left');

      ctx.fillStyle = PALETTE.burgundy;
      ctx.font = `700 15.5px ${FONT_SERIF}`;
      ctx.fillText(title, MARGIN_X, y + 23);
      ctx.restore();
    }

    this.y = y + 42;
  }

  async drawSubheading(title, minFollowPt = 54) {
    await this.ensureSpace(24 + minFollowPt);
    const ctx = this.ctx;
    const y = this.y;
    if (!this.dryRun) {
      ctx.save();
      ctx.textBaseline = 'middle';
      ctx.textAlign = 'left';
      ctx.fillStyle = PALETTE.navy;
      ctx.font = `700 12px ${FONT_SERIF}`;
      ctx.fillText(title, MARGIN_X, y + 8);
      ctx.restore();
    }
    this.y = y + 22;
  }

  async drawParagraph(text, { font = `400 10.5px ${FONT_SERIF}`, color = PALETTE.ink, lineH = 15.5, indent = 0, spaceAfter = 10 } = {}) {
    const lines = this.measureWrapped(text, CONTENT_W - indent, font);
    for (let i = 0; i < lines.length; i += 1) {
      await this.ensureSpace(lineH);
      if (!this.dryRun) {
        const ctx = this.ctx;
        ctx.save();
        ctx.textAlign = 'left';
        ctx.textBaseline = 'top';
        ctx.fillStyle = color;
        ctx.font = font;
        ctx.fillText(lines[i], MARGIN_X + indent, this.y);
        ctx.restore();
      }
      this.y += lineH;
    }
    this.y += spaceAfter;
  }

  async drawEmptyNotice(text) {
    await this.drawParagraph(text, {
      font: `italic 400 10px ${FONT_SERIF}`,
      color: PALETTE.inkLight,
      lineH: 14.5,
      indent: 4,
      spaceAfter: 12,
    });
  }

  /* ---------- SECTION 01: VISITOR INFORMATION ---------- */
  async renderSection01(model) {
    await this.drawSectionHeading('01', 'Visitor Information', 130);

    const colGap = 20;
    const halfW = (CONTENT_W - colGap - 32) / 2;
    const nameLines = this.measureWrapped(model.visitorName, halfW, `700 13px ${FONT_SERIF}`);
    const titleLines = this.measureWrapped(model.activeTitle, halfW, `italic 600 11.5px ${FONT_SERIF}`);
    const row1H = Math.max(nameLines.length * 17, 18) + 22;
    const row2H = Math.max(titleLines.length * 16, 18) + 22;
    const extraTitles = model.unlockedTitles.filter((t) => t !== model.activeTitle);
    const extraLines = extraTitles.length
      ? this.measureWrapped(`Gelar lain yang terbuka: ${extraTitles.join(', ')}`, CONTENT_W - 32, `400 9.5px ${FONT_SANS}`)
      : [];
    const extraH = extraLines.length ? extraLines.length * 13.5 + 10 : 0;
    const boxH = 16 + row1H + 10 + row2H + extraH + 14;

    await this.ensureSpace(boxH + 46);
    const bx = MARGIN_X;
    const by = this.y;

    if (!this.dryRun) {
      const ctx = this.ctx;
      ctx.save();
      ctx.fillStyle = PALETTE.panelTint;
      ctx.fillRect(bx, by, CONTENT_W, boxH);

      const leftX = bx + 16;
      const rightX = bx + 16 + halfW + colGap;

      // Row 1: Visitor Name | Ticket Number
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillStyle = PALETTE.goldMuted;
      ctx.font = `700 8px ${FONT_SANS}`;
      drawTrackedText(ctx, 'NAMA PENGUNJUNG', leftX, by + 16, 1.1, 'left');
      drawTrackedText(ctx, 'NOMOR TIKET MASUK', rightX, by + 16, 1.1, 'left');

      ctx.fillStyle = PALETTE.navy;
      ctx.font = `700 13px ${FONT_SERIF}`;
      nameLines.forEach((ln, idx) => ctx.fillText(ln, leftX, by + 30 + idx * 17));

      ctx.fillStyle = PALETTE.burgundy;
      ctx.font = `700 12px ${FONT_MONO}`;
      ctx.fillText(model.ticketSerial, rightX, by + 31);

      // Row 2: Visitor Title | Visit Date
      const row2Y = by + 16 + row1H + 12;
      ctx.fillStyle = PALETTE.goldMuted;
      ctx.font = `700 8px ${FONT_SANS}`;
      drawTrackedText(ctx, 'GELAR PENGUNJUNG', leftX, row2Y, 1.1, 'left');
      drawTrackedText(ctx, 'TANGGAL KUNJUNGAN', rightX, row2Y, 1.1, 'left');

      ctx.fillStyle = PALETTE.burgundy;
      ctx.font = `italic 600 11.5px ${FONT_SERIF}`;
      titleLines.forEach((ln, idx) => ctx.fillText(ln, leftX, row2Y + 14 + idx * 16));

      ctx.fillStyle = PALETTE.ink;
      ctx.font = `500 11px ${FONT_SERIF}`;
      ctx.fillText(model.visitDate, rightX, row2Y + 14);

      if (extraLines.length) {
        const exY = row2Y + row2H + 4;
        ctx.fillStyle = PALETTE.inkMuted;
        ctx.font = `400 9.5px ${FONT_SANS}`;
        extraLines.forEach((ln, idx) => ctx.fillText(ln, leftX, exY + idx * 13.5));
      }
      ctx.restore();
    }

    this.y = by + boxH + 14;

    await this.drawParagraph(
      `Arsip ini menghimpun seluruh jejak kunjungan ${model.visitorName} selama malam tahun baru 2026–2027 di Midnight Carnival. Seluruh catatan di bawah ini disusun langsung dari aktivitas yang tercatat pada perangkatmu.`,
      { font: `400 10.5px ${FONT_SERIF}`, color: PALETTE.ink, lineH: 15.5, spaceAfter: 16 }
    );
  }

  /* ---------- SECTION 02: FORTUNE RECORDS ---------- */
  async renderSection02(model) {
    await this.drawSectionHeading('02', 'Fortune Records', 90);

    // A. Tarot Reading Records
    await this.drawSubheading('A. Tarot Reading Records', 60);

    if (model.tarotReadings.length === 0) {
      await this.drawEmptyNotice('Belum ada pembacaan Tarot yang dilakukan di Tarot Parlour pada kunjungan ini.');
    } else {
      for (const reading of model.tarotReadings) {
        // Measure reading header + first card to avoid orphaned reading headings
        const qLines = reading.question
          ? this.measureWrapped(`Niat / Pertanyaan: "${reading.question}"`, CONTENT_W - 16, `italic 400 9.5px ${FONT_SERIF}`)
          : [];
        const headerH = 22 + (qLines.length ? qLines.length * 13.5 + 4 : 0);
        const firstCardH = reading.cards[0] ? this._measureTarotCardHeight(reading.cards[0]) : 20;
        await this.ensureSpace(headerH + Math.min(firstCardH, 110));

        if (!this.dryRun) {
          const ctx = this.ctx;
          ctx.save();
          ctx.textBaseline = 'top';
          ctx.textAlign = 'left';
          ctx.fillStyle = PALETTE.burgundy;
          ctx.font = `700 11px ${FONT_SERIF}`;
          ctx.fillText(`Pembacaan #${reading.index}  (${reading.spreadTitle})`, MARGIN_X, this.y);

          if (reading.dateLabel) {
            ctx.textAlign = 'right';
            ctx.fillStyle = PALETTE.inkLight;
            ctx.font = `500 8.5px ${FONT_SANS}`;
            ctx.fillText(reading.dateLabel, PAGE_W - MARGIN_X, this.y + 2);
          }

          if (qLines.length) {
            ctx.textAlign = 'left';
            ctx.fillStyle = PALETTE.inkMuted;
            ctx.font = `italic 400 9.5px ${FONT_SERIF}`;
            qLines.forEach((ln, idx) => ctx.fillText(ln, MARGIN_X + 8, this.y + 18 + idx * 13.5));
          }
          ctx.restore();
        }
        this.y += headerH + 4;

        // Every single card in the spread (1, 3, 5, or 7 cards)
        for (const card of reading.cards) {
          await this._drawTarotCardEntry(card);
        }

        // Overall reading interpretation / summary
        if (reading.summary) {
          const sumLines = this.measureWrapped(reading.summary, CONTENT_W - 26, `italic 400 10px ${FONT_SERIF}`);
          const sumH = 18 + sumLines.length * 14.5 + 10;
          await this.ensureSpace(sumH);
          if (!this.dryRun) {
            const ctx = this.ctx;
            ctx.save();
            ctx.fillStyle = PALETTE.panelSoft;
            ctx.fillRect(MARGIN_X + 4, this.y, CONTENT_W - 4, sumH);
            ctx.fillStyle = PALETTE.gold;
            ctx.fillRect(MARGIN_X + 4, this.y, 2.5, sumH);

            ctx.textAlign = 'left';
            ctx.textBaseline = 'top';
            ctx.fillStyle = PALETTE.goldMuted;
            ctx.font = `700 8px ${FONT_SANS}`;
            drawTrackedText(ctx, 'RINGKASAN PEMBACAAN', MARGIN_X + 16, this.y + 8, 1.1, 'left');

            ctx.fillStyle = PALETTE.ink;
            ctx.font = `italic 400 10px ${FONT_SERIF}`;
            sumLines.forEach((ln, idx) => ctx.fillText(ln, MARGIN_X + 16, this.y + 21 + idx * 14.5));
            ctx.restore();
          }
          this.y += sumH + 14;
        } else {
          this.y += 8;
        }
      }
    }

    // B. Oracle Records
    await this.drawSubheading('B. Oracle Records', 54);
    if (model.oracleReadings.length === 0) {
      await this.drawEmptyNotice('Belum ada kartu Oracle yang ditarik di Oracle Corner.');
    } else {
      for (const ora of model.oracleReadings) {
        const msgLines = this.measureWrapped(`"${ora.message}"`, CONTENT_W - 24, `italic 500 10.5px ${FONT_SERIF}`);
        const refLines = ora.reflection
          ? this.measureWrapped(ora.reflection, CONTENT_W - 24, `400 9.8px ${FONT_SERIF}`)
          : [];
        const entryH =
          22 +
          msgLines.length * 15 +
          (refLines.length ? 6 + refLines.length * 14.5 : 0) +
          14;

        await this.ensureSpace(entryH);
        const y = this.y;
        if (!this.dryRun) {
          const ctx = this.ctx;
          ctx.save();
          ctx.fillStyle = PALETTE.panelSoft;
          ctx.fillRect(MARGIN_X, y, CONTENT_W, entryH - 6);

          ctx.textBaseline = 'top';
          ctx.textAlign = 'left';
          ctx.fillStyle = PALETTE.navy;
          ctx.font = `700 11px ${FONT_SERIF}`;
          ctx.fillText(`${ora.index}. ${ora.title}`, MARGIN_X + 12, y + 9);

          ctx.textAlign = 'right';
          ctx.fillStyle = PALETTE.violet;
          ctx.font = `600 8.5px ${FONT_SANS}`;
          ctx.fillText(ora.category, PAGE_W - MARGIN_X - 12, y + 11);

          let cy = y + 26;
          ctx.textAlign = 'left';
          ctx.fillStyle = PALETTE.burgundy;
          ctx.font = `italic 500 10.5px ${FONT_SERIF}`;
          msgLines.forEach((ln) => {
            ctx.fillText(ln, MARGIN_X + 12, cy);
            cy += 15;
          });

          if (refLines.length) {
            cy += 4;
            ctx.fillStyle = PALETTE.ink;
            ctx.font = `400 9.8px ${FONT_SERIF}`;
            refLines.forEach((ln) => {
              ctx.fillText(ln, MARGIN_X + 12, cy);
              cy += 14.5;
            });
          }
          ctx.restore();
        }
        this.y = y + entryH;
      }
      this.y += 6;
    }

    // C. Fortune Machines
    await this.drawSubheading('C. Fortune Machines', 54);
    if (model.machineResults.length === 0) {
      await this.drawEmptyNotice('Belum ada mesin ramalan yang dicoba di The Fortune Machines.');
    } else {
      for (const fm of model.machineResults) {
        const headLines = this.measureWrapped(fm.headline, CONTENT_W - 22, `600 10.5px ${FONT_SERIF}`);
        const bodyLines = fm.body
          ? this.measureWrapped(fm.body, CONTENT_W - 22, `400 9.8px ${FONT_SERIF}`)
          : [];
        const entryH = 20 + headLines.length * 14.5 + (bodyLines.length ? 4 + bodyLines.length * 14.5 : 0) + 12;

        await this.ensureSpace(entryH);
        const y = this.y;
        if (!this.dryRun) {
          const ctx = this.ctx;
          ctx.save();
          ctx.fillStyle = PALETTE.burgundy;
          ctx.fillRect(MARGIN_X, y + 3, 2.2, entryH - 12);

          ctx.textBaseline = 'top';
          ctx.textAlign = 'left';
          ctx.fillStyle = PALETTE.navy;
          ctx.font = `700 10.5px ${FONT_SERIF}`;
          const machineLabel = fm.machineNumber ? `#${fm.machineNumber} ${fm.machineTitle}` : fm.machineTitle;
          ctx.fillText(machineLabel, MARGIN_X + 11, y + 1);

          if (fm.subtitleId) {
            ctx.textAlign = 'right';
            ctx.fillStyle = PALETTE.inkLight;
            ctx.font = `italic 400 8.5px ${FONT_SERIF}`;
            ctx.fillText(fm.subtitleId, PAGE_W - MARGIN_X, y + 2);
          }

          let cy = y + 17;
          ctx.textAlign = 'left';
          ctx.fillStyle = PALETTE.burgundy;
          ctx.font = `600 10.5px ${FONT_SERIF}`;
          headLines.forEach((ln) => {
            ctx.fillText(ln, MARGIN_X + 11, cy);
            cy += 14.5;
          });

          if (bodyLines.length) {
            cy += 3;
            ctx.fillStyle = PALETTE.ink;
            ctx.font = `400 9.8px ${FONT_SERIF}`;
            bodyLines.forEach((ln) => {
              ctx.fillText(ln, MARGIN_X + 11, cy);
              cy += 14.5;
            });
          }
          ctx.restore();
        }
        this.y = y + entryH;
      }
      this.y += 6;
    }
  }

  _measureTarotCardHeight(card) {
    const posLine = card.positionMeaning
      ? `Posisi ${card.positionNumber}: ${card.positionTitle} (${card.positionMeaning})`
      : `Posisi ${card.positionNumber}: ${card.positionTitle}`;
    const posLines = this.measureWrapped(posLine, CONTENT_W - 22, `500 8.8px ${FONT_SANS}`);
    const interpLines = this.measureWrapped(card.interpretation, CONTENT_W - 22, `400 10px ${FONT_SERIF}`);
    return 18 + posLines.length * 12.5 + 4 + interpLines.length * 14.5 + 12;
  }

  async _drawTarotCardEntry(card) {
    const posLine = card.positionMeaning
      ? `Posisi ${card.positionNumber}: ${card.positionTitle} (${card.positionMeaning})`
      : `Posisi ${card.positionNumber}: ${card.positionTitle}`;
    const posLines = this.measureWrapped(posLine, CONTENT_W - 22, `500 8.8px ${FONT_SANS}`);
    const interpLines = this.measureWrapped(card.interpretation, CONTENT_W - 22, `400 10px ${FONT_SERIF}`);
    const h = 18 + posLines.length * 12.5 + 4 + interpLines.length * 14.5 + 12;

    await this.ensureSpace(h);
    const y = this.y;

    if (!this.dryRun) {
      const ctx = this.ctx;
      ctx.save();
      // Left vertical archival hairline marking the card entry
      ctx.fillStyle = card.orientation === 'reversed' ? PALETTE.coral : PALETTE.navy;
      ctx.fillRect(MARGIN_X + 4, y + 2, 2, h - 10);

      ctx.textBaseline = 'top';
      ctx.textAlign = 'left';
      ctx.fillStyle = PALETTE.navy;
      ctx.font = `700 11px ${FONT_SERIF}`;
      const titleText = card.numeral ? `${card.numeral}. ${card.name}` : card.name;
      ctx.fillText(titleText, MARGIN_X + 14, y);

      ctx.textAlign = 'right';
      ctx.fillStyle = card.orientation === 'reversed' ? PALETTE.burgundy : PALETTE.turquoise;
      ctx.font = `italic 600 9.5px ${FONT_SERIF}`;
      ctx.fillText(card.orientationLabel, PAGE_W - MARGIN_X, y + 1);

      let cy = y + 16;
      ctx.textAlign = 'left';
      ctx.fillStyle = PALETTE.inkMuted;
      ctx.font = `500 8.8px ${FONT_SANS}`;
      posLines.forEach((ln) => {
        ctx.fillText(ln, MARGIN_X + 14, cy);
        cy += 12.5;
      });

      cy += 3;
      ctx.fillStyle = PALETTE.ink;
      ctx.font = `400 10px ${FONT_SERIF}`;
      interpLines.forEach((ln) => {
        ctx.fillText(ln, MARGIN_X + 14, cy);
        cy += 14.5;
      });

      ctx.restore();
    }

    this.y = y + h;
  }

  /* ---------- SECTION 03: CELESTIAL RECORDS ---------- */
  async renderSection03(model) {
    await this.drawSectionHeading('03', 'Celestial Records', 80);

    if (model.stars.length === 0 && model.tracedConstellations.length === 0) {
      await this.drawEmptyNotice('Belum ada bintang yang ditemukan di Celestial Hill: The 365th Star.');
      return;
    }

    await this.drawParagraph(
      `Total bintang tercatat dalam arsipmu: ${model.stars.length} dari 365 bintang koleksi Celestial Hill.`,
      { font: `500 10px ${FONT_SANS}`, color: PALETTE.inkMuted, lineH: 14, spaceAfter: 10 }
    );

    for (const star of model.stars) {
      const metaText = `${star.classification}  |  Warna: ${star.colorName}  |  Rasi ${star.constellationTitle}`;
      const metaLines = this.measureWrapped(metaText, CONTENT_W - 28, `500 8.8px ${FONT_SANS}`);
      const msgLines = this.measureWrapped(`"${star.message}"`, CONTENT_W - 28, `italic 400 10px ${FONT_SERIF}`);
      const noteLines = star.funFact
        ? this.measureWrapped(`Catatan observatorium: ${star.funFact}`, CONTENT_W - 28, `400 9.3px ${FONT_SERIF}`)
        : [];
      const h =
        20 +
        metaLines.length * 12.5 +
        4 +
        msgLines.length * 14.5 +
        (noteLines.length ? 4 + noteLines.length * 13.5 : 0) +
        14;

      await this.ensureSpace(h);
      const y = this.y;

      if (!this.dryRun) {
        const ctx = this.ctx;
        ctx.save();
        ctx.fillStyle = PALETTE.panelSoft;
        ctx.fillRect(MARGIN_X, y, CONTENT_W, h - 6);

        // Symbolic color dot
        ctx.beginPath();
        ctx.arc(MARGIN_X + 14, y + 14.5, 4.5, 0, Math.PI * 2);
        ctx.fillStyle = star.colorHex || PALETTE.gold;
        ctx.fill();
        ctx.strokeStyle = 'rgba(32, 42, 80, 0.35)';
        ctx.lineWidth = 0.7;
        ctx.stroke();

        ctx.textBaseline = 'top';
        ctx.textAlign = 'left';
        ctx.fillStyle = PALETTE.navy;
        ctx.font = `700 11px ${FONT_SERIF}`;
        ctx.fillText(`#${star.id}  ${star.name}`, MARGIN_X + 25, y + 8);

        let cy = y + 24;
        ctx.fillStyle = PALETTE.inkMuted;
        ctx.font = `500 8.8px ${FONT_SANS}`;
        metaLines.forEach((ln) => {
          ctx.fillText(ln, MARGIN_X + 14, cy);
          cy += 12.5;
        });

        cy += 3;
        ctx.fillStyle = PALETTE.ink;
        ctx.font = `italic 400 10px ${FONT_SERIF}`;
        msgLines.forEach((ln) => {
          ctx.fillText(ln, MARGIN_X + 14, cy);
          cy += 14.5;
        });

        if (noteLines.length) {
          cy += 3;
          ctx.fillStyle = PALETTE.inkMuted;
          ctx.font = `400 9.3px ${FONT_SERIF}`;
          noteLines.forEach((ln) => {
            ctx.fillText(ln, MARGIN_X + 14, cy);
            cy += 13.5;
          });
        }
        ctx.restore();
      }

      this.y = y + h;
    }

    if (model.tracedConstellations.length > 0) {
      this.y += 4;
      await this.drawSubheading('Rasi Tersembunyi yang Dipetakan', 36);
      const names = model.tracedConstellations.map((c) => `${c.code}. ${c.title}`).join(', ');
      await this.drawParagraph(names, {
        font: `500 10px ${FONT_SERIF}`,
        color: PALETTE.navy,
        lineH: 15,
        spaceAfter: 12,
      });
    } else {
      this.y += 6;
    }
  }

  /* ---------- SECTION 04: CARNIVAL PASSPORT RECORDS ---------- */
  async renderSection04(model) {
    await this.drawSectionHeading('04', 'Carnival Passport Records', 84);

    await this.drawParagraph(
      `Status paspor saat arsip ini dicetak: ${model.earnedStampCount} dari ${model.stamps.length} stempel diperoleh. Stempel hanya tercatat apabila syarat eksplorasinya benar-benar telah dipenuhi.`,
      { font: `500 9.8px ${FONT_SANS}`, color: PALETTE.inkMuted, lineH: 14.5, spaceAfter: 12 }
    );

    for (let i = 0; i < model.stamps.length; i += 1) {
      const st = model.stamps[i];
      const textX = MARGIN_X + 48;
      const textW = CONTENT_W - 56;
      const descLines = this.measureWrapped(st.description, textW, `400 9.5px ${FONT_SERIF}`);
      const noteLines = st.discoveryNote
        ? this.measureWrapped(st.discoveryNote, textW, `italic 400 9px ${FONT_SERIF}`)
        : [];
      const rowH = Math.max(48, 20 + descLines.length * 13.5 + (noteLines.length ? 3 + noteLines.length * 12.5 : 0) + 12);

      await this.ensureSpace(rowH);
      const y = this.y;

      if (!this.dryRun) {
        const ctx = this.ctx;
        ctx.save();
        // Stamp thumbnail (left)
        const stampImg = this.assets.stamps[st.id];
        if (st.earned && stampImg) {
          const maxW = 34;
          const maxH = 42;
          const sc = Math.min(maxW / Math.max(1, stampImg.naturalWidth), maxH / Math.max(1, stampImg.naturalHeight));
          const dw = stampImg.naturalWidth * sc;
          const dh = stampImg.naturalHeight * sc;
          ctx.drawImage(stampImg, MARGIN_X + (36 - dw) / 2, y + 3 + (42 - dh) / 2, dw, dh);
        } else {
          ctx.strokeStyle = 'rgba(100, 31, 56, 0.24)';
          ctx.lineWidth = 0.8;
          ctx.setLineDash([2.5, 2.5]);
          ctx.strokeRect(MARGIN_X + 3, y + 5, 30, 36);
          ctx.setLineDash([]);
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillStyle = 'rgba(100, 31, 56, 0.36)';
          ctx.font = `700 8.5px ${FONT_MONO}`;
          ctx.fillText(String(i + 1).padStart(2, '0'), MARGIN_X + 18, y + 23);
        }

        ctx.textBaseline = 'top';
        ctx.textAlign = 'left';
        ctx.fillStyle = st.earned ? PALETTE.navy : PALETTE.inkLight;
        ctx.font = `700 10.8px ${FONT_SERIF}`;
        ctx.fillText(`${st.title} (${st.labelId})`, textX, y + 3);

        ctx.textAlign = 'right';
        ctx.fillStyle = st.earned ? PALETTE.turquoise : PALETTE.inkLight;
        ctx.font = `700 8.5px ${FONT_SANS}`;
        ctx.fillText(st.earned ? 'Diperoleh' : 'Belum diperoleh', PAGE_W - MARGIN_X, y + 4.5);

        let cy = y + 19;
        ctx.textAlign = 'left';
        ctx.fillStyle = st.earned ? PALETTE.ink : PALETTE.inkLight;
        ctx.font = `400 9.5px ${FONT_SERIF}`;
        descLines.forEach((ln) => {
          ctx.fillText(ln, textX, cy);
          cy += 13.5;
        });

        if (noteLines.length) {
          cy += 2;
          ctx.fillStyle = PALETTE.burgundy;
          ctx.font = `italic 400 9px ${FONT_SERIF}`;
          noteLines.forEach((ln) => {
            ctx.fillText(ln, textX, cy);
            cy += 12.5;
          });
        }
        ctx.restore();
      }

      this.y = y + rowH;
    }

    this.y += 10;
  }

  /* ---------- SECTION 05: GAME ALLEY RECORDS ---------- */
  async renderSection05(model) {
    await this.drawSectionHeading('05', 'Game Alley Records', 68);

    if (model.attemptedGames.length === 0) {
      await this.drawEmptyNotice('Belum ada loket permainan yang dicoba di Main Midway: Game Alley.');
      return;
    }

    await this.drawParagraph(
      `Jumlah permainan dicoba: ${model.attemptedGames.length} dari 26 permainan di Main Midway: Game Alley.`,
      { font: `500 10px ${FONT_SANS}`, color: PALETTE.inkMuted, lineH: 14.5, spaceAfter: 10 }
    );

    // Clean calm 2-column archival list (personal record, not a competitive scoreboard)
    const colGap = 18;
    const colW = (CONTENT_W - colGap) / 2;

    for (let i = 0; i < model.attemptedGames.length; i += 2) {
      const left = model.attemptedGames[i];
      const right = model.attemptedGames[i + 1] || null;

      const measureCell = (g) => {
        if (!g) return { titleLines: [], noteLines: [], h: 0 };
        const tLines = this.measureWrapped(`${g.number}. ${g.title}`, colW - 10, `600 10px ${FONT_SERIF}`);
        const sub = g.bestLabel ? `${g.groupLabel} | Catatan: ${g.bestLabel}` : g.groupLabel;
        const nLines = this.measureWrapped(sub, colW - 10, `400 8.5px ${FONT_SANS}`);
        return {
          titleLines: tLines,
          noteLines: nLines,
          h: tLines.length * 13.5 + nLines.length * 12 + 10,
        };
      };

      const mL = measureCell(left);
      const mR = measureCell(right);
      const rowH = Math.max(mL.h, mR.h);

      await this.ensureSpace(rowH);
      const y = this.y;

      if (!this.dryRun) {
        const drawCell = (cell, x) => {
          if (!cell || cell.titleLines.length === 0) return;
          const ctx = this.ctx;
          ctx.save();
          ctx.textAlign = 'left';
          ctx.textBaseline = 'top';
          let cy = y + 2;
          ctx.fillStyle = PALETTE.navy;
          ctx.font = `600 10px ${FONT_SERIF}`;
          cell.titleLines.forEach((ln) => {
            ctx.fillText(ln, x, cy);
            cy += 13.5;
          });
          ctx.fillStyle = PALETTE.inkMuted;
          ctx.font = `400 8.5px ${FONT_SANS}`;
          cell.noteLines.forEach((ln) => {
            ctx.fillText(ln, x, cy);
            cy += 12;
          });
          ctx.restore();
        };

        drawCell(mL, MARGIN_X);
        if (right) drawCell(mR, MARGIN_X + colW + colGap);
      }

      this.y = y + rowH;
    }

    this.y += 10;
  }

  /* ---------- SECTION 06: SPECIAL DISCOVERIES ---------- */
  async renderSection06(model) {
    await this.drawSectionHeading('06', 'Special Discoveries', 70);

    const hasAnySpecial =
      model.openedMysteryTickets.length > 0 ||
      model.hiddenSecrets.length > 0 ||
      model.fountainWishes.length > 0 ||
      model.shootingStarWishes.length > 0 ||
      model.countdownVisited ||
      model.redeemedMysteryItems.length > 0;

    if (!hasAnySpecial) {
      await this.drawEmptyNotice(
        'Belum ada temuan khusus yang tercatat dari Mystery Ticket, Sudut Rahasia, Wishing Fountain, maupun Grand Countdown Plaza.'
      );
      return;
    }

    // 6A. Wishing Fountain
    if (model.fountainWishes.length > 0) {
      await this.drawSubheading('Wishing Fountain', 46);
      for (const w of model.fountainWishes) {
        const wLines = this.measureWrapped(`"${w.text}"`, CONTENT_W - 24, `italic 500 10.5px ${FONT_SERIF}`);
        const h = 18 + wLines.length * 15 + 14;
        await this.ensureSpace(h);
        const y = this.y;
        if (!this.dryRun) {
          const ctx = this.ctx;
          ctx.save();
          ctx.fillStyle = PALETTE.panelSoft;
          ctx.fillRect(MARGIN_X, y, CONTENT_W, h - 6);
          ctx.fillStyle = PALETTE.turquoise;
          ctx.fillRect(MARGIN_X, y, 2.5, h - 6);

          ctx.textBaseline = 'top';
          ctx.textAlign = 'left';
          ctx.fillStyle = PALETTE.turquoise;
          ctx.font = `700 8.5px ${FONT_SANS}`;
          ctx.fillText(w.category || 'Harapan', MARGIN_X + 12, y + 7);

          if (w.createdAt) {
            ctx.textAlign = 'right';
            ctx.fillStyle = PALETTE.inkLight;
            ctx.font = `400 8.5px ${FONT_SANS}`;
            ctx.fillText(formatIndonesianDate(w.createdAt), PAGE_W - MARGIN_X - 10, y + 7);
          }

          ctx.textAlign = 'left';
          ctx.fillStyle = PALETTE.navy;
          ctx.font = `italic 500 10.5px ${FONT_SERIF}`;
          wLines.forEach((ln, idx) => ctx.fillText(ln, MARGIN_X + 12, y + 21 + idx * 15));
          ctx.restore();
        }
        this.y = y + h;
      }
      this.y += 6;
    }

    // 6B. Shooting Star Wishes (Celestial Hill)
    if (model.shootingStarWishes.length > 0) {
      await this.drawSubheading('Harapan Bintang Jatuh', 42);
      for (const sw of model.shootingStarWishes) {
        await this.drawParagraph(`"${sw.text}"`, {
          font: `italic 400 10px ${FONT_SERIF}`,
          color: PALETTE.ink,
          lineH: 14.5,
          indent: 10,
          spaceAfter: 6,
        });
      }
      this.y += 4;
    }

    // 6C. Mystery Tickets
    if (model.openedMysteryTickets.length > 0) {
      await this.drawSubheading(`Mystery Tickets (${model.openedMysteryTickets.length} dari 5 dibuka)`, 48);
      for (const mt of model.openedMysteryTickets) {
        const msgLines = this.measureWrapped(mt.revealMessage, CONTENT_W - 14, `400 9.6px ${FONT_SERIF}`);
        const h = 18 + msgLines.length * 14 + 10;
        await this.ensureSpace(h);
        const y = this.y;
        if (!this.dryRun) {
          const ctx = this.ctx;
          ctx.save();
          ctx.textBaseline = 'top';
          ctx.textAlign = 'left';
          ctx.fillStyle = PALETTE.navy;
          ctx.font = `700 10.5px ${FONT_SERIF}`;
          ctx.fillText(`${mt.title}: ${mt.revealTitle}`, MARGIN_X + 8, y);

          ctx.fillStyle = PALETTE.ink;
          ctx.font = `400 9.6px ${FONT_SERIF}`;
          msgLines.forEach((ln, idx) => ctx.fillText(ln, MARGIN_X + 8, y + 16 + idx * 14));
          ctx.restore();
        }
        this.y = y + h;
      }
      this.y += 4;
    }

    // 6D. Hidden Secrets
    if (model.hiddenSecrets.length > 0) {
      await this.drawSubheading(`Sudut Rahasia Karnaval (${model.hiddenSecrets.length} dari 6 terungkap)`, 48);
      for (const sec of model.hiddenSecrets) {
        const storyLines = this.measureWrapped(sec.revealStory, CONTENT_W - 14, `400 9.6px ${FONT_SERIF}`);
        const h = 18 + storyLines.length * 14 + 10;
        await this.ensureSpace(h);
        const y = this.y;
        if (!this.dryRun) {
          const ctx = this.ctx;
          ctx.save();
          ctx.textBaseline = 'top';
          ctx.textAlign = 'left';
          ctx.fillStyle = PALETTE.burgundy;
          ctx.font = `700 10.5px ${FONT_SERIF}`;
          ctx.fillText(`#${sec.number} ${sec.title} (${sec.revealHeading})`, MARGIN_X + 8, y);

          ctx.fillStyle = PALETTE.ink;
          ctx.font = `400 9.6px ${FONT_SERIF}`;
          storyLines.forEach((ln, idx) => ctx.fillText(ln, MARGIN_X + 8, y + 16 + idx * 14));
          ctx.restore();
        }
        this.y = y + h;
      }
      this.y += 4;
    }

    // 6E. Grand Countdown Plaza & Prize Corner Collectibles
    const miscNotes = [];
    if (model.countdownVisited) {
      miscNotes.push(
        model.celebrationViewed
          ? 'Grand Countdown Plaza: Mengunjungi alun-alun jam utama dan menyaksikan perayaan Tahun Baru 2027.'
          : 'Grand Countdown Plaza: Tercatat mengunjungi alun-alun hitung mundur menuju 2027.'
      );
    }
    if (model.redeemedMysteryItems.length > 0) {
      miscNotes.push(
        `Koleksi Mystery Prize Corner ditukar: ${model.redeemedMysteryItems.map((i) => i.title).join(', ')}.`
      );
    }
    if (miscNotes.length > 0) {
      await this.drawSubheading('Catatan Atraksi & Koleksi Lainnya', 36);
      for (const note of miscNotes) {
        await this.drawParagraph(note, {
          font: `400 9.8px ${FONT_SERIF}`,
          color: PALETTE.ink,
          lineH: 14.5,
          indent: 8,
          spaceAfter: 6,
        });
      }
      this.y += 4;
    }
  }

  /* ---------- SECTION 07: A LETTER FROM MIDNIGHT ---------- */
  async renderSection07(model) {
    const paragraphs = [
      `Halo ${model.visitorName},`,
      'Terima kasih sudah meluangkan waktu untuk berjalan-jalan di Midnight Carnival pada malam pergantian tahun 2026 ke 2027 ini. Apa pun yang sempat kamu coba malam ini, entah cuma sebentar mampir atau berkeliling sampai hampir semua sudut terbuka, semua catatanmu sudah tersimpan rapi di dalam dokumen ini.',
      model.hasMidnightLetter
        ? 'Kamu bahkan sempat membuka segel lilin The Last Midnight Letter di Sudut Rahasia. Semoga catatan kecil yang terselip di sana tetap menemanimu saat bulan-bulan baru berjalan.'
        : 'Tidak ada keharusan untuk mengejar semua hal sekaligus saat masuk tahun baru. Simpan saja bagian-bagian yang terasa hangat dan membantu langkahmu pelan-pelan.',
      'Semoga 2027 membawa hari-hari yang lebih tenang, tubuh yang sehat, dan cukup ruang buat hal-hal sederhana yang bikin kamu betah menjalaninya.',
    ];

    const letterWidth = CONTENT_W - 36;
    const measuredParas = paragraphs.map((p) =>
      this.measureWrapped(p, letterWidth, `400 10.6px ${FONT_SERIF}`)
    );
    const totalLinesH = measuredParas.reduce((sum, ls) => sum + ls.length * 16 + 10, 0);
    const boxH = 22 + totalLinesH + 54;

    // Measure full letter box FIRST so Section 07 heading and letter NEVER split across pages
    await this.drawSectionHeading('07', 'A Letter from Midnight', boxH + 12);
    const bx = MARGIN_X;
    const by = this.y;

    if (!this.dryRun) {
      const ctx = this.ctx;
      ctx.save();
      ctx.fillStyle = PALETTE.panelTint;
      ctx.fillRect(bx, by, CONTENT_W, boxH);
      ctx.fillStyle = PALETTE.burgundy;
      ctx.fillRect(bx, by, CONTENT_W, 2.5);

      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      let cy = by + 20;

      measuredParas.forEach((lines, pIdx) => {
        ctx.fillStyle = pIdx === 0 ? PALETTE.navy : PALETTE.ink;
        ctx.font = pIdx === 0 ? `italic 700 11.5px ${FONT_SERIF}` : `400 10.6px ${FONT_SERIF}`;
        lines.forEach((ln) => {
          ctx.fillText(ln, bx + 18, cy);
          cy += 16;
        });
        cy += 10;
      });

      // Quiet signature
      cy += 4;
      ctx.fillStyle = PALETTE.inkMuted;
      ctx.font = `italic 500 10px ${FONT_SERIF}`;
      ctx.fillText('Sampai jumpa di 2027,', bx + 18, cy);

      ctx.fillStyle = PALETTE.burgundy;
      ctx.font = `italic 700 12.5px ${FONT_SERIF}`;
      ctx.fillText('Penjaga Gerbang Malam, MIDNIGHT CARNIVAL', bx + 18, cy + 16);

      ctx.fillStyle = PALETTE.inkLight;
      ctx.font = `600 8px ${FONT_SERIF}`;
      drawTrackedText(ctx, 'WHERE THE NIGHT BECOMES A LITTLE MORE MAGICAL.', bx + 18, cy + 37, 1.3, 'left');
      ctx.restore();
    }

    this.y = by + boxH + 12;
  }

  async renderAll(model) {
    await this.startFirstPage();
    this.drawDocumentMasthead();
    await this.renderSection01(model);
    await this.renderSection02(model);
    await this.renderSection03(model);
    await this.renderSection04(model);
    await this.renderSection05(model);
    await this.renderSection06(model);
    await this.renderSection07(model);
    return this.finish();
  }
}

async function loadPdfAssets() {
  const [headerStar, ...stampImgs] = await Promise.all([
    safeLoadAsset('orn_multi_point_star'),
    ...APP_CONFIG.stamps.map((st) => safeLoadAsset(st.assetId)),
  ]);
  const stamps = {};
  APP_CONFIG.stamps.forEach((st, idx) => {
    stamps[st.id] = stampImgs[idx] || null;
  });
  return { headerStar, stamps };
}

/**
 * Generates the complete MY MIDNIGHT CARNIVAL RECORD PDF Blob from a visitor state object.
 * @returns {Promise<{blob: Blob, filename: string, pageCount: number, model: object}>}
 */
export async function generateCarnivalRecordPdf(state) {
  await ensureExportFonts();
  const model = buildArchiveModel(state);
  const assets = await loadPdfAssets();

  // Pass 1: Accurate dry-run pagination to determine exact total page count
  const measurePass = new ArchivalPdfSession({ assets, totalPages: 1, dryRun: true });
  const { pageCount } = await measurePass.renderAll(model);

  // Pass 2: Full high-DPI archival rendering with exact Page X of Y footers
  const renderPass = new ArchivalPdfSession({ assets, totalPages: pageCount, dryRun: false });
  const { pages } = await renderPass.renderAll(model);

  const blob = buildMultiPagePdf(pages, {
    title: `My Midnight Carnival Record - ${model.visitorName}`,
    author: model.visitorName,
    subject: 'Personalized Visitor Archive for MIDNIGHT CARNIVAL 2026-2027',
    creator: 'MIDNIGHT CARNIVAL 2026-2027',
  });

  return {
    blob,
    filename: sanitizeRecordFilename(model.visitorName),
    pageCount: pages.length,
    model,
  };
}

/**
 * Generates and downloads MY MIDNIGHT CARNIVAL RECORD PDF directly in the visitor's browser.
 */
export async function downloadCarnivalRecordPdf(state) {
  const result = await generateCarnivalRecordPdf(state);
  triggerPdfDownload(result.blob, result.filename);
  return result;
}
