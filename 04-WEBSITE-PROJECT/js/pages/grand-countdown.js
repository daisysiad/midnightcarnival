/**
 * MIDNIGHT CARNIVAL - Grand Countdown Plaza (#/attraction/grand-countdown)
 * Live Asia/Jakarta (WIB) countdown to January 1, 2027 00:00:00 WIB:
 * - Real timestamp math (never broken or negative after midnight)
 * - Mechanical split-flap digits, string-light garland, tick SFX on final 10s
 * - Seamless transition to Fireworks & Confetti celebration + countdown-celebration BGM
 * - Works before AND after midnight (with 5-second preview & post-midnight replay mode)
 * - Personalized New Year 2027 Celebration Keepsake PNG export
 */

import { APP_CONFIG } from '../config.js';
import { assetLoader } from '../core/asset-loader.js';
import { audioManager } from '../core/audio-manager.js';
import { notificationManager } from '../core/notification-manager.js';
import { router } from '../core/router.js';
import { visitorState } from '../core/state.js';
import { escapeHtml, getCountdownRemaining, pad2 } from '../core/utils.js';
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

export async function renderCelebrationKeepsakeToCanvas(visitorName, activeTitle) {
  await ensureExportFonts();
  const W = 1080;
  const H = 1620;
  const { canvas, ctx } = createHiResCanvas(W, H);

  // 1. Deep midnight night-sky upper canvas + warm antique parchment lower commemorative panel
  ctx.fillStyle = '#121833';
  ctx.fillRect(0, 0, W, H);

  const bgImg = await safeLoadAsset('scene_38_midnight_fireworks_celebration');
  const heroSplitY = 930; // Illuminated carnival gate anchors firmly right at y=930

  if (bgImg) {
    // Fit the full 16:9 fireworks + illuminated gate scene so BOTH the fireworks bursts
    // AND the glowing entrance archway sit cleanly inside y = 115..930 without clipping the gate!
    const sceneTop = 108;
    const sceneH = heroSplitY - sceneTop;
    const sc = Math.max(W / bgImg.naturalWidth, sceneH / bgImg.naturalHeight);
    const dw = Math.round(bgImg.naturalWidth * sc);
    const dh = Math.round(bgImg.naturalHeight * sc);
    // Anchor bottom of image directly to heroSplitY so the entire illuminated carnival gate sits proudly above the parchment band
    const dx = Math.round((W - dw) / 2);
    const dy = heroSplitY - dh;
    ctx.save();
    ctx.beginPath();
    ctx.rect(36, 36, W - 72, heroSplitY - 36);
    ctx.clip();
    ctx.drawImage(bgImg, dx, dy, dw, dh);

    // Subtle top twilight gradient so the top masthead reads crisply above the fireworks
    const topShade = ctx.createLinearGradient(0, 36, 0, 240);
    topShade.addColorStop(0, 'rgba(14, 19, 42, 0.88)');
    topShade.addColorStop(1, 'rgba(14, 19, 42, 0)');
    ctx.fillStyle = topShade;
    ctx.fillRect(36, 36, W - 72, 210);

    // Subtle radial focus behind the prominent "2027" in the open night sky between fireworks
    const skyFocus = ctx.createRadialGradient(W * 0.5, 420, 30, W * 0.5, 420, 270);
    skyFocus.addColorStop(0, 'rgba(15, 20, 46, 0.62)');
    skyFocus.addColorStop(1, 'rgba(15, 20, 46, 0)');
    ctx.fillStyle = skyFocus;
    ctx.fillRect(36, 150, W - 72, 540);
    ctx.restore();
  }

  // 2. Warm antique parchment commemorative greeting panel below the illuminated gate
  const panelGrad = ctx.createLinearGradient(0, heroSplitY, 0, H - 36);
  panelGrad.addColorStop(0, '#F6EDD9');
  panelGrad.addColorStop(1, '#EFE2C7');
  ctx.fillStyle = panelGrad;
  ctx.fillRect(36, heroSplitY, W - 72, H - heroSplitY - 36);
  drawPaperGrain(ctx, 36, heroSplitY, W - 72, H - heroSplitY - 36, 0.032);

  // Brass divider band seamlessly joining the glowing gate lights to the parchment card
  ctx.fillStyle = '#5D1E34';
  ctx.fillRect(36, heroSplitY - 6, W - 72, 12);
  ctx.fillStyle = '#D9A64E';
  ctx.fillRect(36, heroSplitY - 8, W - 72, 3);
  ctx.fillRect(36, heroSplitY + 6, W - 72, 3);

  // Continuous double commemorative border uniting fireworks & parchment into ONE card
  ctx.strokeStyle = '#D9A64E';
  ctx.lineWidth = 4;
  ctx.strokeRect(36, 36, W - 72, H - 72);
  ctx.strokeStyle = 'rgba(241, 220, 168, 0.45)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(48, 48, W - 96, H - 96);

  // Corner stars on outer brass frame
  [
    [68, 68],
    [W - 68, 68],
    [68, H - 68],
    [W - 68, H - 68],
  ].forEach(([sx, sy]) => drawFourPointStar(ctx, sx, sy, 8, '#D9A64E'));

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // 3. Top Carnival Identity
  ctx.fillStyle = '#F4E0AE';
  ctx.font = '700 32px "Cinzel Decorative", "Playfair Display", Georgia, serif';
  ctx.fillText('MIDNIGHT CARNIVAL', W * 0.5, 118);

  drawOrnamentalRule(ctx, W * 0.5, 158, 175, 'rgba(241, 220, 168, 0.72)');

  // 4. Prominent "2027" framed right inside the fireworks sky above the carnival entrance gate
  ctx.save();
  ctx.shadowColor = 'rgba(217, 166, 78, 0.55)';
  ctx.shadowBlur = 32;
  ctx.fillStyle = '#FFF5DC';
  ctx.font = '700 162px "Cinzel Decorative", "Playfair Display", Georgia, serif';
  ctx.fillText('2027', W * 0.5, 424);
  ctx.restore();

  ctx.fillStyle = '#F1DCA8';
  ctx.font = 'italic 600 28px "Playfair Display", Georgia, serif';
  ctx.fillText('Malam Pergantian Tahun', W * 0.5, 524);

  // 5. Personalized Commemorative Greeting on Parchment
  const safeName = String(visitorName || 'Tamu Tengah Malam').trim();
  const safeTitle = String(activeTitle || '').trim();

  ctx.fillStyle = '#641F38';
  ctx.font = 'italic 600 30px "Playfair Display", Georgia, serif';
  ctx.fillText('Selamat Tahun Baru,', W * 0.5, 1026);

  fitFontSize(ctx, safeName, W * 0.76, 62, 30, '"Playfair Display", Georgia, serif');
  ctx.fillStyle = '#202A50';
  ctx.fillText(safeName, W * 0.5, 1102);

  let nextY = 1172;
  if (safeTitle) {
    ctx.fillStyle = '#641F38';
    ctx.font = 'italic 600 25px "Playfair Display", Georgia, serif';
    ctx.fillText(safeTitle, W * 0.5, 1164);
    nextY = 1218;
  }

  drawOrnamentalRule(ctx, W * 0.5, nextY, 165, 'rgba(100, 31, 56, 0.42)');

  const message =
    'Semoga 2027 membawa hari-hari yang tenang, kesehatan yang terjaga, dan lebih banyak momen hangat yang layak diingat.';
  ctx.fillStyle = '#2E2028';
  ctx.font = '500 25px "Playfair Display", Georgia, serif';
  const lines = wrapLines(ctx, message, W * 0.72);
  const msgStartY = nextY + 62;
  lines.forEach((ln, i) => {
    ctx.fillText(ln, W * 0.5, msgStartY + i * 39);
  });

  // 6. Quiet event identification at bottom
  ctx.fillStyle = '#641F38';
  ctx.font = '700 17px "Playfair Display", Georgia, serif';
  ctx.fillText('GRAND COUNTDOWN PLAZA   2026–2027', W * 0.5, H - 96);

  return canvas;
}

