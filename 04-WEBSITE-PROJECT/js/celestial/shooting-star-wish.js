/**
 * MIDNIGHT CARNIVAL - Experience #10: Shooting Star Wish (#/celestial/shooting-star)
 * Interactive starry sky canvas where painted shooting stars streak overhead.
 * Visitors write a short sky wish and release it as a luminous shooting star
 * (saved locally on the visitor's device only).
 */

import { assetLoader } from '../core/asset-loader.js';
import { audioManager } from '../core/audio-manager.js';
import { notificationManager } from '../core/notification-manager.js';
import { visitorState } from '../core/state.js';
import { escapeHtml, loadImage } from '../core/utils.js';

export function mountShootingStarWishExperience(hostEl) {
  const visitorName = visitorState.getVisitorName();
  let rafId = null;
  let destroyed = false;
  let meteorSprites = [];

  const starColors = [
    { name: 'Emas Sampanye', hex: '#D9A64E', sprite: '23_shooting_stars_01' },
    { name: 'Koral Senja', hex: '#E77C83', sprite: '23_shooting_stars_02' },
    { name: 'Pirus Fajar', hex: '#55A9A4', sprite: '23_shooting_stars_03' },
    { name: 'Ungu Langit', hex: '#8975B8', sprite: '23_shooting_stars_04' },
  ];
  let selectedColorIdx = 0;

  const bgStars = Array.from({ length: 84 }, (_, i) => ({
    x: ((i * 59 + 13) % 100) / 100,
    y: ((i * 37 + 7) % 85) / 100,
    r: 0.7 + (i % 3) * 0.55,
    ph: i * 0.8,
  }));

  const activeMeteors = [];
  const sparkles = [];

  function spawnMeteor({ wishText = '', colorIdx = Math.floor(Math.random() * starColors.length), customX = null, customY = null } = {}) {
    const startX = customX !== null ? customX : 420 + Math.random() * 280;
    const startY = customY !== null ? customY : 26 + Math.random() * 110;
    activeMeteors.push({
      x: startX,
      y: startY,
      vx: -(240 + Math.random() * 110),
      vy: 115 + Math.random() * 55,
      life: 1.0,
      color: starColors[colorIdx % starColors.length].hex,
      spriteIdx: colorIdx % starColors.length,
      wishText,
      isWish: Boolean(wishText),
    });
  }

  function renderWishList(container) {
    const listEl = container.querySelector('#ssWishList');
    if (!listEl) return;
    const skyWishes = (visitorState.getState().wishes || []).filter((w) => w.source === 'shooting-star').slice(-8).reverse();
    if (skyWishes.length === 0) {
      listEl.innerHTML = `<p class="district-stage-note">Belum ada harapan langit yang dilepaskan malam ini.</p>`;
      return;
    }
    listEl.innerHTML = skyWishes
      .map(
        (w) => `
          <div class="ss-wish-row" style="border-left-color:${escapeHtml(w.starColor || '#D9A64E')};">
            <p class="ss-wish-row__text">“${escapeHtml(w.text)}”</p>
            <span class="ss-wish-row__meta">Tersimpan lokal di perangkatmu</span>
          </div>
        `
      )
      .join('');
  }

  hostEl.innerHTML = `
    <div class="mc-stack mc-stack--lg">
      <div class="celestial-wing-head">
        <div>
          <h1 class="district-lead-title">Shooting Star Wish</h1>
          <p class="district-voice-quote" style="margin-top:0.35rem;">
            Tulis harapan singkat buat 2027, pilih warna bintangnya, lalu lepasin melintasi layar. Kamu juga bisa ketuk langsung langit di bawah buat manggil bintang jatuh.
          </p>
        </div>
      </div>

      <div class="ss-canvas-wrap">
        <canvas id="ssSkyCanvas" class="ss-canvas" width="760" height="340" aria-label="Langit malam bintang jatuh Celestial Hill"></canvas>
      </div>

      <form id="ssWishForm" class="ss-wish-form mc-stack">
        <label class="mc-stack" style="gap:0.4rem;">
          <span style="font-family:var(--font-serif); color:var(--color-butter);">Harapan langit untuk ${escapeHtml(visitorName)}</span>
          <input
            type="text"
            id="ssWishInput"
            class="mc-input"
            maxlength="160"
            placeholder="Contoh: Semoga 2027 dipenuhi hari-hari yang tenang dan tawa yang jujur…"
            required
          >
        </label>

        <div style="display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:var(--space-3);">
          <div class="mc-cluster" role="radiogroup" aria-label="Warna bintang jatuh">
            ${starColors
              .map(
                (c, i) => `
                  <button type="button" class="alley-filter-tab ${i === selectedColorIdx ? 'is-active' : ''}" data-ss-col="${i}">
                    <i class="star-color-dot" style="background:${c.hex};"></i> ${escapeHtml(c.name)}
                  </button>
                `
              )
              .join('')}
          </div>
          <button type="submit" class="mc-btn mc-btn--gold">Lepaskan Bintang Jatuh</button>
        </div>
        <p class="district-stage-note">Harapan hanya disimpan secara lokal di peramban perangkatmu sendiri.</p>
      </form>

      <div class="mc-stack" style="gap:var(--space-3);">
        <h2 class="font-serif text-butter" style="font-size:var(--text-lg);">Jejak Harapan Langitmu</h2>
        <div id="ssWishList" class="mc-stack" style="gap:0.65rem;"></div>
      </div>
    </div>
  `;

  renderWishList(hostEl);

  // Load supplied painted shooting star sprites
  Promise.all(
    starColors.map((c) => {
      const url = assetLoader.getUrl(c.sprite);
      return url ? loadImage(url).catch(() => null) : Promise.resolve(null);
    })
  ).then((imgs) => {
    if (!destroyed) meteorSprites = imgs;
  });

  hostEl.querySelectorAll('[data-ss-col]').forEach((btn) => {
    btn.addEventListener('click', () => {
      selectedColorIdx = Number(btn.dataset.ssCol);
      hostEl.querySelectorAll('[data-ss-col]').forEach((b) => b.classList.toggle('is-active', b === btn));
      audioManager.playSfx('ui-click');
    });
  });

  hostEl.querySelector('#ssWishForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const input = hostEl.querySelector('#ssWishInput');
    const text = input.value.trim();
    if (!text) {
      audioManager.playSfx('ui-error');
      return;
    }
    const chosen = starColors[selectedColorIdx];
    visitorState.recordShootingStarWish({ text, starColor: chosen.hex });
    input.value = '';
    audioManager.playSfx('celestial-shooting-star');
    spawnMeteor({ wishText: text, colorIdx: selectedColorIdx, customX: 640, customY: 54 });
    renderWishList(hostEl);
    notificationManager.show({
      icon: '✦',
      title: 'Bintang Jatuh Dilepaskan',
      message: 'Harapanmu melesat melintasi langit Celestial Hill dan tercatat secara lokal.',
      sfx: null,
    });
  });

  const canvas = hostEl.querySelector('#ssSkyCanvas');
  const ctx = canvas.getContext('2d');

  canvas.addEventListener('pointerdown', (ev) => {
    const rect = canvas.getBoundingClientRect();
    const px = ((ev.clientX - rect.left) / rect.width) * canvas.width;
    const py = ((ev.clientY - rect.top) / rect.height) * canvas.height;
    audioManager.playSfx('celestial-shooting-star', { minIntervalMs: 140 });
    spawnMeteor({ colorIdx: selectedColorIdx, customX: Math.max(220, px), customY: Math.min(180, py) });
  });

  let lastTs = performance.now();
  let ambientCooldown = 1.2;

  function frame(now) {
    if (destroyed) return;
    const dt = Math.min(0.05, (now - lastTs) / 1000);
    lastTs = now;
    const t = now * 0.001;
    const W = canvas.width;
    const H = canvas.height;

    ambientCooldown -= dt;
    if (ambientCooldown <= 0) {
      ambientCooldown = 2.6 + Math.random() * 2.8;
      spawnMeteor({});
    }

    // Night sky gradient
    const sky = ctx.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, '#101632');
    sky.addColorStop(0.7, '#1D2750');
    sky.addColorStop(1, '#331A35');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H);

    // Ambient stars
    bgStars.forEach((s) => {
      const a = 0.3 + 0.65 * (0.5 + 0.5 * Math.sin(t * 2 + s.ph));
      ctx.fillStyle = `rgba(245, 234, 215, ${a.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(s.x * W, s.y * H, s.r, 0, Math.PI * 2);
      ctx.fill();
    });

    // Update & draw meteors
    for (let i = activeMeteors.length - 1; i >= 0; i -= 1) {
      const m = activeMeteors[i];
      m.x += m.vx * dt;
      m.y += m.vy * dt;
      m.life -= dt * (m.isWish ? 0.42 : 0.68);

      // Trail sparkles
      if (Math.random() < 0.65) {
        sparkles.push({
          x: m.x + (Math.random() - 0.5) * 14,
          y: m.y + (Math.random() - 0.5) * 14,
          life: 0.65,
          color: m.color,
          r: 1.5 + Math.random() * 2.2,
        });
      }

      if (m.life <= 0 || m.x < -120 || m.y > H + 60) {
        activeMeteors.splice(i, 1);
        continue;
      }

      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, m.life * 1.4));
      const spr = meteorSprites[m.spriteIdx];
      if (spr) {
        const sz = m.isWish ? 92 : 64;
        ctx.drawImage(spr, m.x - sz / 2, m.y - sz / 2, sz, sz);
      } else {
        ctx.strokeStyle = m.color;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(m.x, m.y);
        ctx.lineTo(m.x - m.vx * 0.22, m.y - m.vy * 0.22);
        ctx.stroke();
      }
      if (m.isWish && m.wishText) {
        ctx.font = 'italic 600 14px "Playfair Display", Georgia, serif';
        ctx.fillStyle = '#F1DCA8';
        ctx.textAlign = 'center';
        const snippet = m.wishText.length > 42 ? `${m.wishText.slice(0, 41)}…` : m.wishText;
        ctx.fillText(snippet, Math.max(150, Math.min(W - 150, m.x)), Math.max(24, m.y - 38));
      }
      ctx.restore();
    }

    // Update & draw sparkles
    for (let i = sparkles.length - 1; i >= 0; i -= 1) {
      const sp = sparkles[i];
      sp.life -= dt * 1.3;
      if (sp.life <= 0) {
        sparkles.splice(i, 1);
        continue;
      }
      ctx.fillStyle = sp.color;
      ctx.globalAlpha = Math.max(0, sp.life);
      ctx.beginPath();
      ctx.arc(sp.x, sp.y, sp.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    }

    // Subtle hilltop silhouette at bottom of sky dome
    ctx.fillStyle = '#0F142B';
    ctx.beginPath();
    ctx.moveTo(0, H);
    ctx.quadraticCurveTo(W * 0.28, H - 54, W * 0.56, H - 24);
    ctx.quadraticCurveTo(W * 0.82, H - 4, W, H - 36);
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();

    rafId = window.requestAnimationFrame(frame);
  }

  rafId = window.requestAnimationFrame(frame);

  return () => {
    destroyed = true;
    if (rafId !== null) window.cancelAnimationFrame(rafId);
  };
}
