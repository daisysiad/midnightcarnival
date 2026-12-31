/**
 * MIDNIGHT CARNIVAL - Tarot Engine (78-Card Text-Based System)
 * Handles Fisher-Yates shuffling, non-duplicate draws, upright/reversed orientations,
 * personalized Indonesian reading summaries, sessionStorage persistence, and PNG Keepsake export.
 */

import { TAROT_DECK } from '../../data/tarot/tarot-deck.js';
import { getSpreadById } from '../../data/tarot/tarot-spreads.js';
import { storage } from '../core/storage.js';
import {
  createHiResCanvas,
  drawFourPointStar,
  drawOrnamentalRule,
  drawPaperGrain,
  ensureExportFonts,
  fitFontSize,
  safeLoadAsset,
  slugifyVisitor,
  triggerPngDownload,
  wrapLines,
} from '../keepsakes/export-utils.js';

const SESSION_KEY = 'activeTarotReading';

function shuffleCards(list) {
  const arr = [...list];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function createTarotReading(spreadId, { question = '', visitorName = 'Tamu Tengah Malam' } = {}) {
  const spread = getSpreadById(spreadId);
  const shuffled = shuffleCards(TAROT_DECK);
  const picked = shuffled.slice(0, spread.count);

  const drawnCards = picked.map((card, i) => {
    const orientation = Math.random() < 0.32 ? 'reversed' : 'upright';
    const pos = spread.positions[i];
    return {
      positionIndex: i,
      positionTitle: pos.title,
      positionMeaning: pos.meaning,
      cardId: card.id,
      numeral: card.numeral,
      name: card.name,
      titleId: card.titleId,
      arcana: card.arcana,
      suit: card.suit,
      suitId: card.suitId,
      glyph: card.glyph,
      imageUrl: card.imageUrl,
      keywords: card.keywords,
      orientation,
      interpretation: orientation === 'upright' ? card.upright : card.reversed,
      revealed: false,
    };
  });

  const reading = {
    readingId: `TAROT-${Date.now().toString(36).toUpperCase()}`,
    spreadId: spread.id,
    spreadTitle: spread.title,
    spreadSubtitle: spread.subtitleId,
    question: String(question || '').trim().slice(0, 120),
    visitorName,
    createdAt: new Date().toISOString(),
    cards: drawnCards,
    summary: buildReadingSummary(drawnCards, spread, visitorName),
    savedToHistory: false,
  };

  saveActiveSessionReading(reading);
  return reading;
}

function buildReadingSummary(drawnCards, spread, visitorName) {
  const majorCount = drawnCards.filter((c) => c.arcana === 'Major Arcana').length;
  const revCount = drawnCards.filter((c) => c.orientation === 'reversed').length;
  const first = drawnCards[0];
  const last = drawnCards[drawnCards.length - 1];

  let tone = '';
  if (majorCount >= Math.ceil(drawnCards.length / 2)) {
    tone = 'Cukup banyak kartu Major Arcana yang muncul, artinya tahun baru ini kelihatannya bakal jadi fase yang cukup berkesan buatmu.';
  } else {
    tone = 'Kartu yang muncul kebanyakan dari Minor Arcana, jadi kuncinya ada di pilihan dan kebiasaan kecilmu sehari-hari di 2027.';
  }

  let balance = '';
  if (revCount === 0) {
    balance = 'Semua kartunya kebuka tegak, tanda alurnya lagi cukup lancar buat langsung dijalanin.';
  } else if (revCount === drawnCards.length) {
    balance = 'Karena kartunya pada kebalik, mungkin sekarang waktunya slow down sebentar dan beresin dulu hal-hal di dalam diri.';
  } else {
    balance = 'Campuran kartu tegak dan terbalik ini ngingetin buat tetap seimbang antara gas jalan terus dan kasih jeda buat diri sendiri.';
  }

  if (spread.count === 1) {
    const theme = (first.keywords && first.keywords[0]) || '';
    return `${visitorName}, kartu ${first.name} (${first.orientation === 'upright' ? 'Tegak' : 'Terbalik'}) yang nemenin kamu malam ini. ${tone}${theme ? ` Tema utamanya: ${theme}.` : ''}`;
  }

  return `${visitorName}, bacaan ${spread.title} ini dibuka sama ${first.name} dan ditutup di ${last.name}. ${tone} ${balance}`;
}

export function loadActiveSessionReading() {
  const sess = storage.loadSession();
  const r = sess[SESSION_KEY];
  if (!r || !Array.isArray(r.cards) || r.cards.length === 0) return null;
  return r;
}

export function saveActiveSessionReading(reading) {
  const sess = storage.loadSession();
  if (reading) {
    sess[SESSION_KEY] = reading;
  } else {
    delete sess[SESSION_KEY];
  }
  storage.saveSession(sess);
}

/**
 * Renders an editorial, text-based Tarot Reading Record PNG onto warm antique archival parchment
 * with deep midnight & burgundy ornamental framing (zero empty boxes, zero pasted card photos).
 * Every card position directly pairs its numeral medallion, card title, orientation, and full interpretation.
 */
export async function renderTarotKeepsakeToCanvas(reading) {
  await ensureExportFonts();
  const rawCards = Array.isArray(reading?.cards) ? reading.cards : [];
  // Hydrate numeral/interpretation from canonical 78-card TAROT_DECK if exported from older saved history
  const cards = rawCards.map((c) => {
    const deckCard =
      TAROT_DECK.find((d) => (c.cardId && d.id === c.cardId) || (c.name && d.name === c.name)) || null;
    const isRev = c.orientation === 'reversed';
    return {
      ...c,
      numeral: c.numeral && c.numeral !== '✦' ? c.numeral : deckCard?.numeral || '✦',
      interpretation:
        String(c.interpretation || '').trim() ||
        (deckCard ? (isRev ? deckCard.reversed : deckCard.upright) : ''),
    };
  });
  const count = Math.max(1, cards.length);
  const W = 1080;
  const H = count === 1 ? 1320 : count <= 3 ? 1560 : count <= 5 ? 1820 : 2060;

  const { canvas, ctx } = createHiResCanvas(W, H);

  // 1. Deep midnight outer folio mat + warm cream archival stationery interior
  ctx.fillStyle = '#181F3D';
  ctx.fillRect(0, 0, W, H);

  const pad = 34;
  const paperGrad = ctx.createLinearGradient(0, pad, 0, H - pad);
  paperGrad.addColorStop(0, '#F7EFE0');
  paperGrad.addColorStop(0.5, '#F4EAD6');
  paperGrad.addColorStop(1, '#EFE2C8');
  ctx.fillStyle = paperGrad;
  ctx.fillRect(pad, pad, W - pad * 2, H - pad * 2);
  drawPaperGrain(ctx, pad, pad, W - pad * 2, H - pad * 2, 0.032);

  // Crisp double vintage burgundy & brass folio border
  ctx.strokeStyle = '#5D1E34';
  ctx.lineWidth = 4;
  ctx.strokeRect(pad + 14, pad + 14, W - (pad + 14) * 2, H - (pad + 14) * 2);
  ctx.strokeStyle = '#C49547';
  ctx.lineWidth = 1.6;
  ctx.strokeRect(pad + 24, pad + 24, W - (pad + 24) * 2, H - (pad + 24) * 2);

  // Subtle ornamental corner stars
  [
    [pad + 48, pad + 48],
    [W - pad - 48, pad + 48],
    [pad + 48, H - pad - 48],
    [W - pad - 48, H - pad - 48],
  ].forEach(([sx, sy]) => drawFourPointStar(ctx, sx, sy, 8, '#B8893D'));

  // 2. Top Parlour Crest & Header
  const crestImg = await safeLoadAsset('orn_crescent_filigree');
  let headerY = 112;
  if (crestImg) {
    const maxH = 74;
    const sc = maxH / Math.max(1, crestImg.naturalHeight);
    const cw = Math.round(crestImg.naturalWidth * sc);
    ctx.drawImage(crestImg, Math.round((W - cw) / 2), 78, cw, maxH);
    headerY = 178;
  }

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#641F38';
  ctx.font = '700 17px "Playfair Display", Georgia, serif';
  ctx.fillText('THE TAROT PARLOUR   MIDNIGHT CARNIVAL', W * 0.5, headerY);

  ctx.fillStyle = '#202A50';
  ctx.font = '700 48px "Cinzel Decorative", "Playfair Display", Georgia, serif';
  ctx.fillText('MY TAROT OF 2027', W * 0.5, headerY + 52);

  const safeName = String(reading?.visitorName || 'Tamu Tengah Malam').trim();
  const spreadTitle = String(reading?.spreadTitle || 'Pembacaan Tarot').trim();
  const subLine = `${spreadTitle} untuk ${safeName}`;
  fitFontSize(ctx, subLine, W * 0.76, 25, 18, '"Playfair Display", Georgia, serif', '600', 'italic');
  ctx.fillStyle = '#641F38';
  ctx.fillText(subLine, W * 0.5, headerY + 102);

  let sectionTop = headerY + 138;
  if (reading?.question) {
    ctx.fillStyle = '#5D444C';
    ctx.font = 'italic 400 19px "Playfair Display", Georgia, serif';
    const qLines = wrapLines(ctx, `“${reading.question}”`, W * 0.72).slice(0, 2);
    qLines.forEach((ln, idx) => {
      ctx.fillText(ln, W * 0.5, sectionTop + idx * 26);
    });
    sectionTop += qLines.length * 26 + 18;
  }

  drawOrnamentalRule(ctx, W * 0.5, sectionTop, 260, 'rgba(184, 137, 61, 0.72)');
  sectionTop += 34;

  // 3. Per-Card Editorial Reading Sections (NO empty dark boxes, NO pasted card photos)
  const footerReserve = 248;
  const availH = H - footerReserve - sectionTop;
  const rowGap = count <= 3 ? 26 : 16;
  const perSlotH = (availH - rowGap * Math.max(0, count - 1)) / count;

  const leftColX = 112;
  const medallionCx = 160;
  const textColX = 238;
  const textColMaxW = W - textColX - 110;

  let curY = sectionTop;

  cards.forEach((card, idx) => {
    const slotMidY = curY + perSlotH * 0.46;
    const isRev = card.orientation === 'reversed';
    const orientLabel = isRev ? 'Terbalik' : 'Tegak';

    // Subtle vintage numeral emblem medallion on the left (pure typography + brass ring)
    const medR = count <= 3 ? 42 : count <= 5 ? 34 : 28;
    ctx.save();
    ctx.strokeStyle = isRev ? '#A64652' : '#5D1E34';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(medallionCx, slotMidY, medR, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(184, 137, 61, 0.75)';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.arc(medallionCx, slotMidY, medR - 6, 0, Math.PI * 2);
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#202A50';
    ctx.font = `700 ${count <= 3 ? 26 : 21}px "Cinzel Decorative", Georgia, serif`;
    ctx.fillText(String(card.numeral || idx + 1), medallionCx, slotMidY);

    // Orientation tucked gracefully right below the medallion
    ctx.fillStyle = isRev ? '#9E3847' : '#641F38';
    ctx.font = `italic 700 ${count <= 3 ? 16 : 14}px "Playfair Display", Georgia, serif`;
    ctx.fillText(orientLabel, medallionCx, slotMidY + medR + 20);
    ctx.restore();

    // Right reading column: Position -> Card Title -> Full Interpretation
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';

    const posPx = count <= 3 ? 16 : 14;
    const namePx = count === 1 ? 38 : count <= 3 ? 32 : count <= 5 ? 26 : 22;
    let bodyPx = count === 1 ? 24 : count <= 3 ? 20 : count <= 5 ? 18 : 16;

    const interpText =
      String(card.interpretation || '').trim() ||
      (card.titleId ? `Simbol ${card.titleId} hadir sebagai cerminan langkahmu di 2027.` : 'Simbol ini mengajakmu melangkah lebih sadar di 2027.');

    // Auto-fit interpretation cleanly inside this card's allocated height
    const maxLines = count === 1 ? 7 : count <= 3 ? 5 : count <= 5 ? 3 : 2;
    let interpLines = [];
    let bodyLineH = Math.round(bodyPx * 1.46);
    for (let attempt = 0; attempt < 6; attempt += 1) {
      ctx.font = `400 ${bodyPx}px "Playfair Display", Georgia, serif`;
      interpLines = wrapLines(ctx, interpText, textColMaxW);
      bodyLineH = Math.round(bodyPx * 1.46);
      if (interpLines.length <= maxLines || bodyPx <= 14) break;
      bodyPx -= 1;
    }
    const shownLines = interpLines.slice(0, maxLines);
    const blockH = posPx + 10 + namePx + 14 + shownLines.length * bodyLineH;
    let yLine = curY + Math.max(16, (perSlotH - blockH) / 2) + posPx;

    ctx.fillStyle = '#7A545E';
    ctx.font = `700 ${posPx}px "Playfair Display", Georgia, serif`;
    ctx.fillText(String(card.positionTitle || `Kartu ${idx + 1}`).toUpperCase(), textColX, yLine);

    yLine += namePx + 6;
    ctx.fillStyle = '#202A50';
    ctx.font = `700 ${namePx}px "Cinzel Decorative", "Playfair Display", Georgia, serif`;
    ctx.fillText(String(card.name || 'Kartu Tarot'), textColX, yLine);

    yLine += 26;
    ctx.fillStyle = '#2A1F28';
    ctx.font = `400 ${bodyPx}px "Playfair Display", Georgia, serif`;
    shownLines.forEach((ln, li) => {
      ctx.fillText(ln, textColX, yLine + li * bodyLineH);
    });

    // Subtle divider between cards (not after last card)
    if (idx < count - 1) {
      const sepY = curY + perSlotH + rowGap / 2;
      ctx.strokeStyle = 'rgba(100, 31, 56, 0.2)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(leftColX, sepY);
      ctx.lineTo(W - leftColX, sepY);
      ctx.stroke();
    }

    curY += perSlotH + rowGap;
  });

  // 4. Concise Closing Reflection & Reader Attribution
  const sumRuleY = H - 224;
  drawOrnamentalRule(ctx, W * 0.5, sumRuleY, 220, 'rgba(184, 137, 61, 0.72)');

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const summaryText = String(reading?.summary || '').trim();
  if (summaryText) {
    let sumPx = 20;
    ctx.font = `italic 500 ${sumPx}px "Playfair Display", Georgia, serif`;
    let sumLines = wrapLines(ctx, summaryText, W - 210);
    while (sumLines.length > 3 && sumPx > 15) {
      sumPx -= 1;
      ctx.font = `italic 500 ${sumPx}px "Playfair Display", Georgia, serif`;
      sumLines = wrapLines(ctx, summaryText, W - 210);
    }
    ctx.fillStyle = '#4A1427';
    const sumLineH = Math.round(sumPx * 1.44);
    const sumStartY = sumRuleY + 42;
    sumLines.slice(0, 3).forEach((ln, i) => {
      ctx.fillText(ln, W * 0.5, sumStartY + i * sumLineH);
    });
  }

  ctx.fillStyle = '#641F38';
  ctx.font = '700 17px "Playfair Display", Georgia, serif';
  ctx.fillText('Dibacakan oleh Reeveina Yemimavé   Midnight Carnival', W * 0.5, H - 86);

  return canvas;
}

export async function downloadTarotKeepsakePng(reading) {
  const canvas = await renderTarotKeepsakeToCanvas(reading);
  triggerPngDownload(canvas, `midnight-carnival-tarot-${slugifyVisitor(reading?.visitorName)}.png`);
}
