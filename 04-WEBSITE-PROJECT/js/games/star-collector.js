/**
 * Game 26 - Star Collector
 * 20-second constellation blitz: tap blooming stars before they fade, chain combos, avoid dim fading stars.
 */

import { registerGame } from './game-engine.js';
import { drawNightBackdrop, loadSprites, randRange, setupArcadeCanvas } from './game-utils.js';

registerGame('star-collector', async ({ stage, session, hud, audio }) => {
  const { canvas, ctx, width, height, getPointerPos } = setupArcadeCanvas(stage, 700, 410);
  const NORMAL_IDS = ['26_collectible_stars_01', '26_collectible_stars_02', '26_collectible_stars_03', '26_collectible_stars_04'];
  const GOLD_ID = '26_collectible_stars_10';
  const DIM_ID = '26_collectible_stars_12';
  const sprites = await loadSprites([...NORMAL_IDS, GOLD_ID, DIM_ID]);
  if (session.destroyed) return;

  const stars = [];
  const floats = [];
  let score = 0;
  let collected = 0;
  let timeLeft = 20;
  let spawnCd = 0;

  hud.show('Skor', '0', 'Bintang', '0', 'Waktu', '20 dtk');

  function spawnStar() {
    const roll = Math.random();
    const kind = roll < 0.16 ? 'dim' : roll < 0.34 ? 'gold' : 'normal';
    const maxLife = kind === 'gold' ? 1.55 : kind === 'dim' ? 2.2 : 2.1;
    stars.push({
      kind,
      spriteId: kind === 'dim' ? DIM_ID : kind === 'gold' ? GOLD_ID : NORMAL_IDS[Math.floor(Math.random() * NORMAL_IDS.length)],
      x: randRange(52, width - 52),
      y: randRange(52, height - 52),
      r: kind === 'gold' ? 34 : 30,
      life: maxLife,
      maxLife,
    });
  }

  for (let i = 0; i < 4; i += 1) spawnStar();

  session.listen(canvas, 'pointerdown', (ev) => {
    const p = getPointerPos(ev);
    for (let i = stars.length - 1; i >= 0; i -= 1) {
      const s = stars[i];
      if (Math.hypot(p.x - s.x, p.y - s.y) <= s.r + 12) {
        if (s.kind === 'dim') {
          score = Math.max(0, score - 10);
          audio.playSfx('game-fail');
          floats.push({ x: s.x, y: s.y, text: '-10', color: '#E77C83', life: 0.55 });
        } else {
          const pts = s.kind === 'gold' ? 25 : 10;
          score += pts;
          collected += 1;
          audio.playSfx(s.kind === 'gold' ? 'celestial-star' : 'game-coin');
          floats.push({ x: s.x, y: s.y, text: `+${pts}`, color: '#F1DCA8', life: 0.55 });
        }
        hud.setLeft(String(score));
        hud.setMid(String(collected));
        stars.splice(i, 1);
        break;
      }
    }
  });

  session.setInterval(() => {
    timeLeft -= 1;
    hud.setRight(`${Math.max(0, timeLeft)} dtk`);
    if (timeLeft <= 0) {
      session.finish({
        score,
        scoreLabel: `${score} poin`,
        headline: collected >= 18 ? 'Kolektor Bintang Sejati!' : 'Papan Bintang Meriah!',
        summary: `Kamu mengumpulkan ${collected} bintang menyala dalam 20 detik.`,
        win: collected >= 10,
      });
    }
  }, 1000);

  session.rafLoop((dt) => {
    spawnCd -= dt;
    if (spawnCd <= 0 && stars.length < 9) {
      spawnStar();
      spawnCd = randRange(0.28, 0.52);
    }

    drawNightBackdrop(ctx, width, height);

    for (let i = stars.length - 1; i >= 0; i -= 1) {
      const s = stars[i];
      s.life -= dt;
      if (s.life <= 0) {
        stars.splice(i, 1);
        continue;
      }
      const ratio = s.life / s.maxLife;
      const scale = ratio < 0.25 ? ratio / 0.25 : ratio > 0.85 ? (1 - ratio) / 0.15 * 0.3 + 0.7 : 1;
      const sz = s.r * 2 * Math.max(0.35, scale);
      const img = sprites.get(s.spriteId);

      ctx.save();
      ctx.globalAlpha = Math.min(1, ratio * 2.2) * (s.kind === 'dim' ? 0.55 : 1);
      if (s.kind === 'gold') {
        ctx.shadowColor = 'rgba(241, 220, 168, 0.85)';
        ctx.shadowBlur = 18;
      }
      if (img) ctx.drawImage(img, s.x - sz / 2, s.y - sz / 2, sz, sz);
      ctx.restore();
    }

    for (let i = floats.length - 1; i >= 0; i -= 1) {
      const f = floats[i];
      f.y -= 44 * dt;
      f.life -= dt;
      if (f.life <= 0) {
        floats.splice(i, 1);
        continue;
      }
      ctx.save();
      ctx.globalAlpha = f.life / 0.55;
      ctx.fillStyle = f.color;
      ctx.font = '700 18px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(f.text, f.x, f.y);
      ctx.restore();
    }
  });
});
