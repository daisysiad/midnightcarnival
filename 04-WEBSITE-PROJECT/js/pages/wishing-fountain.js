/**
 * MIDNIGHT CARNIVAL - Wishing Fountain (#/attraction/wishing-fountain)
 * Features:
 * - Supplied Wishing Fountain artwork (scene_36) with live ambient water glints
 *   and wish-to-floating-star Canvas transformation animation
 * - Wish text input + validation + 4 categories (Untuk Diriku, Untuk Seseorang, Tahun Baru 2027, Untuk Dunia)
 * - Strictly local storage (never implies shared public fountain)
 * - Awards Wish Maker stamp + Downloadable Personalized Wish Card PNG
 */

import { getWishCategoryById, WISH_CATEGORIES } from '../../data/special/special-attractions.js';
import { assetLoader } from '../core/asset-loader.js';
import { audioManager } from '../core/audio-manager.js';
import { notificationManager } from '../core/notification-manager.js';
import { router } from '../core/router.js';
import { visitorState } from '../core/state.js';
import { escapeHtml, loadImage } from '../core/utils.js';
import {
  createHiResCanvas,
  drawFourPointStar,
  ensureExportFonts,
  fitFontSize,
  safeLoadAsset,
  slugifyVisitor,
  triggerPngDownload,
  wrapLines,
} from '../keepsakes/export-utils.js';

export async function renderWishCardToCanvas(wishEntry, visitorName) {
  await ensureExportFonts();
  // Exact native ratio of frame_landscape_souvenir.png (1770 x 1227 => 1.4425)
  const W = 1440;
  const H = 998;
  const { canvas, ctx } = createHiResCanvas(W, H);

  ctx.fillStyle = '#F5ECD8';
  ctx.fillRect(0, 0, W, H);

  const frameImg = await safeLoadAsset('frame_landscape_souvenir');
  if (frameImg) {
    ctx.drawImage(frameImg, 0, 0, W, H);
  } else {
    ctx.strokeStyle = '#5D1E34';
    ctx.lineWidth = 8;
    ctx.strokeRect(48, 48, W - 96, H - 96);
  }

  const cat = getWishCategoryById(wishEntry?.categoryId);
  const categoryLabel = String(wishEntry?.category || cat?.label || 'Harapan').trim();
  const rawWish = String(wishEntry?.text || '').replace(/\r/g, '').trim();
  const hasRealWish = rawWish.length > 0;
  const wishBody = hasRealWish ? rawWish : 'Satu harapan yang masih disimpan tenang di dalam hati.';
  const safeName = String(visitorName || 'Tamu Tengah Malam').trim();

  // 1. Left Arch Cameo Vignette of the Wishing Fountain (connecting memento visually to the fountain)
  const cameoX = 166;
  const cameoY = 236;
  const cameoW = 356;
  const cameoH = 448;
  const archR = cameoW / 2;

  const traceArch = (inset = 0) => {
    const x = cameoX + inset;
    const y = cameoY + inset;
    const w = cameoW - inset * 2;
    const h = cameoH - inset * 2;
    const r = w / 2;
    ctx.beginPath();
    ctx.moveTo(x, y + h);
    ctx.lineTo(x, y + r);
    ctx.arc(x + r, y + r, r, Math.PI, 0, false);
    ctx.lineTo(x + w, y + h);
    ctx.closePath();
  };

  const bgImg = await safeLoadAsset('scene_36_wishing_fountain_illustration');
  ctx.save();
  traceArch(0);
  ctx.clip();
  if (bgImg) {
    const sc = Math.max(cameoW / bgImg.naturalWidth, cameoH / bgImg.naturalHeight);
    const dw = Math.round(bgImg.naturalWidth * sc);
    const dh = Math.round(bgImg.naturalHeight * sc);
    ctx.drawImage(bgImg, cameoX + Math.round((cameoW - dw) / 2), cameoY + Math.round((cameoH - dh) / 2), dw, dh);
  } else {
    ctx.fillStyle = '#192244';
    ctx.fillRect(cameoX, cameoY, cameoW, cameoH);
  }
  ctx.restore();

  // Double antique brass cameo border
  ctx.save();
  traceArch(0);
  ctx.strokeStyle = '#5D1E34';
  ctx.lineWidth = 3.5;
  ctx.stroke();
  traceArch(7);
  ctx.strokeStyle = 'rgba(217, 166, 78, 0.85)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.restore();

  // Category label tucked quietly below the fountain arch
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#641F38';
  ctx.font = 'italic 700 21px "Playfair Display", Georgia, serif';
  ctx.fillText(categoryLabel, cameoX + archR, cameoY + cameoH + 38);

  // 2. Right Personal Handwritten-Style Wish Column
  const colLeft = 584;
  const colRight = 1252;
  const colW = colRight - colLeft;
  const colCx = (colLeft + colRight) / 2;

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#7A545E';
  ctx.font = '700 17px "Playfair Display", Georgia, serif';
  ctx.fillText('WISHING FOUNTAIN', colCx, 224);

  // Delicate ornamental open quote mark
  ctx.fillStyle = 'rgba(184, 137, 61, 0.72)';
  ctx.font = 'italic 700 68px "Playfair Display", Georgia, serif';
  ctx.fillText('“', colCx, 286);

  // Dynamic font sizing so BOTH short (3-word) and long (180-char) wishes feel intentional
  const len = wishBody.length;
  let wishPx = len <= 28 ? 46 : len <= 65 ? 38 : len <= 120 ? 32 : 27;
  let lines = [];
  let lineH = 0;
  const wishZoneTop = 318;
  const wishZoneBot = 650;
  const wishZoneH = wishZoneBot - wishZoneTop;

  for (let attempt = 0; attempt < 10; attempt += 1) {
    ctx.font = `italic 600 ${wishPx}px "Playfair Display", Georgia, serif`;
    lines = wrapLines(ctx, wishBody, colW - 24);
    lineH = Math.round(wishPx * 1.44);
    if (lines.length * lineH <= wishZoneH || wishPx <= 22) break;
    wishPx -= 2;
  }

  ctx.fillStyle = '#202A50';
  ctx.font = `italic 600 ${wishPx}px "Playfair Display", Georgia, serif`;
  const totalTextH = lines.length * lineH;
  const startY = wishZoneTop + (wishZoneH - totalTextH) / 2 + lineH / 2;
  lines.slice(0, 8).forEach((ln, i) => {
    ctx.fillText(ln, colCx, startY + i * lineH);
  });

  // Subtle brass flourish divider below wish
  const divY = 678;
  ctx.strokeStyle = 'rgba(100, 31, 56, 0.28)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(colCx - 170, divY);
  ctx.lineTo(colCx - 16, divY);
  ctx.moveTo(colCx + 16, divY);
  ctx.lineTo(colCx + 170, divY);
  ctx.stroke();
  drawFourPointStar(ctx, colCx, divY, 6, '#B8893D');

  // Personal attribution
  const attr = `Dititipkan oleh ${safeName}`;
  fitFontSize(ctx, attr, colW - 20, 24, 17, '"Playfair Display", Georgia, serif', '700');
  ctx.fillStyle = '#4A1427';
  ctx.fillText(attr, colCx, 728);

  ctx.fillStyle = '#7A545E';
  ctx.font = '600 16px "Playfair Display", Georgia, serif';
  ctx.fillText('Midnight Carnival   31 Desember 2026', colCx, 766);

  return canvas;
}

