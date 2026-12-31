/**
 * MIDNIGHT CARNIVAL - Illustrated Admission Ticket Component + Matching Canvas PNG Exporter
 *
 * Uses a unified SVG coordinate layer (`viewBox="0 0 1405 642"`) locked 1:1 over the
 * approved `admission_ticket_blank.png` artwork so curved ribbon text (`<textPath>`),
 * archival detail columns, and right detachable stub remain pixel-aligned at every
 * screen size from mobile to desktop.
 */

import { assetLoader } from '../core/asset-loader.js';
import { escapeHtml, loadImage } from '../core/utils.js';

const TICKET_W = 1405;
const TICKET_H = 642;

// Exact quadratic Bezier measured from the painted top scroll ribbon of admission_ticket_blank.png
// (Ribbon center X = 545.0, vertical cream midline y = 95.5 at apex, y = 118 at x=380/710)
const RIBBON_P0 = { x: 332, y: 134 };
const RIBBON_P1 = { x: 545, y: 76 };
const RIBBON_P2 = { x: 758, y: 134 };
const RIBBON_PATH_D = `M ${RIBBON_P0.x},${RIBBON_P0.y} Q ${RIBBON_P1.x},${RIBBON_P1.y} ${RIBBON_P2.x},${RIBBON_P2.y}`;

/**
 * Normalizes any stored ticket serial into:
 *   - `code`: bare unique number (e.g. "27N4K9")
 *   - `full`: "MC-27N4K9"
 */
export function parseTicketSerial(rawId = '') {
  const cleaned = String(rawId || '270001')
    .trim()
    .toUpperCase()
    .replace(/^MC[-\s]?/i, '')
    .replace(/[^A-Z0-9]/g, '');
  const code = cleaned || '270001';
  return {
    code,
    full: `MC-${code}`,
  };
}

/**
 * Computes balanced serif display font size inside the 1405x642 coordinate system
 * so short and long visitor names preserve vintage ticket hierarchy without overflow.
 */
export function computeTicketNameFontSize(name = '') {
  const len = String(name || '').trim().length;
  if (len <= 12) return 54;
  if (len <= 17) return 46;
  if (len <= 22) return 39;
  if (len <= 27) return 33;
  return 28;
}

/**
 * Updates the live SVG ticket preview visitor name & responsive font size while typing.
 */
export function updateTicketPreviewName(containerEl, name) {
  const el = containerEl?.querySelector('[data-ticket-visitor-name]');
  if (!el) return;
  const display = String(name || '').trim() || 'Namamu di Sini';
  el.textContent = display;
  el.setAttribute('font-size', String(computeTicketNameFontSize(display)));
}

let ticketSvgUid = 0;