export async function downloadCelebrationKeepsakePng(visitorName, activeTitle) {
  const canvas = await renderCelebrationKeepsakeToCanvas(visitorName, activeTitle);
  triggerPngDownload(canvas, `midnight-carnival-2027-${slugifyVisitor(visitorName)}.png`);
}

export function renderGrandCountdownPage(rootEl) {
  if (!visitorState.hasVisitorName()) {
    router.navigate('/admission', { replace: true });
    return;
  }

  visitorState.markDistrictVisited('grand-countdown');

  const visitorName = visitorState.getVisitorName();
  const activeTitle = visitorState.getActiveTitle();
  const plazaUrl = assetLoader.getUrl('scene_17_grand_countdown_plaza');
  const fireworksUrl = assetLoader.getUrl('scene_38_midnight_fireworks_celebration');

  // Pure live WIB mode: 'live' before 1 Jan 2027 00:00 WIB, 'celebration' at/after midnight
  const initialRem = getCountdownRemaining();
  let mode = initialRem.isMidnightPassed ? 'celebration' : 'live';
  let lastTickedSec = null;
  let timerId = null;
  let rafId = null;
  let switchedBgm = false;

  // Canvas fireworks & confetti particles
  const sparks = [];
  const confetti = [];
  let burstCooldown = 0;

  const palette = ['#F1DCA8', '#E77C83', '#55A9A4', '#B99CF0', '#FFFDF7', '#D9A64E'];

  function launchFireworkBurst(W, H, withSfx = false) {
    const cx = W * (0.14 + Math.random() * 0.72);
    const cy = H * (0.12 + Math.random() * 0.42);
    const colA = palette[Math.floor(Math.random() * palette.length)];
    const colB = palette[Math.floor(Math.random() * palette.length)];
    const count = 42;
    for (let i = 0; i < count; i += 1) {
      const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.14;
      const spd = 1.6 + Math.random() * 4.4;
      sparks.push({
        x: cx,
        y: cy,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        alpha: 1,
        decay: 0.011 + Math.random() * 0.012,
        r: 1.8 + Math.random() * 2.4,
        color: i % 2 === 0 ? colA : colB,
      });
    }
    if (withSfx) {
      audioManager.playSfx(Math.random() < 0.5 ? 'countdown-firework-1' : 'countdown-firework-2', {
        minIntervalMs: 320,
      });
    }
  }

  function spawnConfettiWave(W) {
    for (let i = 0; i < 48; i += 1) {
      confetti.push({
        x: Math.random() * W,
        y: -15 - Math.random() * 140,
        vx: (Math.random() - 0.5) * 1.4,
        vy: 1.4 + Math.random() * 2.1,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.14,
        w: 6 + Math.random() * 6,
        h: 4 + Math.random() * 4,
        color: palette[Math.floor(Math.random() * palette.length)],
        alpha: 0.95,
      });
    }
  }

  function startCelebrationFx(canvas) {
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const W = canvas.width;
    const H = canvas.height;

    sparks.length = 0;
    confetti.length = 0;
    launchFireworkBurst(W, H, true);
    window.setTimeout(() => launchFireworkBurst(W, H, true), 380);
    spawnConfettiWave(W);
    burstCooldown = 36;

    const frame = () => {
      ctx.clearRect(0, 0, W, H);

      burstCooldown -= 1;
      if (burstCooldown <= 0) {
        launchFireworkBurst(W, H, Math.random() < 0.45);
        burstCooldown = 28 + Math.floor(Math.random() * 32);
      }

      if (confetti.length < 35 && Math.random() < 0.08) {
        spawnConfettiWave(W);
      }

      for (let i = sparks.length - 1; i >= 0; i -= 1) {
        const s = sparks[i];
        s.x += s.vx;
        s.y += s.vy;
        s.vy += 0.045;
        s.vx *= 0.985;
        s.alpha -= s.decay;
        if (s.alpha <= 0) {
          sparks.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.globalAlpha = s.alpha;
        ctx.fillStyle = s.color;
        ctx.shadowColor = s.color;
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      for (let i = confetti.length - 1; i >= 0; i -= 1) {
        const c = confetti[i];
        c.x += c.vx + Math.sin(c.rot) * 0.4;
        c.y += c.vy;
        c.rot += c.vrot;
        if (c.y > H + 20) {
          confetti.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.globalAlpha = c.alpha;
        ctx.translate(c.x, c.y);
        ctx.rotate(c.rot);
        ctx.fillStyle = c.color;
        ctx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h);
        ctx.restore();
      }

      rafId = window.requestAnimationFrame(frame);
    };

    if (rafId !== null) window.cancelAnimationFrame(rafId);
    rafId = window.requestAnimationFrame(frame);
  }

  function stopFx() {
    if (rafId !== null) {
      window.cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  function enterCelebration() {
    mode = 'celebration';
    visitorState.markCelebrationViewed();
    audioManager.playSfx('countdown-celebrate', { duck: false });
    if (audioManager.isSoundActive()) {
      switchedBgm = true;
      audioManager.playBgm('countdown-celebration');
    }
    render();
  }

  function updateFlapDigits(days, hours, minutes, seconds) {
    const dEl = rootEl.querySelector('[data-cd="days"]');
    const hEl = rootEl.querySelector('[data-cd="hours"]');
    const mEl = rootEl.querySelector('[data-cd="minutes"]');
    const sEl = rootEl.querySelector('[data-cd="seconds"]');
    if (!dEl) return;

    dEl.textContent = pad2(days);
    hEl.textContent = pad2(hours);
    mEl.textContent = pad2(minutes);
    const nextSec = pad2(seconds);
    if (sEl && sEl.textContent !== nextSec) {
      sEl.textContent = nextSec;
      sEl.classList.remove('is-pulse');
      void sEl.offsetWidth;
      sEl.classList.add('is-pulse');
    }
  }

  function startClockInterval() {
    if (timerId !== null) {
      window.clearInterval(timerId);
      timerId = null;
    }

    const step = () => {
      const rem = getCountdownRemaining();
      if (mode === 'live') {
        if (rem.isMidnightPassed) {
          window.clearInterval(timerId);
          timerId = null;
          enterCelebration();
          return;
        }
        updateFlapDigits(rem.days, rem.hours, rem.minutes, rem.seconds);
        if (rem.totalMs <= 10500 && lastTickedSec !== rem.seconds) {
          lastTickedSec = rem.seconds;
          audioManager.playSfx('countdown-tick');
        }
      }
    };

    step();
    timerId = window.setInterval(step, 1000);
  }

  function render() {
    stopFx();
    const isCeleb = mode === 'celebration';
    const bulbColors = ['#F1DCA8', '#E77C83', '#55A9A4', '#B99CF0', '#D9A64E'];
    const garlandHtml = Array.from({ length: 22 }, (_, idx) => {
      const col = bulbColors[idx % bulbColors.length];
      return `<span class="cd-bulb" style="--bulb-col:${col}; --bulb-delay:${(idx * 0.14).toFixed(2)}s;"></span>`;
    }).join('');

    rootEl.innerHTML = `
      <section class="special-page special-page--countdown">
        <div class="mc-container mc-stack anim-fade-up">
          <div class="district-back-rail">
            <a href="#/map" class="mc-nav-link" data-sfx-nav>&larr; Kembali ke Peta Karnaval</a>
          </div>

          <header class="cd-header">
            ${
              !isCeleb
                ? `
                  <h1 class="district-lead-title">Grand Countdown Plaza</h1>
                  <p class="mt-lead">
                    Hitung mundur langsung menuju 1 Januari 2027 (WIB), <strong class="text-butter">${escapeHtml(visitorName)}</strong>.
                  </p>
                `
                : `
                  <h1 class="district-lead-title">Selamat Tahun Baru 2027, ${escapeHtml(visitorName)}</h1>
                  <p class="mt-lead">
                    Selamat masuk tahun baru. Makasih udah ikut nemenin malam pergantian tahun di Midnight Carnival.
                  </p>
                `
            }
          </header>

          <div class="cd-plaza-stage">
            <div class="cd-garland" aria-hidden="true">${garlandHtml}</div>

            <div class="cd-scene-wrap">
              <img
                src="${isCeleb ? fireworksUrl : plazaUrl}"
                alt="${isCeleb ? 'Kembang api tengah malam menyambut Tahun Baru 2027' : 'Grand Countdown Plaza dengan menara jam dan panggung utama'}"
              >
              ${
                !isCeleb
                  ? `
                    <div class="cd-stage-hang" aria-label="Hitung mundur Tahun Baru 2027 WIB">
                      <div class="cd-clock-board">
                        <div class="cd-flap"><span class="cd-flap__num" data-cd="days">--</span><span class="cd-flap__lbl">Hari</span></div>
                        <div class="cd-flap"><span class="cd-flap__num" data-cd="hours">--</span><span class="cd-flap__lbl">Jam</span></div>
                        <div class="cd-flap"><span class="cd-flap__num" data-cd="minutes">--</span><span class="cd-flap__lbl">Menit</span></div>
                        <div class="cd-flap"><span class="cd-flap__num" data-cd="seconds">--</span><span class="cd-flap__lbl">Detik</span></div>
                      </div>
                    </div>
                  `
                  : '<canvas id="cdFxCanvas" class="cd-fx-canvas" width="1600" height="900" aria-hidden="true"></canvas>'
              }
            </div>
          </div>

          ${
            isCeleb
              ? `
                <div class="mc-cluster" style="justify-content:center; margin-top:var(--space-2);">
                  <button type="button" class="mc-btn mc-btn--turquoise" id="btnReplayFireworks">
                    Ulangi Kembang Api
                  </button>
                  <a href="#/keepsakes" class="mc-btn mc-btn--gold" data-sfx-nav>
                    Buka Kenangan
                  </a>
                </div>
              `
              : ''
          }
        </div>
      </section>
    `;

    rootEl.querySelectorAll('[data-sfx-nav]').forEach((a) => {
      a.addEventListener('click', () => audioManager.playSfx('ui-transition'));
    });

    rootEl.querySelector('#btnReplayFireworks')?.addEventListener('click', () => {
      const fxCanvas = rootEl.querySelector('#cdFxCanvas');
      if (fxCanvas) {
        launchFireworkBurst(fxCanvas.width, fxCanvas.height, true);
        window.setTimeout(() => launchFireworkBurst(fxCanvas.width, fxCanvas.height, true), 260);
        spawnConfettiWave(fxCanvas.width);
      }
    });

    if (isCeleb) {
      visitorState.markCelebrationViewed();
      startCelebrationFx(rootEl.querySelector('#cdFxCanvas'));
    }

    startClockInterval();
  }

  render();

  return () => {
    stopFx();
    if (timerId !== null) window.clearInterval(timerId);
    if (switchedBgm && audioManager.isSoundActive()) {
      audioManager.playBgm('carnival-ambience');
    }
  };
}
