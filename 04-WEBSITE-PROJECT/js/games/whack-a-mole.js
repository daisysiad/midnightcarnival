/**
 * Game 05 - Whack-a-Mole
 * Classic 3x3 carnival mallet booth: bonk cheerful/capped moles, spare the sleepy mole!
 */

import { registerGame } from './game-engine.js';
import { pickRandom, spriteUrl } from './game-utils.js';

registerGame('whack-a-mole', ({ stage, session, hud, audio }) => {
  const HOLE_URL = spriteUrl('23_moles_holes_06');
  const GOOD_MOLES = [
    { id: '23_moles_holes_01', pts: 10, label: 'Tikus Mengintip' },
    { id: '23_moles_holes_02', pts: 10, label: 'Tikus Ceria' },
    { id: '23_moles_holes_05', pts: 20, label: 'Tikus Bertopi (Bonus!)' },
  ];
  const SLEEPY_MOLE = { id: '23_moles_holes_03', pts: -15, label: 'Tikus Mengantuk' };

  const board = document.createElement('div');
  board.className = 'arcade-board';
  const grid = document.createElement('div');
  grid.className = 'mole-grid';
  const feedback = document.createElement('div');
  feedback.className = 'arcade-feedback';
  feedback.textContent = 'Ketuk tikus yang muncul, dan biarkan yang sedang tertidur!';
  board.append(grid, feedback);
  stage.appendChild(board);

  let score = 0;
  let whacks = 0;
  let timeLeft = 22;
  const slots = [];

  hud.show('Skor', '0', 'Terketuk', '0', 'Waktu', '22 dtk');

  for (let i = 0; i < 9; i += 1) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'mole-hole';
    btn.setAttribute('aria-label', `Lubang ${i + 1}`);
    btn.innerHTML = `<img src="${HOLE_URL}" alt="">`;
    grid.appendChild(btn);

    const slot = { btn, active: null, hideTimer: null };
    slots.push(slot);

    session.listen(btn, 'pointerdown', () => {
      if (!slot.active) return;
      const mole = slot.active;
      clearSlot(slot);
      if (mole.pts < 0) {
        score = Math.max(0, score + mole.pts);
        audio.playSfx('game-fail');
        feedback.textContent = 'Aduh! Tikus itu sedang tidur (-15 poin).';
      } else {
        score += mole.pts;
        whacks += 1;
        audio.playSfx('game-hit');
        feedback.textContent = mole.pts >= 20 ? 'Tikus bertopi! +20 poin!' : 'Pas kena! +10 poin.';
      }
      hud.setLeft(String(score));
      hud.setMid(String(whacks));
    });
  }

  function clearSlot(slot) {
    if (slot.hideTimer) session.clearTimeout(slot.hideTimer);
    slot.hideTimer = null;
    slot.active = null;
    slot.btn.classList.remove('is-up');
    slot.btn.querySelector('img').src = HOLE_URL;
  }

  function popMole() {
    const empty = slots.filter((s) => !s.active);
    if (!empty.length) return;
    const slot = pickRandom(empty);
    const isSleepy = Math.random() < 0.2;
    const mole = isSleepy ? SLEEPY_MOLE : pickRandom(GOOD_MOLES);
    slot.active = mole;
    slot.btn.classList.add('is-up');
    slot.btn.querySelector('img').src = spriteUrl(mole.id);
    const stayMs = Math.max(620, 1180 - (22 - timeLeft) * 22);
    slot.hideTimer = session.setTimeout(() => clearSlot(slot), stayMs);
  }

  popMole();
  session.setInterval(popMole, 640);

  session.setInterval(() => {
    timeLeft -= 1;
    hud.setRight(`${Math.max(0, timeLeft)} dtk`);
    if (timeLeft <= 0) {
      session.finish({
        score,
        scoreLabel: `${score} poin`,
        headline: score >= 140 ? 'Palu Kilat Game Alley!' : 'Ketangkasan Teruji!',
        summary: `Kamu mengetuk ${whacks} tikus selama 22 detik.`,
        win: score >= 70,
      });
    }
  }, 1000);
});
