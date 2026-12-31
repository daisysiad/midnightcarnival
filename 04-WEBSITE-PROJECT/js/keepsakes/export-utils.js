/**
 * MIDNIGHT CARNIVAL - Shared High-Resolution Canvas Export Utilities
 * Guarantees web fonts are loaded, enables high-quality image smoothing,
 * and provides optical text fitting, curved ribbon typesetting, and vintage dividers.
 */

import { assetLoader } from '../core/asset-loader.js';
import { loadImage } from '../core/utils.js';

export async function ensureExportFonts() {
  try {
    if (document.fonts && document.fonts.ready) {
      await document.fonts.ready;
    }
  } catch {
    // non-fatal
  }
}

export function createHiResCanvas(width, height) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  return { canvas, ctx };
}

export async function safeLoadAsset(assetId) {
  const url = assetLoader.getUrl(assetId);
  if (!url) return null;
  try {
    return await loadImage(url);
  } catch {
    return null;
  }
}

export function wrapLines(ctx, text, maxW) {
  const paragraphs = String(text || '').split(/\r?\n/);
  const out = [];
  for (const para of paragraphs) {
    const words = para.trim().split(/\s+/).filter(Boolean);
    if (words.length === 0) continue;
    let line = '';
    for (const w of words) {
      const test = line ? `${line} ${w}` : w;
      if (ctx.measureText(test).width > maxW && line) {
        out.push(line);
        line = w;
      } else {
        line = test;
      }
    }
    if (line) out.push(line);
  }
  return out;
}

export function fitFontSize(ctx, text, maxW, startPx, minPx, family, weight = '700', style = '') {
  let sz = startPx;
  const prefix = `${style ? `${style} ` : ''}${weight}`;
  ctx.font = `${prefix} ${sz}px ${family}`;
  while (ctx.measureText(text).width > maxW && sz > minPx) {
    sz -= 1;
    ctx.font = `${prefix} ${sz}px ${family}`;
  }
  return sz;
}

export function evalQuadBezier(p0, p1, p2, t) {
  const mt = 1 - t;
  const x = mt * mt * p0.x + 2 * mt * t * p1.x + t * t * p2.x;
  const y = mt * mt * p0.y + 2 * mt * t * p1.y + t * t * p2.y;
  const dx = 2 * mt * (p1.x - p0.x) + 2 * t * (p2.x - p1.x);
  const dy = 2 * mt * (p1.y - p0.y) + 2 * t * (p2.y - p1.y);
  return { x, y, angle: Math.atan2(dy, dx) };
}

export function drawCurvedText(ctx, text, p0, p1, p2, spacing = 1.6, baseline = 'middle') {
  const steps = 180;
  const lut = [{ t: 0, s: 0, ...evalQuadBezier(p0, p1, p2, 0) }];
  let totalLen = 0;
  for (let i = 1; i <= steps; i += 1) {
    const t = i / steps;
    const pt = evalQuadBezier(p0, p1, p2, t);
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
        return {
          x: a.x + (b.x - a.x) * f,
          y: a.y + (b.y - a.y) * f,
          angle: a.angle + (b.angle - a.angle) * f,
        };
      }
    }
    return lut[lut.length - 1];
  };

  const chars = [...text];
  const widths = chars.map((ch) =>
    ch === ' ' ? Math.max(ctx.measureText(' ').width, 14) : ctx.measureText(ch).width
  );
  const textW = widths.reduce((a, b) => a + b, 0) + spacing * Math.max(0, chars.length - 1);
  let cursor = (totalLen - textW) / 2;

  ctx.textAlign = 'center';
  ctx.textBaseline = baseline;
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

export function drawFourPointStar(ctx, x, y, r, color) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < 8; i += 1) {
    const rad = i % 2 === 0 ? r : r * 0.32;
    const ang = (Math.PI / 4) * i - Math.PI / 2;
    const px = x + Math.cos(ang) * rad;
    const py = y + Math.sin(ang) * rad;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function drawOrnamentalRule(ctx, cx, y, halfW, color = 'rgba(184, 137, 61, 0.72)') {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(cx - halfW, y);
  ctx.lineTo(cx - 16, y);
  ctx.moveTo(cx + 16, y);
  ctx.lineTo(cx + halfW, y);
  ctx.stroke();
  drawFourPointStar(ctx, cx, y, 6.5, color);
  ctx.restore();
}

export function drawPaperGrain(ctx, x, y, w, h, alpha = 0.035) {
  ctx.save();
  ctx.fillStyle = `rgba(92, 62, 34, ${alpha})`;
  // Deterministic subtle paper fiber speckles (never random jitter across renders)
  let seed = 1337;
  const next = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  const count = Math.min(900, Math.round((w * h) / 2200));
  for (let i = 0; i < count; i += 1) {
    const px = x + next() * w;
    const py = y + next() * h;
    const sz = 1 + next() * 1.4;
    ctx.fillRect(px, py, sz, sz);
  }
  ctx.restore();
}

export function slugifyVisitor(name) {
  return (
    String(name || 'visitor')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'visitor'
  );
}

export function triggerPngDownload(canvas, filename) {
  const link = document.createElement('a');
  link.download = filename;
  link.href = canvas.toDataURL('image/png');
  link.click();
}
