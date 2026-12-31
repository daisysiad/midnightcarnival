/**
 * Game 16 - Wheel of Fortune
 * Smooth physics-eased rotating carnival wheel across 3 spins with brass wedge ticks.
 */

import { WHEEL_WEDGES } from '../../data/games/game-data.js';
import { registerGame } from './game-engine.js';
import { setupArcadeCanvas } from './game-utils.js';

registerGame('wheel-fortune', ({ stage, session, hud, audio }) => {
  const wrap = document.createElement('div');
  wrap.className = 'arcade-board';
  const canvasHost = document.createElement('div');
  canvasHost.style.width = '100%';
  canvasHost.style.maxWidth = '420px';
  const spinBtn = document.createElement('button');
  spinBtn.type = 'button';
  spinBtn.className = 'mc-btn mc-btn--gold';
  spinBtn.textContent = 'Putar Roda';
  const feedback = document.createElement('div');
  feedback.className = 'arcade-feedback';
  feedback.textContent = 'Tekan Putar Roda untuk memulai putaran pertamamu.';
  wrap.append(canvasHost, spinBtn, feedback);
  stage.appendChild(wrap);

  const { ctx, width, height } = setupArcadeCanvas(canvasHost, 420, 420);
  const cx = width / 2;
  const cy = height / 2 + 6;
  const radius = 178;
  const n = WHEEL_WEDGES.length;
  const wedgeAngle = (Math.PI * 2) / n;

  let angle = 0;
  let angVel = 0;
  let spinning = false;
  let spinsLeft = 3;
  let score = 0;
  let lastWedgeIdx = -1;

  hud.show('Skor', '0', 'Putaran', '3 tersisa', 'Hadiah', '-');

  function drawWheel() {
    ctx.clearRect(0, 0, width, height);

    // Outer brass rim
    ctx.save();
    ctx.translate(cx, cy);
    ctx.beginPath();
    ctx.arc(0, 0, radius + 12, 0, Math.PI * 2);
    ctx.fillStyle = '#A97B2E';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#F1DCA8';
    ctx.stroke();

    ctx.rotate(angle);
    WHEEL_WEDGES.forEach((w, i) => {
      const a0 = i * wedgeAngle - Math.PI / 2;
      const a1 = a0 + wedgeAngle;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, radius, a0, a1);
      ctx.closePath();
      ctx.fillStyle = w.color;
      ctx.fill();
      ctx.strokeStyle = '#F1DCA8';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.save();
      ctx.rotate(a0 + wedgeAngle / 2);
      ctx.textAlign = 'right';
      ctx.fillStyle = '#FAF2E3';
      ctx.font = '700 13px Georgia, serif';
      ctx.fillText(w.label, radius - 16, 4);
      ctx.restore();
    });

    // Center hub
    ctx.beginPath();
    ctx.arc(0, 0, 26, 0, Math.PI * 2);
    ctx.fillStyle = '#F1DCA8';
    ctx.fill();
    ctx.strokeStyle = '#641F38';
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.restore();

    // Top brass pointer (sharp tip pointing downward into the winning wedge)
    ctx.beginPath();
    ctx.moveTo(cx, cy - radius + 6);
    ctx.lineTo(cx - 13, cy - radius - 20);
    ctx.lineTo(cx + 13, cy - radius - 20);
    ctx.closePath();
    ctx.fillStyle = '#F1DCA8';
    ctx.fill();
    ctx.strokeStyle = '#441224';
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  function currentWedgeIndex() {
    const norm = (((-angle) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
    return Math.floor(norm / wedgeAngle) % n;
  }

  session.listen(spinBtn, 'click', () => {
    if (spinning || spinsLeft <= 0) return;
    spinning = true;
    spinBtn.disabled = true;
    spinsLeft -= 1;
    hud.setMid(`${spinsLeft} tersisa`);
    angVel = 11 + Math.random() * 6;
    audio.playSfx('machine-lever');
    feedback.textContent = 'Roda berputar…';
  });

  drawWheel();

  session.rafLoop((dt) => {
    if (spinning) {
      angle += angVel * dt;
      angVel *= Math.pow(0.24, dt); // Smooth realistic friction decay
      const curIdx = currentWedgeIndex();
      if (curIdx !== lastWedgeIdx) {
        lastWedgeIdx = curIdx;
        audio.playSfx('game-wheel-tick', { minIntervalMs: 40 });
      }
      if (angVel < 0.08) {
        spinning = false;
        angVel = 0;
        const winWedge = WHEEL_WEDGES[currentWedgeIndex()];
        score += winWedge.pts;
        hud.setLeft(String(score));
        hud.setRight(winWedge.label);
        feedback.textContent = `${winWedge.label} (+${winWedge.pts} poin). ${winWedge.note}`;
        audio.playSfx('game-bell');

        if (spinsLeft <= 0) {
          session.setTimeout(() => {
            session.finish({
              score,
              scoreLabel: `${score} poin`,
              headline: score >= 110 ? 'Roda Keberuntungan Bersinar!' : 'Tiga Putaran Selesai!',
              summary: `Kamu mengumpulkan ${score} poin dari 3 putaran Wheel of Fortune.`,
              win: true,
            });
          }, 950);
        } else {
          spinBtn.disabled = false;
        }
      }
    }
    drawWheel();
  });
});