export function renderIllustratedTicketMarkup({ visitorName, ticketId }) {
  const ticketArtUrl =
    assetLoader.getUrl('admission_ticket_blank') ||
    './public/assets/extracted/tickets_passport/admission_ticket_blank.png';

  const displayName = String(visitorName || '').trim() || 'Tamu Tengah Malam';
  const safeName = escapeHtml(displayName);
  const { code, full } = parseTicketSerial(ticketId);
  const safeCode = escapeHtml(code);
  const safeFull = escapeHtml(full);
  const nameSize = computeTicketNameFontSize(displayName);

  ticketSvgUid += 1;
  const pathId = `mcTicketRibbonPath_${ticketSvgUid}`;

  return `
    <div class="illustrated-ticket" aria-label="Tiket Masuk Resmi Midnight Carnival atas nama ${safeName}">
      <img
        class="illustrated-ticket__art"
        src="${ticketArtUrl}"
        width="${TICKET_W}"
        height="${TICKET_H}"
        alt="Ilustrasi Tiket Masuk Midnight Carnival"
      >
      <svg
        class="illustrated-ticket__svg"
        viewBox="0 0 ${TICKET_W} ${TICKET_H}"
        role="img"
        aria-label="MIDNIGHT CARNIVAL Official Admission Ticket, ${safeName}, ${safeFull}"
      >
        <defs>
          <path id="${pathId}" d="${RIBBON_PATH_D}" fill="none" />
        </defs>

        <!-- TOP CURVED RIBBON (aligned directly to the painted ribbon's arch & center X=545) -->
        <text class="ticket-svg__ribbon">
          <textPath href="#${pathId}" startOffset="50%" text-anchor="middle">MIDNIGHT CARNIVAL</textPath>
        </text>

        <!-- SMALL EVENT LABEL -->
        <text x="542" y="186" text-anchor="middle" class="ticket-svg__event-label">NEW YEAR'S EVE 2026–2027</text>

        <!-- MAIN ADMISSION LABEL -->
        <text x="542" y="220" text-anchor="middle" class="ticket-svg__admission-label">OFFICIAL ADMISSION TICKET</text>

        <!-- Archival upper hairline rule -->
        <line x1="252" y1="242" x2="832" y2="242" class="ticket-svg__rule" />

        <!-- VISITOR NAME (centered in main cream display panel, dynamically sized) -->
        <text
          x="542"
          y="302"
          text-anchor="middle"
          font-size="${nameSize}"
          class="ticket-svg__visitor"
          data-ticket-visitor-name
        >${safeName}</text>

        <!-- EVENT DATE -->
        <text x="542" y="346" text-anchor="middle" class="ticket-svg__date">31 DECEMBER 2026</text>

        <!-- Archival detail section top hairline rule -->
        <line x1="210" y1="372" x2="874" y2="372" class="ticket-svg__rule" />

        <!-- DETAIL SECTION (4-column vintage archival ledger inside main panel) -->
        <g class="ticket-svg__details">
          <!-- Column 1: ADMISSION / GENERAL -->
          <text x="284" y="402" text-anchor="middle" class="ticket-svg__detail-key">ADMISSION</text>
          <text x="284" y="428" text-anchor="middle" class="ticket-svg__detail-val">GENERAL</text>

          <line x1="364" y1="386" x2="364" y2="442" class="ticket-svg__vrule" />

          <!-- Column 2: GATE / NO. 01 -->
          <text x="434" y="402" text-anchor="middle" class="ticket-svg__detail-key">GATE</text>
          <text x="434" y="428" text-anchor="middle" class="ticket-svg__detail-val">NO. 01</text>

          <line x1="504" y1="386" x2="504" y2="442" class="ticket-svg__vrule" />

          <!-- Column 3: TICKET NUMBER / MC-[UNIQUE NUMBER] -->
          <text x="612" y="402" text-anchor="middle" class="ticket-svg__detail-key">TICKET NUMBER</text>
          <text x="612" y="428" text-anchor="middle" class="ticket-svg__detail-serial" data-ticket-serial>${safeFull}</text>

          <line x1="720" y1="386" x2="720" y2="442" class="ticket-svg__vrule" />

          <!-- Column 4: VALIDITY / ONE NIGHT -->
          <text x="796" y="402" text-anchor="middle" class="ticket-svg__detail-key">VALIDITY</text>
          <text x="796" y="428" text-anchor="middle" class="ticket-svg__detail-val">ONE NIGHT</text>
        </g>

        <!-- Archival detail section bottom hairline rule -->
        <line x1="210" y1="454" x2="874" y2="454" class="ticket-svg__rule" />

        <!-- BOTTOM SMALL PRINT -->
        <text x="542" y="494" text-anchor="middle" class="ticket-svg__smallprint">PRESENT THIS TICKET AT THE GRAND ENTRANCE</text>

        <!-- RIGHT DETACHABLE STUB (inside cream panel x=1127..1300, y=118..525, cx=1213.5) -->
        <g class="ticket-svg__stub">
          <text x="1213.5" y="184" text-anchor="middle" class="ticket-svg__stub-head">ADMISSION</text>

          <line x1="1162" y1="210" x2="1265" y2="210" class="ticket-svg__rule" />

          <text x="1213.5" y="264" text-anchor="middle" class="ticket-svg__stub-no-lbl">NO.</text>
          <text x="1213.5" y="294" text-anchor="middle" class="ticket-svg__stub-no-val" data-ticket-stub-serial>${safeCode}</text>

          <line x1="1162" y1="324" x2="1265" y2="324" class="ticket-svg__rule" />

          <text x="1213.5" y="368" text-anchor="middle" class="ticket-svg__stub-gate">GATE 01</text>

          <line x1="1162" y1="402" x2="1265" y2="402" class="ticket-svg__rule" />

          <text x="1213.5" y="448" text-anchor="middle" class="ticket-svg__stub-keep">KEEP THIS</text>
          <text x="1213.5" y="470" text-anchor="middle" class="ticket-svg__stub-keep">TICKET</text>
        </g>
      </svg>
    </div>
  `;
}

/**
 * Helper: evaluate point & tangent angle along quadratic Bezier curve at parameter t in [0, 1].
 */
