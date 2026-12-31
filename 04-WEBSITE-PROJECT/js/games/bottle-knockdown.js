/**
 * Game 06 - Bottle Knockdown
 * Throw striped carnival balls into a 6-bottle pyramid with impulse scattering across 5 throws.
 */

import { registerGame } from './game-engine.js';
import { drawNightBackdrop, loadSprites, randRange, setupArcadeCanvas } from './game-utils.js';

registerGame('bottle-knockdown', async ({ stage, session, hud, audio }) => {
  const wrap = document.createElement('div');
  wrap.className = 'arcade-board';
  const canvasHost = document.createElement('div');
  canvasHost.style.width = '100%';
  const feedback = document.createElement('div');
  feedback.className = 'arcade-feedback';
  feedback.textContent = 'Klik atau ketuk sasaran botol untuk melempar bola.';
  wrap.append(canvasHost, feedback);
  stage.appendChild(wrap);

  const { canvas, ctx, width, height, getPointerPos } = setupArcadeCanvas(canvasHost, 700, 410);
  const sprites = await loadSprites(['22_bottles_pins_01', '22_bottles_pins_02', '22_bottles_pins_04', '22_balls_01', '22_balls_03']);
  if (session.destroyed) return;

  const shelfY = 278;
  const bottleIds = ['22_bottles_pins_01', '22_bottles_pins_02', '22_bottles_pins_04'];
  const bottles = [
    // Bottom row (3)
    { x: 292, y: shelfY - 38, vx: 0, vy: 0, rot: 0, vrot: 0, knocked: false, id: bottleIds[0] },
    { x: 350, y: shelfY - 38, vx: 0, vy: 0, rot: 0, vrot: 0, knocked: false, id: bottleIds[1] },
    { x: 408, y: shelfY - 38, vx: 0, vy: 0, rot: 0, vrot: 0, knocked: false, id: bottleIds[2] },
    // Mid row (2)
    { x: 321, y: shelfY - 110, vx: 0, vy: 0, rot: 0, vrot: 0, knocked: false, id: bottleIds[1] },
    { x: 379, y: shelfY - 110, vx: 0, vy: 0, rot: 0, vrot: 0, knocked: false, id: bottleIds[0] },
    // Top (1)
    { x: 350, y: shelfY - 182, vx: 0, vy: 0, rot: 0, vrot: 0, knocked: false, id: bottleIds[2] },
  ];

  let ballsLeft = 5;
  let knockedCount = 0;
  let ball = null;
  let aim = { x: 350, y: 185 };

  hud.show('Jatuh', '0/6', 'Skor', '0', 'Bola', '5');

  session.listen(canvas, 'pointermove', (ev) => {
    aim = getPointerPos(ev);
  });

  session.listen(canvas, 'pointerdown', (ev) => {
    if (ball || ballsLeft <= 0) return;
    aim = getPointerPos(ev);
    ballsLeft -= 1;
    hud.setRight(String(ballsLeft));
    audio.playSfx('game-toss');
    ball = {
      startX: width / 2,
      startY: height - 24,
      tx: aim.x,
      ty: aim.y,
      t: 0,
      dur: 0.42,
      spriteId: ballsLeft % 2 === 0 ? '22_balls_01' : '22_balls_03',
    };
  });

  function checkEnd() {
    if (knockedCount >= bottles.length || ballsLeft <= 0) {
      const bonus = knockedCount === bottles.length ? ballsLeft * 20 : 0;
      const totalScore = knockedCount * 25 + bonus;
      session.setTimeout(() => {
        session.finish({
          score: totalScore,
          scoreLabel: `${totalScore} poin`,
          headline: knockedCount === 6 ? 'Semua Botol Runtuh!' : 'Lemparan Tuntas!',
          summary: `${knockedCount} dari 6 botol berhasil dijatuhkan.`,
          win: knockedCount >= 4,
        });
      }, 650);
    }
  }

  session.rafLoop((dt) => {
    if (ball) {
      ball.t += dt / ball.dur;
      if (ball.t >= 1) {
        let hitAny = 0;
        bottles.forEach((b) => {
          if (b.knocked) return;
          const d = Math.hypot(ball.tx - b.x, ball.ty - b.y);
          if (d < 86) {
            b.knocked = true;
            b.vx = (b.x - ball.tx) * 3.4 + randRange(-80, 80);
            b.vy = -randRange(160, 290);
            b.vrot = randRange(-7, 7);
            knockedCount += 1;
            hitAny += 1;
          }
        });
        if (hitAny > 0) {
          audio.playSfx('game-crash');
          feedback.textContent = hitAny >= 3 ? `Brak! ${hitAny} botol runtuh sekaligus!` : `${hitAny} botol jatuh!`;
        } else {
          audio.playSfx('ui-error');
          feedback.textContent = 'Bola meleset. Bidik tepat ke tumpukan botol.';
        }
        hud.setLeft(`${knockedCount}/6`);
        hud.setMid(String(knockedCount * 25));
        ball = null;
        checkEnd();
      }
    }

    bottles.forEach((b) => {
      if (!b.knocked) return;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.vy += 640 * dt;
      b.rot += b.vrot * dt;
    });

    drawNightBackdrop(ctx, width, height);

    // Wooden booth shelf
    ctx.fillStyle = '#532F25';
    ctx.fillRect(150, shelfY, width - 300, 22);
    ctx.strokeStyle = '#D9A64E';
    ctx.lineWidth = 2;
    ctx.strokeRect(150, shelfY, width - 300, 22);

    // Draw bottles
    bottles.forEach((b) => {
      if (b.y > height + 80) return;
      const img = sprites.get(b.id);
      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.rotate(b.rot);
      if (img) ctx.drawImage(img, -24, -38, 48, 76);
      ctx.restore();
    });

    // Crosshair reticle
    ctx.strokeStyle = 'rgba(241, 220, 168, 0.72)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(aim.x, aim.y, 18, 0, Math.PI * 2);
    ctx.stroke();

    // Flying ball
    if (ball) {
      const t = ball.t;
      const x = ball.startX + (ball.tx - ball.startX) * t;
      const y = ball.startY + (ball.ty - ball.startY) * t - Math.sin(t * Math.PI) * 70;
      const sz = 54 * (1 - t * 0.42);
      const img = sprites.get(ball.spriteId);
      if (img) ctx.drawImage(img, x - sz / 2, y - sz / 2, sz, sz);
    }
  });
});