export async function downloadWishCardPng(wishEntry, visitorName) {
  const canvas = await renderWishCardToCanvas(wishEntry, visitorName);
  triggerPngDownload(canvas, `midnight-carnival-wish-${slugifyVisitor(visitorName)}.png`);
}

export function renderWishingFountainPage(rootEl) {
  if (!visitorState.hasVisitorName()) {
    router.navigate('/admission', { replace: true });
    return;
  }

  visitorState.markDistrictVisited('wishing-fountain');

  const visitorName = visitorState.getVisitorName();
  const fountainUrl = assetLoader.getUrl('scene_36_wishing_fountain_illustration');
  const wishEmblemUrl = assetLoader.getUrl('prize_token_02');

  let activeCatId = WISH_CATEGORIES[0].id;
  let lastWish = null;
  let rafId = null;
  let bgImage = null;

  // Floating stars & water ripples rendered over the fountain illustration
  const floatingStars = [];
  const ripples = [];
  const ambientGlints = Array.from({ length: 24 }, () => ({
    x: 0.22 + Math.random() * 0.56,
    y: 0.58 + Math.random() * 0.14,
    phase: Math.random() * Math.PI * 2,
    speed: 0.02 + Math.random() * 0.03,
    r: 1.5 + Math.random() * 2.2,
  }));

  function spawnWishStar(hexColor) {
    const cx = 0.5 + (Math.random() - 0.5) * 0.16;
    const cy = 0.64;
    ripples.push({ x: cx, y: cy, r: 6, alpha: 0.95, color: hexColor });
    ripples.push({ x: cx, y: cy, r: 2, alpha: 0.75, color: '#FFFDF7' });

    for (let i = 0; i < 14; i += 1) {
      const ang = (Math.PI * 2 * i) / 14 + Math.random() * 0.2;
      floatingStars.push({
        x: cx,
        y: cy,
        vx: Math.cos(ang) * (0.0005 + Math.random() * 0.0012),
        vy: -0.0022 - Math.random() * 0.0025,
        size: i === 0 ? 11 : 3.2 + Math.random() * 3.5,
        isHero: i === 0,
        alpha: 1,
        color: i % 3 === 0 ? '#FFFDF7' : hexColor,
        swayPhase: Math.random() * Math.PI * 2,
      });
    }
  }

  function drawStarShape(ctx, x, y, outerR, color, alpha) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
    ctx.fillStyle = color;
    ctx.shadowColor = color;
    ctx.shadowBlur = outerR * 1.8;
    ctx.beginPath();
    const innerR = outerR * 0.42;
    for (let i = 0; i < 8; i += 1) {
      const r = i % 2 === 0 ? outerR : innerR;
      const a = (Math.PI / 4) * i - Math.PI / 2;
      const px = x + Math.cos(a) * r;
      const py = y + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function startCanvasLoop(canvas) {
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const W = canvas.width;
    const H = canvas.height;

    const tick = () => {
      ctx.clearRect(0, 0, W, H);
      if (bgImage) {
        ctx.drawImage(bgImage, 0, 0, W, H);
      } else {
        ctx.fillStyle = '#121833';
        ctx.fillRect(0, 0, W, H);
      }

      // Subtle shimmering water glints in the basin
      for (const g of ambientGlints) {
        g.phase += g.speed;
        const a = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(g.phase));
        drawStarShape(ctx, g.x * W, g.y * H, g.r, '#F1DCA8', a * 0.75);
      }

      // Ripples on the fountain surface
      for (let i = ripples.length - 1; i >= 0; i -= 1) {
        const rp = ripples[i];
        rp.r += 1.65;
        rp.alpha -= 0.014;
        if (rp.alpha <= 0) {
          ripples.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.globalAlpha = rp.alpha;
        ctx.strokeStyle = rp.color;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.ellipse(rp.x * W, rp.y * H, rp.r * 1.9, rp.r * 0.58, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Floating wish stars rising into the night sky
      for (let i = floatingStars.length - 1; i >= 0; i -= 1) {
        const st = floatingStars[i];
        st.swayPhase += 0.045;
        st.x += st.vx + Math.sin(st.swayPhase) * (st.isHero ? 0.0005 : 0.00025);
        st.y += st.vy;
        st.alpha -= st.isHero ? 0.0042 : 0.009;
        if (st.alpha <= 0 || st.y < -0.05) {
          floatingStars.splice(i, 1);
          continue;
        }
        drawStarShape(ctx, st.x * W, st.y * H, st.size, st.color, st.alpha);
      }

      rafId = window.requestAnimationFrame(tick);
    };

    if (rafId !== null) window.cancelAnimationFrame(rafId);
    rafId = window.requestAnimationFrame(tick);
  }

  function renderWishLedger(container) {
    const host = container.querySelector('#wfLedgerHost');
    if (!host) return;
    const wishes = (visitorState.getState().wishes || [])
      .filter((w) => w.source === 'wishing-fountain')
      .slice(-10)
      .reverse();

    if (wishes.length === 0) {
      host.innerHTML = `<p class="district-stage-note">Belum ada harapan yang dititipkan di air mancur malam ini.</p>`;
      return;
    }

    host.innerHTML = wishes
      .map(
        (w) => `
          <div class="wf-ledger-item ${lastWish && w.id === lastWish.id ? 'anim-fade-up' : ''}" ${
            lastWish && w.id === lastWish.id
              ? 'style="border-left:3px solid var(--color-turquoise); padding-left:0.9rem;"'
              : ''
          }>
            <div style="flex:1; min-width:220px;">
              <div class="font-mono text-gold" style="font-size:0.7rem;">${escapeHtml(w.category || 'Harapan')}</div>
              <p style="font-family:var(--font-serif); font-style:italic; color:var(--color-ivory); margin:0.2rem 0 0;">
                “${escapeHtml(w.text)}”
              </p>
            </div>
          </div>
        `
      )
      .join('');
  }

  const activeCat = getWishCategoryById(activeCatId);

  rootEl.innerHTML = `
    <section class="special-page">
      <div class="mc-container mc-stack mc-stack--lg anim-fade-up">
        <div class="district-back-rail">
          <a href="#/map" class="mc-nav-link" data-sfx-nav>&larr; Kembali ke Peta Karnaval</a>
        </div>

        <div class="wf-hero-grid">
          <div class="wf-canvas-stage">
            <canvas id="wfCanvas" class="wf-canvas" width="1120" height="630" aria-label="Ilustrasi Air Mancur Harapan Wishing Fountain"></canvas>
          </div>

          <div class="wf-side-panel mc-stack">
            <header class="wf-intro">
              <div class="wf-emblem-row">
                ${wishEmblemUrl ? `<img class="wf-emblem-icon" src="${wishEmblemUrl}" alt="Koin harapan Wishing Fountain">` : ''}
                <h1 class="district-lead-title">Wishing Fountain</h1>
              </div>
              <p class="mt-lead">
                Tulis satu harapan singkat buat 2027, <strong class="text-butter">${escapeHtml(visitorName)}</strong>.
                Pilih kategorinya, lalu lepasin biar naik jadi bintang di atas air mancur.
              </p>
            </header>

            <form id="wfForm" class="wf-form-wrap mc-stack" novalidate>
              <div class="wf-category-row" role="radiogroup" aria-label="Kategori harapan">
                ${WISH_CATEGORIES.map(
                  (c) => `
                    <button
                      type="button"
                      role="radio"
                      aria-checked="${c.id === activeCatId ? 'true' : 'false'}"
                      class="wf-cat-btn ${c.id === activeCatId ? 'is-active' : ''}"
                      style="--wf-accent:${c.cardAccent};"
                      data-wf-cat="${c.id}"
                    >
                      ${escapeHtml(c.label)}
                    </button>
                  `
                ).join('')}
              </div>

              <p id="wfPromptHint" style="font-family:var(--font-serif); font-style:italic; font-size:var(--text-sm); color:var(--color-champagne-bright); margin:0;">
                ${escapeHtml(activeCat.prompt)}
              </p>

              <label class="mc-stack" style="gap:0.4rem;">
                <span class="sr-only">Tulis harapanmu</span>
                <textarea
                  id="wfWishInput"
                  class="wf-textarea"
                  maxlength="180"
                  placeholder="Tulis harapan singkatmu di sini…"
                  required
                ></textarea>
              </label>

              <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:var(--space-3);">
                <span class="font-mono text-gold" id="wfCharCount" style="font-size:var(--text-xs);">0 / 180 karakter</span>
                <button type="submit" class="mc-btn mc-btn--gold">Lepaskan ke Air Mancur</button>
              </div>

              <div id="wfError" class="admission-error" role="alert" hidden></div>
            </form>
          </div>
        </div>

        <section class="wf-ledger mc-stack" style="gap:var(--space-3);">
          <h2 class="font-display text-butter" style="font-size:var(--text-lg);">Catatan Harapan Pribadimu</h2>
          <div id="wfLedgerHost"></div>
        </section>
      </div>
    </section>
  `;

  const canvas = rootEl.querySelector('#wfCanvas');
  const input = rootEl.querySelector('#wfWishInput');
  const charCount = rootEl.querySelector('#wfCharCount');
  const promptHint = rootEl.querySelector('#wfPromptHint');
  const errEl = rootEl.querySelector('#wfError');

  if (fountainUrl) {
    loadImage(fountainUrl)
      .then((img) => {
        bgImage = img;
      })
      .catch(() => {});
  }
  startCanvasLoop(canvas);
  renderWishLedger(rootEl);

  rootEl.querySelectorAll('[data-sfx-nav]').forEach((a) => {
    a.addEventListener('click', () => audioManager.playSfx('ui-transition'));
  });

  rootEl.querySelectorAll('[data-wf-cat]').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeCatId = btn.dataset.wfCat;
      const cat = getWishCategoryById(activeCatId);
      rootEl.querySelectorAll('[data-wf-cat]').forEach((b) => {
        const on = b.dataset.wfCat === activeCatId;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-checked', on ? 'true' : 'false');
      });
      if (promptHint) promptHint.textContent = cat.prompt;
      audioManager.playSfx('ui-click');
    });
  });

  input?.addEventListener('input', () => {
    const len = input.value.length;
    if (charCount) charCount.textContent = `${len} / 180 karakter`;
    if (errEl && !errEl.hidden) errEl.hidden = true;
  });

  rootEl.querySelector('#wfForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const cleaned = String(input?.value || '').replace(/\s+/g, ' ').trim();
    if (cleaned.length < 3) {
      if (errEl) {
        errEl.textContent = 'Tulis minimal satu kalimat singkat (minimal 3 karakter) sebelum dilepaskan.';
        errEl.hidden = false;
      }
      audioManager.playSfx('ui-error');
      return;
    }

    const cat = getWishCategoryById(activeCatId);
    const saved = visitorState.recordFountainWish({
      text: cleaned,
      categoryId: cat.id,
      categoryLabel: cat.label,
    });
    if (!saved) return;

    lastWish = saved;
    if (input) input.value = '';
    if (charCount) charCount.textContent = '0 / 180 karakter';

    spawnWishStar(cat.starHex);
    audioManager.playSfx('fountain-wish');
    window.setTimeout(() => audioManager.playSfx('fountain-bubble'), 260);
    notificationManager.show({
      icon: '✦',
      title: 'Harapan Dilepaskan',
      message: 'Harapanmu sudah masuk ke daftar catatan di bawah.',
      sfx: null,
    });

    renderWishLedger(rootEl);
  });

  return () => {
    if (rafId !== null) window.cancelAnimationFrame(rafId);
  };
}
