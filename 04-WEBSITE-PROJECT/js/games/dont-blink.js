/**
 * Game 23 - Don't Blink
 * Watch drifting night fireflies carefully and tap the instant the Golden Comet flashes across 5 tense rounds.
 */

import { registerGame } from './game-engine.js';
import { drawNightBackdrop, loadSprites, randRange, setupArcadeCanvas } from './game-utils.js';

registerGame('dont-blink', async ({ stage, session, hud, audio }) => {
  const wrap = document.createElement('div');
  wrap.className = 'arcade-board';
  const canvasHost = document.createElement('div');
  canvasHost.style.width = '100%';
  const feedback = document.createElement('div');
  feedback.className = 'arcade-feedback';
  feedback.textContent = 'Jangan berkedip! Ketuk panggung hanya saat Komet Emas melintas.';
  wrap.append(canvasHost, feedback);
  stage.appendChild(wrap);

  const { canvas, ctx, width, height } = setupArcadeCanvas(canvasHost, 680, 360);
  const sprites = await loadSprites(['23_shooting_stars_01']);
  if (session.destroyed) return;

  const fireflies = Array.from({ length: 14 }, () => ({
    x: randRange(40, width - 40),
    y: randRange(40, height - 40),
    vx: randRange(-26, 26),
    vy: randRange(-18, 18),
    phase: randRange(0, Math.PI * 2),
  }));

  let round = 0;
  const maxRounds = 5;
  let score = 0;
  let caught = 0;
  let cometActive = false;
  let cometX = 0;
  let cometY = 0;
  let roundLocked = false;
  let cometHideTimer = null;
  let spawnTimer = null;

  hud.show('Skor', '0', 'Ronde', '1/5', 'Tertangkap', '0');

  function startRound() {
    round += 1;
    roundLocked = false;
    cometActive = false;
    hud.setMid(`${round}/${maxRounds}`);
    feedback.textContent = 'Perhatikan langit… tunggu Komet Emas muncul!';

    const delay = 1300 + Math.random() * 2200;
    spawnTimer = session.setTimeout(() => {
      cometActive = true;
      cometX = randRange(130, width - 130);
      cometY = randRange(80, height - 80);
      audio.playSfx('celestial-shooting-star');
      feedback.textContent = 'KOMET EMAS MUNCUL! KETUK SEKARANG!';

      const windowMs = Math.max(640, 1050 - round * 75);
      cometHideTimer = session.setTimeout(() => {
        if (!cometActive || roundLocked) return;
        cometActive = false;
        roundLocked = true;
        audio.playSfx('game-fail');
        feedback.textContent = 'Telat sedikit, kometnya keburu lenyap!';
        session.setTimeout(nextOrEnd, 850);
      }, windowMs);
    }, delay);
  }

  function nextOrEnd() {
    if (round >= maxRounds) {
      session.finish({
        score,
        scoreLabel: `${score} poin`,
        headline: caught >= 4 ? 'Tak Pernah Berkedip!' : 'Pengawasan Langit Tuntas!',
        summary: `Kamu menangkap ${caught} dari ${maxRounds} kemunculan Komet Emas.`,
        win: caught >= 3,
      });
    } else {
      startRound();
    }
  }

  session.listen(canvas, 'pointerdown', () => {
    if (roundLocked) return;
    roundLocked = true;
    session.clearTimeout(spawnTimer);
    session.clearTimeout(cometHideTimer);

    if (cometActive) {
      cometActive = false;
      caught += 1;
      score += 35;
      hud.setLeft(String(score));
      hud.setRight(String(caught));
      audio.playSfx('game-bell');
      feedback.textContent = 'Tertangkap sekejap mata! (+35 poin)';
    } else {
      audio.playSfx('ui-error');
      feedback.textContent = 'Itu baru kunang-kunang biasa. Jangan terkecoh!';
    }
    session.setTimeout(nextOrEnd, 900);
  });

  startRound();

  session.rafLoop((dt) => {
    drawNightBackdrop(ctx, width, height);

    // Gentle drifting decoy fireflies
    fireflies.forEach((f) => {
      f.x += f.vx * dt;
      f.y += f.vy * dt;
      f.phase += dt * 3;
      if (f.x < 20 || f.x > width - 20) f.vx *= -1;
      if (f.y < 20 || f.y > height - 20) f.vy *= -1;
      ctx.fillStyle = `rgba(137, 117, 184, ${0.35 + 0.35 * Math.sin(f.phase)})`;
      ctx.beginPath();
      ctx.arc(f.x, f.y, 4.5, 0, Math.PI * 2);
      ctx.fill();
    });

    // Golden Comet flash
    if (cometActive) {
      const grad = ctx.createRadialGradient(cometX, cometY, 6, cometX, cometY, 68);
      grad.addColorStop(0, 'rgba(241, 220, 168, 0.85)');
      grad.addColorStop(1, 'rgba(241, 220, 168, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cometX, cometY, 68, 0, Math.PI * 2);
      ctx.fill();

      const img = sprites.get('23_shooting_stars_01');
      if (img) ctx.drawImage(img, cometX - 58, cometY - 40, 116, 80);
    }
  });
});
