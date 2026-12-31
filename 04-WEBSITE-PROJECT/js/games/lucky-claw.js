/**
 * Game 07 - Lucky Claw
 * Steer the brass claw left/right and drop it to lift carnival prizes across 5 tokens.
 */

import { registerGame } from './game-engine.js';
import { clamp, drawNightBackdrop, loadSprites, setupArcadeCanvas } from './game-utils.js';

registerGame('lucky-claw', async ({ stage, session, hud, audio }) => {
  const wrap = document.createElement('div');
  wrap.className = 'arcade-board';
  const canvasHost = document.createElement('div');
  canvasHost.style.width = '100%';
  const controls = document.createElement('div');
  controls.className = 'mc-cluster';
  controls.innerHTML = `
    <button type="button" class="mc-btn mc-btn--ghost" id="btnClawLeft">&larr; Kiri</button>
    <button type="button" class="mc-btn mc-btn--gold" id="btnClawDrop">Turunkan Capit</button>
    <button type="button" class="mc-btn mc-btn--ghost" id="btnClawRight">Kanan &rarr;</button>
  `;
  const feedback = document.createElement('div');
  feedback.className = 'arcade-feedback';
  feedback.textContent = 'Arahkan capit tepat di atas hadiah lalu tekan Turunkan Capit.';
  wrap.append(canvasHost, controls, feedback);
  stage.appendChild(wrap);

  const { canvas, ctx, width, height } = setupArcadeCanvas(canvasHost, 700, 390);
  const prizeIds = [
    '25_memory_symbols_07',
    '25_memory_symbols_15',
    '25_memory_symbols_21',
    '25_memory_symbols_06',
    '25_memory_symbols_01',
    '25_memory_symbols_14',
  ];
  const sprites = await loadSprites(prizeIds);
  if (session.destroyed) return;

  const prizes = [
    { x: 135, y: 332, pts: 30, name: 'Mahkota Emas', id: prizeIds[0], taken: false },
    { x: 225, y: 336, pts: 25, name: 'Kuda Komidi', id: prizeIds[1], taken: false },
    { x: 325, y: 330, pts: 40, name: 'Kado Karnaval', id: prizeIds[2], taken: false },
    { x: 420, y: 336, pts: 20, name: 'Lonceng Kuningan', id: prizeIds[3], taken: false },
    { x: 510, y: 332, pts: 35, name: 'Bulan Sabit', id: prizeIds[4], taken: false },
    { x: 595, y: 334, pts: 30, name: 'Teleskop Mini', id: prizeIds[5], taken: false },
  ];

  let clawX = 180;
  let clawY = 74;
  let state = 'aim'; // aim | drop | lift
  let grabbed = null;
  let tokens = 5;
  let score = 0;
  let wonCount = 0;
  let moveDir = 0;

  hud.show('Skor', '0', 'Terangkat', '0', 'Koin', '5');

  const bindHold = (btn, dir) => {
    session.listen(btn, 'pointerdown', () => { moveDir = dir; });
    session.listen(btn, 'pointerup', () => { moveDir = 0; });
    session.listen(btn, 'pointerleave', () => { moveDir = 0; });
  };
  bindHold(controls.querySelector('#btnClawLeft'), -1);
  bindHold(controls.querySelector('#btnClawRight'), 1);

  session.listen(window, 'keydown', (e) => {
    if (e.key === 'ArrowLeft' || e.key === 'a') moveDir = -1;
    if (e.key === 'ArrowRight' || e.key === 'd') moveDir = 1;
    if (e.key === ' ' || e.key === 'Enter') dropClaw();
  });
  session.listen(window, 'keyup', (e) => {
    if (['ArrowLeft', 'ArrowRight', 'a', 'd'].includes(e.key)) moveDir = 0;
  });

  function dropClaw() {
    if (state !== 'aim' || tokens <= 0) return;
    tokens -= 1;
    hud.setRight(String(tokens));
    state = 'drop';
    moveDir = 0;
    audio.playSfx('machine-lever');
  }
  session.listen(controls.querySelector('#btnClawDrop'), 'click', dropClaw);
  session.listen(canvas, 'pointerdown', dropClaw);

  session.rafLoop((dt) => {
    if (state === 'aim') {
      clawX = clamp(clawX + moveDir * 240 * dt, 90, width - 90);
    } else if (state === 'drop') {
      clawY += 270 * dt;
      if (clawY >= 312) {
        // Check closest available prize
        let closest = null;
        let bestD = 36;
        prizes.forEach((p) => {
          if (p.taken) return;
          const d = Math.abs(p.x - clawX);
          if (d < bestD) {
            bestD = d;
            closest = p;
          }
        });
        if (closest) {
          grabbed = closest;
          closest.taken = true;
          audio.playSfx('game-coin');
        } else {
          audio.playSfx('ui-error');
        }
        state = 'lift';
      }
    } else if (state === 'lift') {
      clawY -= 250 * dt;
      if (grabbed) {
        grabbed.x = clawX;
        grabbed.y = clawY + 28;
      }
      if (clawY <= 74) {
        clawY = 74;
        if (grabbed) {
          score += grabbed.pts;
          wonCount += 1;
          hud.setLeft(String(score));
          hud.setMid(String(wonCount));
          feedback.textContent = `Berhasil mengangkat ${grabbed.name} (+${grabbed.pts} poin)!`;
          audio.playSfx('collect-prize');
          grabbed = null;
        } else {
          feedback.textContent = 'Capit meleset. Geser lebih pas di atas hadiah.';
        }
        state = 'aim';

        const remaining = prizes.some((p) => !p.taken);
        if (tokens <= 0 || !remaining) {
          session.setTimeout(() => {
            session.finish({
              score,
              scoreLabel: `${score} poin`,
              headline: wonCount >= 3 ? 'Ahli Mesin Capit!' : 'Hadiah Terangkat!',
              summary: `Kamu mengangkat ${wonCount} hadiah dari etalase kaca.`,
              win: wonCount >= 1,
            });
          }, 500);
        }
      }
    }

    drawNightBackdrop(ctx, width, height);

    // Glass cabinet frame & prize floor
    ctx.strokeStyle = '#D9A64E';
    ctx.lineWidth = 3;
    ctx.strokeRect(44, 34, width - 88, height - 52);
    ctx.fillStyle = '#3B1E2E';
    ctx.fillRect(46, 316, width - 92, 56);

    // Top gantry rail
    ctx.fillStyle = '#A97B2E';
    ctx.fillRect(48, 42, width - 96, 10);

    // Draw cable & brass claw
    ctx.strokeStyle = '#F1DCA8';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(clawX, 52);
    ctx.lineTo(clawX, clawY);
    ctx.stroke();

    ctx.strokeStyle = '#D9A64E';
    ctx.lineWidth = 4;
    const spread = state === 'lift' && grabbed ? 14 : 24;
    ctx.beginPath();
    ctx.moveTo(clawX - spread, clawY + 26);
    ctx.lineTo(clawX - spread * 0.6, clawY + 8);
    ctx.lineTo(clawX, clawY);
    ctx.lineTo(clawX + spread * 0.6, clawY + 8);
    ctx.lineTo(clawX + spread, clawY + 26);
    ctx.stroke();

    // Draw prizes
    prizes.forEach((p) => {
      if (p.taken && grabbed !== p) return;
      const img = sprites.get(p.id);
      if (img) ctx.drawImage(img, p.x - 30, p.y - 30, 60, 60);
    });
  });
});
