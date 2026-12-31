/**
 * Game 04 - Shooting Stars
 * Click/tap luminous shooting stars streaking diagonally across the midnight sky for streak multipliers.
 */

import { registerGame } from './game-engine.js';
import { drawNightBackdrop, loadSprites, randRange, setupArcadeCanvas } from './game-utils.js';

registerGame('shooting-stars', async ({ stage, session, hud, audio }) => {
  const { canvas, ctx, width, height, getPointerPos } = setupArcadeCanvas(stage, 700, 420);
  const starIds = ['23_shooting_stars_01', '23_shooting_stars_02', '23_shooting_stars_03', '23_shooting_stars_04'];
  const sprites = await loadSprites([...starIds, '23_pop_effects_02']);
  if (session.destroyed) return;

  const meteors = [];
  const sparks = [];
  let score = 0;
  let streak = 0;
  let hits = 0;
  let timeLeft = 22;
  let spawnTimer = 0.2;

  hud.show('Skor', '0', 'Beruntun', '0x', 'Waktu', '22 dtk');

  function spawnMeteor() {
    const fromLeft = Math.random() < 0.5;
    const speed = randRange(230, 360);
    const angle = fromLeft ? randRange(0.22, 0.55) : Math.PI - randRange(0.22, 0.55);
    meteors.push({
      x: fromLeft ? -40 : width + 40,
      y: randRange(40, height * 0.55),
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      r: 36,
      spriteId: starIds[Math.floor(Math.random() * starIds.length)],
    });
  }

  session.listen(canvas, 'pointerdown', (ev) => {
    const p = getPointerPos(ev);
    let hit = false;
    for (let i = meteors.length - 1; i >= 0; i -= 1) {
      const m = meteors[i];
      if (Math.hypot(p.x - m.x, p.y - m.y) <= m.r + 16) {
        hit = true;
        streak += 1;
        hits += 1;
        const pts = 15 + Math.min(streak, 6) * 5;
        score += pts;
        hud.setLeft(String(score));
        hud.setMid(`${streak}x`);
        audio.playSfx('celestial-star');
        sparks.push({ x: m.x, y: m.y, text: `+${pts}`, life: 0.55 });
        meteors.splice(i, 1);
        break;
      }
    }
    if (!hit) {
      streak = 0;
      hud.setMid('0x');
    }
  });

  session.setInterval(() => {
    timeLeft -= 1;
    hud.setRight(`${Math.max(0, timeLeft)} dtk`);
    if (timeLeft <= 0) {
      session.finish({
        score,
        scoreLabel: `${score} poin`,
        headline: hits >= 14 ? 'Mata Elang Langit Malam!' : 'Langit Penuh Kilatan!',
        summary: `Kamu menangkap ${hits} bintang jatuh melesat dalam 22 detik.`,
        win: hits >= 6,
      });
    }
  }, 1000);

  session.rafLoop((dt) => {
    spawnTimer -= dt;
    if (spawnTimer <= 0 && meteors.length < 5) {
      spawnMeteor();
      spawnTimer = randRange(0.55, 0.95);
    }

    drawNightBackdrop(ctx, width, height);

    for (let i = meteors.length - 1; i >= 0; i -= 1) {
      const m = meteors[i];
      m.x += m.vx * dt;
      m.y += m.vy * dt;
      if (m.x < -80 || m.x > width + 80 || m.y > height + 80) {
        meteors.splice(i, 1);
        continue;
      }
      const img = sprites.get(m.spriteId);
      ctx.save();
      ctx.translate(m.x, m.y);
      if (m.vx < 0) ctx.scale(-1, 1);
      if (img) ctx.drawImage(img, -44, -30, 88, 60);
      ctx.restore();
    }

    const sparkImg = sprites.get('23_pop_effects_02');
    for (let i = sparks.length - 1; i >= 0; i -= 1) {
      const s = sparks[i];
      s.life -= dt;
      if (s.life <= 0) {
        sparks.splice(i, 1);
        continue;
      }
      ctx.save();
      ctx.globalAlpha = s.life / 0.55;
      if (sparkImg) ctx.drawImage(sparkImg, s.x - 34, s.y - 34, 68, 68);
      ctx.fillStyle = '#F1DCA8';
      ctx.font = '700 18px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(s.text, s.x, s.y - 20);
      ctx.restore();
    }
  });
});