function evalQuadBezier(p0, p1, p2, t) {
  const mt = 1 - t;
  const x = mt * mt * p0.x + 2 * mt * t * p1.x + t * t * p2.x;
  const y = mt * mt * p0.y + 2 * mt * t * p1.y + t * t * p2.y;
  const dx = 2 * mt * (p1.x - p0.x) + 2 * t * (p2.x - p1.x);
  const dy = 2 * mt * (p1.y - p0.y) + 2 * t * (p2.y - p1.y);
  return { x, y, angle: Math.atan2(dy, dx) };
}

/**
 * Draws centered curved text along a quadratic Bezier path on an HTML Canvas,
 * matching SVG `<textPath startOffset="50%" text-anchor="middle">` accurately.
 */
function drawCurvedTextOnCanvas(ctx, text, p0, p1, p2, letterSpacing = 2.4) {
  // Build arc-length lookup table along Bezier
  const steps = 200;
  const lut = [{ t: 0, s: 0, ...evalQuadBezier(p0, p1, p2, 0) }];
  let totalLen = 0;
  for (let i = 1; i <= steps; i += 1) {
    const t = i / steps;
    const pt = evalQuadBezier(p0, p1, p2, t);
    const prev = lut[i - 1];
    totalLen += Math.hypot(pt.x - prev.x, pt.y - prev.y);
    lut.push({ t, s: totalLen, ...pt });
  }

  const pointAtDist = (dist) => {
    const clamped = Math.max(0, Math.min(totalLen, dist));
    for (let i = 1; i < lut.length; i += 1) {
      if (lut[i].s >= clamped) {
        const a = lut[i - 1];
        const b = lut[i];
        const frac = (clamped - a.s) / Math.max(1e-5, b.s - a.s);
        return {
          x: a.x + (b.x - a.x) * frac,
          y: a.y + (b.y - a.y) * frac,
          angle: a.angle + (b.angle - a.angle) * frac,
        };
      }
    }
    return lut[lut.length - 1];
  };

  const chars = [...text];
  const widths = chars.map((ch) => ctx.measureText(ch).width);
  const textWidth = widths.reduce((sum, w) => sum + w, 0) + letterSpacing * Math.max(0, chars.length - 1);
  let cursor = (totalLen - textWidth) / 2;

  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';

  chars.forEach((ch, idx) => {
    const w = widths[idx];
    const pt = pointAtDist(cursor + w / 2);
    ctx.save();
    ctx.translate(pt.x, pt.y);
    ctx.rotate(pt.angle);
    ctx.fillText(ch, 0, 0);
    ctx.restore();
    cursor += w + letterSpacing;
  });
}

/**
 * Generates and downloads a crisp high-resolution PNG of the visitor's personalized
 * Admission Ticket matching the live curved-ribbon SVG ticket 1:1.
 */
