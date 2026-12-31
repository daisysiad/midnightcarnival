/**
 * Game 02 - Ring Toss
 * Aim horizontally and time the oscillating throw power bar to land painted rings on 5 brass pegs.
 */

import { registerGame } from './game-engine.js';
import { clamp, drawNightBackdrop, loadSprites, setupArcadeCanvas } from './game-utils.js';

registerGame('ring-toss', async ({ stage, session, hud, audio }) => {
  const wrap = document.createElement('div');
  wrap.className = 'arcade-board';
  const canvasHost = document.createElement('div');
  canvasHost.style.width = '100%';
  const controls = document.createElement('div');
  controls.className = 'mc-cluster';
  controls.innerHTML = `<button type="button" class="mc-btn mc-btn--gold" id="btnThrowRing">Lempar Gelang</button>`;
  const feedback = document.createElement('div');
  feedback.className = 'arcade-feedback';
  feedback.textContent = 'Geser posisi gelang di papan, lalu tekan Lempar Gelang saat tenaga pas.';
  wrap.append(canvasHost, controls, feedback);
  stage.appendChild(wrap);

  const { canvas, ctx, width, height, getPointerPos } = setupArcadeCanvas(canvasHost, 700, 400);
  const sprites = await loadSprites(['22_rings_02', '22_rings_03', '22_rings_04', '22_stands_07', '22_stands_08']);
  if (session.destroyed) return;

  const pegs = [
    { x: 185, y: 245, pts: 15, r: 22, powerTarget: 0.34, landed: 0 },
    { x: 515, y: 245, pts: 15, r: 22, powerTarget: 0.34, landed: 0 },
    { x: 350, y: 205, pts: 25, r: 20, powerTarget: 0.56, landed: 0 },
    { x: 240, y: 148, pts: 40, r: 18, powerTarget: 0.82, landed: 0 },
    { x: 460, y: 148, pts: 40, r: 18, powerTarget: 0.82, landed: 0 },
  ];

  let aimX = width / 2;
  let ringsLeft = 8;
  let score = 0;
  let hits = 0;
  let powerPhase = 0;
  let flyingRing = null;
  const ringSprites = ['22_rings_02', '22_rings_03', '22_rings_04'];

  hud.show('Skor', '0', 'Masuk', '0', 'Gelang', '8');

  const updateAim = (ev) => {
    const p = getPointerPos(ev);
    aimX = clamp(p.x, 90, width - 90);
  };
  session.listen(canvas, 'pointermove', updateAim);
  session.listen(canvas, 'pointerdown', (ev) => {
    updateAim(ev);
    throwRing();
  });

  function throwRing() {
    if (flyingRing || ringsLeft <= 0) return;
    const power = 0.5 + 0.5 * Math.sin(powerPhase);
    ringsLeft -= 1;
    hud.setRight(String(ringsLeft));
    audio.playSfx('game-toss');

    const targetY = 305 - power * 185;
    flyingRing = {
      startX: aimX,
      startY: height - 36,
      targetX: aimX,
      targetY,
      t: 0,
      dur: 0.58,
      spriteId: ringSprites[ringsLeft % ringSprites.length],
    };
  }

  session.listen(controls.querySelector('#btnThrowRing'), 'click', throwRing);

  session.rafLoop((dt) => {
    powerPhase += dt * 3.1;
    const power = 0.5 + 0.5 * Math.sin(powerPhase);

    if (flyingRing) {
      flyingRing.t += dt / flyingRing.dur;
      if (flyingRing.t >= 1) {
        const landedX = flyingRing.targetX;
        const landedY = flyingRing.targetY;
        let scoredPeg = null;
        for (const peg of pegs) {
          const d = Math.hypot(landedX - peg.x, landedY - peg.y);
          if (d <= peg.r + 18) {
            scoredPeg = peg;
            break;
          }
        }
        if (scoredPeg) {
          scoredPeg.landed += 1;
          score += scoredPeg.pts;
          hits += 1;
          hud.setLeft(String(score));
          hud.setMid(String(hits));
          feedback.textContent = `Masuk pasak! +${scoredPeg.pts} poin!`;
          audio.playSfx('game-bell');
        } else {
          feedback.textContent = 'Melenceng tipis. Atur lagi posisi dan tenaga lemparanmu.';
          audio.playSfx('ui-error');
        }
        flyingRing = null;

        if (ringsLeft <= 0) {
          session.setTimeout(() => {
            session.finish({
              score,
              scoreLabel: `${score} poin`,
              headline: hits >= 4 ? 'Bidikan Tajam!' : 'Lemparan Cukup Baik!',
              summary: `${hits} dari 8 gelang berhasil masuk ke pasak.`,
              win: hits >= 2,
            });
          }, 550);
        }
      }
    }

    drawNightBackdrop(ctx, width, height);

    // Carnival wooden table surface
    const tableGrad = ctx.createLinearGradient(0, 115, 0, height);
    tableGrad.addColorStop(0, '#3D222B');
    tableGrad.addColorStop(1, '#26141C');
    ctx.fillStyle = tableGrad;
    ctx.fillRect(48, 115, width - 96, height - 115);
    ctx.strokeStyle = '#D9A64E';
    ctx.lineWidth = 2;
    ctx.strokeRect(48, 115, width - 96, height - 115);

    // Draw pegs back to front
    const pegImg = sprites.get('22_stands_08');
    pegs.forEach((peg) => {
      if (pegImg) {
        ctx.drawImage(pegImg, peg.x - 22, peg.y - 44, 44, 64);
      } else {
        ctx.fillStyle = '#D9A64E';
        ctx.fillRect(peg.x - 6, peg.y - 36, 12, 42);
      }
      ctx.fillStyle = '#F1DCA8';
      ctx.font = '700 12px Consolas, monospace';
      ctx.textAlign = 'center';
      ctx.fillText(`${peg.pts}`, peg.x, peg.y + 34);
    });

    // Aiming line + projected landing oval
    if (!flyingRing && ringsLeft > 0) {
      const previewY = 305 - power * 185;
      ctx.strokeStyle = 'rgba(241, 220, 168, 0.35)';
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.moveTo(aimX, height - 32);
      ctx.lineTo(aimX, previewY);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.strokeStyle = 'rgba(217, 166, 78, 0.78)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(aimX, previewY, 22, 10, 0, 0, Math.PI * 2);
      ctx.stroke();

      const readyImg = sprites.get(ringSprites[ringsLeft % ringSprites.length]);
      if (readyImg) ctx.drawImage(readyImg, aimX - 28, height - 58, 56, 36);
    }

    // Power gauge on right edge
    const gx = width - 30;
    const gy = 120;
    const gh = 190;
    ctx.fillStyle = 'rgba(18, 22, 42, 0.9)';
    ctx.fillRect(gx - 8, gy, 16, gh);
    ctx.strokeStyle = '#D9A64E';
    ctx.strokeRect(gx - 8, gy, 16, gh);
    const fillH = power * gh;
    ctx.fillStyle = '#E77C83';
    ctx.fillRect(gx - 6, gy + gh - fillH, 12, fillH);

    // Flying ring arc
    if (flyingRing) {
      const t = flyingRing.t;
      const x = flyingRing.startX + (flyingRing.targetX - flyingRing.startX) * t;
      const arc = Math.sin(t * Math.PI) * 95;
      const y = flyingRing.startY + (flyingRing.targetY - flyingRing.startY) * t - arc;
      const scale = 1 - t * 0.32;
      const img = sprites.get(flyingRing.spriteId);
      const rw = 64 * scale;
      const rh = 40 * scale;
      if (img) ctx.drawImage(img, x - rw / 2, y - rh / 2, rw, rh);
    }
  });
});
