/**
 * MIDNIGHT CARNIVAL - Carnival Passport Booklet Exporter (1640 x 1080 Open Spread PNG)
 * Renders the approved open burgundy-leather illustrated passport booklet:
 * - Left page (01): Official visitor identity, passport serial, active title & archival code
 * - Right page (02): Natural hand-stamped impressions for all 7 stamps directly on passport paper
 *   (unearned spaces appear as authentic dotted passport guides)
 */

import { parseTicketSerial } from '../components/ticket.js';
import { APP_CONFIG } from '../config.js';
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
} from './export-utils.js';

function drawRoundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

export async function renderPassportToCanvas(state) {
  await ensureExportFonts();
  const W = 1640;
  const H = 1080;
  const { canvas, ctx } = createHiResCanvas(W, H);

  const name = state?.profile?.name || 'Tamu Tengah Malam';
  const activeTitle = state?.profile?.activeTitle || 'Tamu Gerbang Malam';
  const serial = parseTicketSerial(state?.profile?.ticketId);
  const earnedStamps = state?.progress?.stamps || [];

  // 1. Deep midnight velvet tabletop background
  const desk = ctx.createRadialGradient(W * 0.5, H * 0.45, 120, W * 0.5, H * 0.5, W * 0.72);
  desk.addColorStop(0, '#222B54');
  desk.addColorStop(1, '#10152B');
  ctx.fillStyle = desk;
  ctx.fillRect(0, 0, W, H);

  [
    [52, 52],
    [W - 52, 52],
    [52, H - 52],
    [W - 52, H - 52],
  ].forEach(([sx, sy]) => drawFourPointStar(ctx, sx, sy, 7, 'rgba(217, 166, 78, 0.45)'));

  // 2. Open Burgundy Leather Passport Cover Backing + Cast Shadow
  const bx = 66;
  const by = 68;
  const bw = W - bx * 2;
  const bh = H - by * 2;

  ctx.save();
  ctx.shadowColor = 'rgba(4, 6, 18, 0.78)';
  ctx.shadowBlur = 46;
  ctx.shadowOffsetY = 18;
  drawRoundedRect(ctx, bx, by, bw, bh, 22);
  const leather = ctx.createLinearGradient(bx, by, bx, by + bh);
  leather.addColorStop(0, '#6B213B');
  leather.addColorStop(0.5, '#54182E');
  leather.addColorStop(1, '#3E1021');
  ctx.fillStyle = leather;
  ctx.fill();
  ctx.restore();

  ctx.save();
  drawRoundedRect(ctx, bx + 4, by + 4, bw - 8, bh - 8, 19);
  ctx.strokeStyle = 'rgba(217, 166, 78, 0.55)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();

  // 3. Open Parchment Spread Pages (Left Page 01 & Right Page 02 with center spine crease)
  const px = bx + 22;
  const py = by + 20;
  const pw = bw - 44;
  const ph = bh - 40;
  const spineX = W * 0.5;

  ctx.fillStyle = '#DCCEB2';
  drawRoundedRect(ctx, px - 5, py + 4, pw + 10, ph + 4, 12);
  ctx.fill();

  const paper = ctx.createLinearGradient(px, py, px + pw, py);
  paper.addColorStop(0, '#F3E8D1');
  paper.addColorStop(0.45, '#F8F0DF');
  paper.addColorStop(0.5, '#E2D4B7');
  paper.addColorStop(0.55, '#F8F0DF');
  paper.addColorStop(1, '#F3E8D1');
  ctx.fillStyle = paper;
  drawRoundedRect(ctx, px, py, pw, ph, 12);
  ctx.fill();
  drawPaperGrain(ctx, px, py, pw, ph, 0.032);

  const spineShade = ctx.createLinearGradient(spineX - 42, 0, spineX + 42, 0);
  spineShade.addColorStop(0, 'rgba(62, 32, 24, 0)');
  spineShade.addColorStop(0.46, 'rgba(62, 32, 24, 0.14)');
  spineShade.addColorStop(0.5, 'rgba(42, 20, 16, 0.24)');
  spineShade.addColorStop(0.54, 'rgba(62, 32, 24, 0.14)');
  spineShade.addColorStop(1, 'rgba(62, 32, 24, 0)');
  ctx.fillStyle = spineShade;
  ctx.fillRect(spineX - 42, py, 84, ph);

  ctx.save();
  ctx.strokeStyle = 'rgba(100, 31, 56, 0.35)';
  ctx.lineWidth = 1.5;
  ctx.setLineDash([12, 16]);
  ctx.beginPath();
  ctx.moveTo(spineX, py + 24);
  ctx.lineTo(spineX, py + ph - 24);
  ctx.stroke();
  ctx.restore();

  const drawPageFrame = (x0, x1) => {
    ctx.strokeStyle = 'rgba(100, 31, 56, 0.28)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(x0, py + 28, x1 - x0, ph - 56);
    ctx.strokeStyle = 'rgba(184, 137, 61, 0.35)';
    ctx.lineWidth = 1;
    ctx.strokeRect(x0 + 8, py + 36, x1 - x0 - 16, ph - 72);
  };
  drawPageFrame(px + 28, spineX - 24);
  drawPageFrame(spineX + 24, px + pw - 28);

  // LEFT PAGE (01): VISITOR IDENTITY & OFFICIAL PASSPORT PARTICULARS
  const lpLeft = px + 62;
  const lpRight = spineX - 58;
  const lpCx = (lpLeft + lpRight) / 2;
  const lpW = lpRight - lpLeft;

  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#7A545E';
  ctx.font = '700 13px "Playfair Display", Georgia, serif';
  ctx.fillText('MIDNIGHT CARNIVAL', lpLeft, py + 62);
  ctx.textAlign = 'right';
  ctx.font = '700 13px Consolas, "Courier New", monospace';
  ctx.fillText('01', lpRight, py + 62);

  const emblemImg = await safeLoadAsset('star_365th_master');
  if (emblemImg) {
    const ez = 104;
    ctx.drawImage(emblemImg, Math.round(lpCx - ez / 2), py + 86, ez, ez);
  }

  ctx.textAlign = 'center';
  ctx.fillStyle = '#202A50';
  ctx.font = '700 34px "Cinzel Decorative", "Playfair Display", Georgia, serif';
  ctx.fillText('CARNIVAL PASSPORT', lpCx, py + 224);

  ctx.fillStyle = '#641F38';
  ctx.font = 'italic 600 19px "Playfair Display", Georgia, serif';
  ctx.fillText("New Year's Eve Edition 2026–2027", lpCx, py + 260);

  drawOrnamentalRule(ctx, lpCx, py + 294, lpW * 0.4, 'rgba(184, 137, 61, 0.72)');

  const fields = [
    { key: 'NAMA PEMEGANG', val: name, kind: 'name' },
    { key: 'NOMOR PASPOR', val: serial.full, kind: 'mono' },
    { key: 'GELAR PENGUNJUNG', val: activeTitle, kind: 'italic' },
    { key: 'TANGGAL TERBIT', val: '31 Desember 2026', kind: 'serif' },
    { key: 'CAP KUNJUNGAN', val: `${earnedStamps.length} dari ${APP_CONFIG.stamps.length} cap tercatat`, kind: 'status' },
  ];

  let fy = py + 340;
  fields.forEach((f) => {
    ctx.textAlign = 'left';
    ctx.fillStyle = '#7A545E';
    ctx.font = '700 13px "Playfair Display", Georgia, serif';
    ctx.fillText(f.key, lpLeft, fy);

    if (f.kind === 'name') {
      fitFontSize(ctx, f.val, lpW, 34, 20, '"Playfair Display", Georgia, serif', '700');
      ctx.fillStyle = '#202A50';
    } else if (f.kind === 'mono') {
      ctx.font = '700 24px Consolas, "Courier New", monospace';
      ctx.fillStyle = '#641F38';
    } else if (f.kind === 'italic') {
      fitFontSize(ctx, f.val, lpW, 24, 17, '"Playfair Display", Georgia, serif', '600', 'italic');
      ctx.fillStyle = '#4A1427';
    } else if (f.kind === 'status') {
      ctx.font = '700 21px "Playfair Display", Georgia, serif';
      ctx.fillStyle = earnedStamps.length >= APP_CONFIG.stamps.length ? '#2D7B76' : '#202A50';
    } else {
      ctx.font = '600 21px "Playfair Display", Georgia, serif';
      ctx.fillStyle = '#2E1F27';
    }
    ctx.fillText(f.val, lpLeft, fy + 32);

    ctx.strokeStyle = 'rgba(100, 31, 56, 0.18)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(lpLeft, fy + 56);
    ctx.lineTo(lpRight, fy + 56);
    ctx.stroke();

    fy += 82;
  });

  const mrzName = name.toUpperCase().replace(/[^A-Z]+/g, '<').replace(/^<|<$/g, '').slice(0, 18) || 'GUEST';
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(74, 20, 39, 0.52)';
  ctx.font = '600 15px Consolas, "Courier New", monospace';
  ctx.fillText(`P<MC27<<${mrzName}<<<<${serial.code}<<20262027`, lpCx, py + ph - 66);

  // RIGHT PAGE (02): NATURAL HAND-STAMPED PASSPORT PAGE (ALL 7 STAMPS)
  const rpLeft = spineX + 58;
  const rpRight = px + pw - 62;
  const rpW = rpRight - rpLeft;

  ctx.textAlign = 'left';
  ctx.fillStyle = '#7A545E';
  ctx.font = '700 13px "Playfair Display", Georgia, serif';
  ctx.fillText('HALAMAN CAP KUNJUNGAN', rpLeft, py + 62);
  ctx.textAlign = 'right';
  ctx.font = '700 13px Consolas, "Courier New", monospace';
  ctx.fillText('02', rpRight, py + 62);

  ctx.save();
  ctx.strokeStyle = 'rgba(184, 137, 61, 0.12)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(rpLeft + rpW * 0.5, py + ph * 0.52, 220, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(rpLeft + rpW * 0.5, py + ph * 0.52, 182, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  const stampSpots = [
    { rx: 0.28, ry: 0.24, rot: -0.10 },
    { rx: 0.72, ry: 0.23, rot: 0.08 },
    { rx: 0.20, ry: 0.53, rot: 0.07 },
    { rx: 0.51, ry: 0.51, rot: -0.06 },
    { rx: 0.81, ry: 0.54, rot: 0.09 },
    { rx: 0.30, ry: 0.80, rot: -0.08 },
    { rx: 0.70, ry: 0.81, rot: 0.06 },
  ];

  const stampImgs = await Promise.all(APP_CONFIG.stamps.map((st) => safeLoadAsset(st.assetId)));

  APP_CONFIG.stamps.forEach((st, idx) => {
    const spot = stampSpots[idx];
    const cx = rpLeft + rpW * spot.rx;
    const cy = py + 76 + (ph - 130) * spot.ry;
    const earned = earnedStamps.includes(st.id);
    const img = stampImgs[idx];

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(spot.rot);

    if (earned && img) {
      const maxSz = 162;
      const sc = Math.min(maxSz / Math.max(1, img.naturalWidth), maxSz / Math.max(1, img.naturalHeight));
      const dw = Math.round(img.naturalWidth * sc);
      const dh = Math.round(img.naturalHeight * sc);

      ctx.globalCompositeOperation = 'multiply';
      ctx.globalAlpha = 0.94;
      ctx.drawImage(img, Math.round(-dw / 2), Math.round(-dh / 2 - 8), dw, dh);

      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 0.92;
      ctx.textAlign = 'center';
      ctx.fillStyle = '#4A1427';
      ctx.font = '700 15px "Playfair Display", Georgia, serif';
      ctx.fillText(st.title, 0, Math.round(dh / 2 + 12));
    } else {
      ctx.strokeStyle = 'rgba(100, 31, 56, 0.24)';
      ctx.lineWidth = 1.8;
      ctx.setLineDash([6, 6]);
      ctx.beginPath();
      ctx.arc(0, -6, 64, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.strokeStyle = 'rgba(184, 137, 61, 0.28)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(0, -6, 54, 0, Math.PI * 2);
      ctx.stroke();

      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(100, 31, 56, 0.42)';
      ctx.font = 'italic 600 14px "Playfair Display", Georgia, serif';
      const parts = st.title.split(' ');
      if (parts.length >= 2) {
        ctx.fillText(parts[0], 0, -14);
        ctx.fillText(parts.slice(1).join(' '), 0, 6);
      } else {
        ctx.fillText(st.title, 0, -6);
      }
    }
    ctx.restore();
  });

  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(100, 31, 56, 0.52)';
  ctx.font = 'italic 600 15px "Playfair Display", Georgia, serif';
  ctx.fillText(
    earnedStamps.length >= APP_CONFIG.stamps.length
      ? 'Seluruh tujuh cap kunjungan Midnight Carnival telah lengkap.'
      : 'Ruang cap terbuka seiring perjalananmu mengelilingi karnaval.',
    rpLeft + rpW * 0.5,
    py + ph - 58
  );

  return canvas;
}

export async function downloadPassportPng(state) {
  const canvas = await renderPassportToCanvas(state);
  triggerPngDownload(canvas, `midnight-carnival-passport-${slugifyVisitor(state?.profile?.name)}.png`);
}