export async function renderAdmissionTicketToCanvas({ visitorName, ticketId }) {
  try {
    if (document.fonts && document.fonts.ready) await document.fonts.ready;
  } catch {
    // non-fatal
  }
  const ticketArtUrl =
    assetLoader.getUrl('admission_ticket_blank') ||
    './public/assets/extracted/tickets_passport/admission_ticket_blank.png';

  const img = await loadImage(ticketArtUrl);
  const canvas = document.createElement('canvas');
  canvas.width = TICKET_W;
  canvas.height = TICKET_H;
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  ctx.clearRect(0, 0, TICKET_W, TICKET_H);
  ctx.drawImage(img, 0, 0, TICKET_W, TICKET_H);

  const displayName = String(visitorName || '').trim() || 'Tamu Tengah Malam';
  const { code, full } = parseTicketSerial(ticketId);

  // 1. TOP CURVED RIBBON: MIDNIGHT CARNIVAL (optically centered inside painted ribbon band)
  ctx.fillStyle = '#4A1427';
  ctx.font = '700 28px "Cinzel Decorative", "Playfair Display", Georgia, serif';
  drawCurvedTextOnCanvas(ctx, 'MIDNIGHT CARNIVAL', RIBBON_P0, RIBBON_P1, RIBBON_P2, 2.2);

  // 2. SMALL EVENT LABEL (optically centered at main cream panel x = 541)
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#641F38';
  ctx.font = '700 16px "Playfair Display", Georgia, serif';
  ctx.fillText("NEW YEAR'S EVE 2026–2027", 541, 188);

  // 3. MAIN ADMISSION LABEL
  ctx.fillStyle = '#2A1D28';
  ctx.font = '700 21px "Playfair Display", Georgia, serif';
  ctx.fillText('OFFICIAL ADMISSION TICKET', 541, 222);

  // Upper rule
  ctx.strokeStyle = 'rgba(100, 31, 56, 0.34)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(250, 244);
  ctx.lineTo(832, 244);
  ctx.stroke();

  // 4. VISITOR NAME (auto-scaled to stay clear of ornaments)
  let nameSize = computeTicketNameFontSize(displayName);
  ctx.font = `700 ${nameSize}px "Playfair Display", Georgia, serif`;
  while (ctx.measureText(displayName).width > 640 && nameSize > 22) {
    nameSize -= 2;
    ctx.font = `700 ${nameSize}px "Playfair Display", Georgia, serif`;
  }
  ctx.fillStyle = '#202A50';
  ctx.fillText(displayName, 541, 304);

  // 5. EVENT DATE
  ctx.fillStyle = '#641F38';
  ctx.font = '700 18px "Playfair Display", Georgia, serif';
  ctx.fillText('31 DECEMBER 2026', 541, 348);

  // Detail section rules
  ctx.beginPath();
  ctx.moveTo(210, 374);
  ctx.lineTo(872, 374);
  ctx.moveTo(210, 456);
  ctx.lineTo(872, 456);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(100, 31, 56, 0.24)';
  ctx.lineWidth = 1.2;
  [363, 503, 719].forEach((vx) => {
    ctx.beginPath();
    ctx.moveTo(vx, 388);
    ctx.lineTo(vx, 444);
    ctx.stroke();
  });

  // 6. DETAIL SECTION
  const cols = [
    { x: 284, key: 'ADMISSION', val: 'GENERAL', mono: false },
    { x: 433, key: 'GATE', val: 'NO. 01', mono: false },
    { x: 611, key: 'TICKET NUMBER', val: full, mono: true },
    { x: 795, key: 'VALIDITY', val: 'ONE NIGHT', mono: false },
  ];
  cols.forEach((col) => {
    ctx.fillStyle = '#7A545E';
    ctx.font = '700 12.5px "Playfair Display", Georgia, serif';
    ctx.fillText(col.key, col.x, 404);

    ctx.fillStyle = col.mono ? '#641F38' : '#202A50';
    ctx.font = col.mono
      ? '700 18.5px Consolas, "Courier New", monospace'
      : '700 19px "Playfair Display", Georgia, serif';
    ctx.fillText(col.val, col.x, 430);
  });

  // 7. BOTTOM SMALL PRINT
  ctx.fillStyle = '#5D444C';
  ctx.font = '600 13.5px "Playfair Display", Georgia, serif';
  ctx.fillText('PRESENT THIS TICKET AT THE GRAND ENTRANCE', 541, 496);

  // 8. RIGHT DETACHABLE STUB (optically centered inside x=1135..1291 => cx=1213)
  ctx.strokeStyle = 'rgba(100, 31, 56, 0.34)';
  ctx.lineWidth = 1.3;
  [212, 326, 404].forEach((ry) => {
    ctx.beginPath();
    ctx.moveTo(1162, ry);
    ctx.lineTo(1264, ry);
    ctx.stroke();
  });

  ctx.fillStyle = '#641F38';
  ctx.font = '700 18px "Playfair Display", Georgia, serif';
  ctx.fillText('ADMISSION', 1213, 186);

  ctx.fillStyle = '#7A545E';
  ctx.font = '700 14px "Playfair Display", Georgia, serif';
  ctx.fillText('NO.', 1213, 266);

  ctx.fillStyle = '#202A50';
  ctx.font = '700 20px Consolas, "Courier New", monospace';
  ctx.fillText(code, 1213, 296);

  ctx.fillStyle = '#4A1427';
  ctx.font = '700 19px "Playfair Display", Georgia, serif';
  ctx.fillText('GATE 01', 1213, 370);

  ctx.fillStyle = '#5D444C';
  ctx.font = '700 14px "Playfair Display", Georgia, serif';
  ctx.fillText('KEEP THIS', 1213, 450);
  ctx.fillText('TICKET', 1213, 472);

  return canvas;
}

export async function downloadAdmissionTicketPng({ visitorName, ticketId }) {
  const canvas = await renderAdmissionTicketToCanvas({ visitorName, ticketId });
  const displayName = String(visitorName || '').trim() || 'Tamu Tengah Malam';
  const dataUrl = canvas.toDataURL('image/png');
  const link = document.createElement('a');
  const slug = displayName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'visitor';
  link.download = `midnight-carnival-ticket-${slug}.png`;
  link.href = dataUrl;
  link.click();
}
