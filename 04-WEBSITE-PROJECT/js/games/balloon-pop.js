/**
 * Game 03 - Balloon Pop
 * Pop bobbing carnival balloons rising across the midway corkboard before time runs out.
 */

import { registerGame } from './game-engine.js';
import { loadSprites, randRange, setupArcadeCanvas } from './game-utils.js';

registerGame('balloon-pop', async ({ stage, session, hud, audio }) => {
  const { canvas, ctx, width, height, getPointerPos } = setupArcadeCanvas(stage, 700, 420);
  const balloonIds = [
    '23_balloons_01',
    '23_balloons_02',
    '23_balloons_03',
    '23_balloons_04',
    '23_balloons_05',
    '23_balloons_06',
  ];
  const sprites = await loadSprites([...balloonIds, '23_pop_effects_01']);
  if (session.destroyed) return;

  const balloons = [];
  const bursts = [];
  let score = 0;
  let popped = 0;
  let timeLeft = 20;
  let spawnCd = 0;

  hud.show('Skor', '0', 'Pecah', '0', 'Waktu', '20 dtk');

  const spawnBalloon = (initialY = null) => {
    const isGold = Math.random() < 0.16;
    const spriteId = isGold ? '23_balloons_06' : balloonIds[Math.floor(Math.random() * 5)];
    balloons.push({
      x: randRange(60, width - 60),
      y: initialY ?? height + 50,
      vy: isGold ? randRange(125, 165) : randRange(68, 120),
      swayPhase: randRange(0, Math.PI * 2),
      swayAmp: randRange(16, 36),
      r: isGold ? 34 : 38,
      pts: isGold ? 30 : 10,
      isGold,
      spriteId,
    });
  };

  for (let i = 0; i < 6; i += 1) spawnBalloon(randRange(120, height - 40));

  session.listen(canvas, 'pointerdown', (ev) => {
    const p = getPointerPos(ev);
    for (let i = balloons.length - 1; i >= 0; i -= 1) {
      const b = balloons[i];
      if (Math.hypot(p.x - b.x, p.y - b.y) <= b.r + 12) {
        score += b.pts;
        popped += 1;
        hud.setLeft(String(score));
        hud.setMid(String(popped));
        audio.playSfx(b.isGold ? 'game-bell' : popped % 2 === 0 ? 'game-pop' : 'game-pop-alt');
        bursts.push({ x: b.x, y: b.y, text: `+${b.pts}`, life: 0.45 });
        balloons.splice(i, 1);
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
        headline: popped >= 18 ? 'Jemari Secepat Anak Panah!' : 'Papan Balon Meriah!',
        summary: `Kamu memecahkan ${popped} balon dalam 20 detik.`,
        win: popped >= 8,
      });
    }
  }, 1000);

  session.rafLoop((dt) => {
    spawnCd -= dt;
    if (spawnCd <= 0 && balloons.length < 11) {
      spawnBalloon();
      spawnCd = randRange(0.32, 0.58);
    }

    // Warm striped carnival booth backdrop
    ctx.fillStyle = '#2B1726';
    ctx.fillRect(0, 0, width, height);
    for (let x = 0; x < width; x += 70) {
      ctx.fillStyle = (x / 70) % 2 === 0 ? 'rgba(100, 31, 56, 0.45)' : 'rgba(32, 42, 80, 0.45)';
      ctx.fillRect(x, 0, 70, height);
    }

    for (let i = balloons.length - 1; i >= 0; i -= 1) {
      const b = balloons[i];
      b.y -= b.vy * dt;
      b.swayPhase += dt * 2.4;
      const drawX = b.x + Math.sin(b.swayPhase) * b.swayAmp * 0.25;
      b.x = drawX;

      if (b.y < -70) {
        balloons.splice(i, 1);
        continue;
      }

      const img = sprites.get(b.spriteId);
      if (img) {
        ctx.drawImage(img, b.x - b.r, b.y - b.r * 1.18, b.r * 2, b.r * 2.45);
      } else {
        ctx.fillStyle = b.isGold ? '#F1DCA8' : '#E77C83';
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    const burstImg = sprites.get('23_pop_effects_01');
    for (let i = bursts.length - 1; i >= 0; i -= 1) {
      const p = bursts[i];
      p.life -= dt;
      if (p.life <= 0) {
        bursts.splice(i, 1);
        continue;
      }
      ctx.save();
      ctx.globalAlpha = p.life / 0.45;
      if (burstImg) ctx.drawImage(burstImg, p.x - 36, p.y - 36, 72, 72);
      ctx.fillStyle = '#FFF5D6';
      ctx.font = '700 18px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(p.text, p.x, p.y - 18);
      ctx.restore();
    }
  });
});
