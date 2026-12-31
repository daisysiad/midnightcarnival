/**
 * Game 18 - The Dice House
 * Choose a playful call (Low, High, Even, Odd, or Doubles) and roll two wooden dice across 5 rounds.
 */

import { registerGame } from './game-engine.js';
import { spriteUrl } from './game-utils.js';

registerGame('dice-house', ({ stage, session, hud, audio }) => {
  // 24_dice_05..10 are the clean 1..6 flat die faces in sheet 24
  const DIE_FACES = {
    1: '24_dice_05',
    2: '24_dice_06',
    3: '24_dice_07',
    4: '24_dice_08',
    5: '24_dice_09',
    6: '24_dice_10',
  };

  const CALLS = [
    { id: 'low', label: 'Rendah (2–6)', pts: 25, check: (a, b) => a + b <= 6 },
    { id: 'high', label: 'Tinggi (8–12)', pts: 25, check: (a, b) => a + b >= 8 },
    { id: 'even', label: 'Genap', pts: 20, check: (a, b) => (a + b) % 2 === 0 },
    { id: 'odd', label: 'Ganjil', pts: 20, check: (a, b) => (a + b) % 2 === 1 },
    { id: 'double', label: 'Kembar!', pts: 60, check: (a, b) => a === b },
  ];

  const board = document.createElement('div');
  board.className = 'arcade-board';
  stage.appendChild(board);

  let round = 1;
  const maxRounds = 5;
  let score = 0;
  let wins = 0;
  let selectedCall = CALLS[0];
  let rolling = false;

  hud.show('Skor', '0', 'Ronde', '1/5', 'Tepat', '0');

  board.innerHTML = `
    <div class="mc-cluster" style="justify-content:center; padding:1.1rem 1.8rem; border:1.5px solid var(--color-champagne); background:rgba(68,18,36,0.55); border-radius:6px;">
      <img id="dieA" src="${spriteUrl(DIE_FACES[3])}" alt="Dadu 1" style="width:82px; height:82px; object-fit:contain;">
      <img id="dieB" src="${spriteUrl(DIE_FACES[4])}" alt="Dadu 2" style="width:82px; height:82px; object-fit:contain;">
    </div>
    <div class="mc-cluster" style="justify-content:center;" id="diceCalls">
      ${CALLS.map(
        (c, i) => `
          <button type="button" class="puzzle-choice-btn ${i === 0 ? 'is-correct' : ''}" data-call="${c.id}" style="min-height:44px; padding:0.45rem 0.9rem; font-size:var(--text-xs);">
            <strong>${c.label}</strong>
          </button>
        `
      ).join('')}
    </div>
    <button type="button" class="mc-btn mc-btn--gold" id="btnRollDice">Lempar Dadu</button>
    <div class="arcade-feedback" id="diceFeedback">Pilih tebakan lalu lempar sepasang dadu.</div>
  `;

  const dieA = board.querySelector('#dieA');
  const dieB = board.querySelector('#dieB');
  const fb = board.querySelector('#diceFeedback');
  const rollBtn = board.querySelector('#btnRollDice');

  board.querySelectorAll('[data-call]').forEach((btn) => {
    session.listen(btn, 'click', () => {
      if (rolling) return;
      selectedCall = CALLS.find((c) => c.id === btn.dataset.call) || CALLS[0];
      board.querySelectorAll('[data-call]').forEach((b) => b.classList.toggle('is-correct', b.dataset.call === selectedCall.id));
      audio.playSfx('ui-click');
    });
  });

  session.listen(rollBtn, 'click', () => {
    if (rolling) return;
    rolling = true;
    rollBtn.disabled = true;
    audio.playSfx('game-dice');
    let ticks = 0;

    const timer = session.setInterval(() => {
      ticks += 1;
      dieA.src = spriteUrl(DIE_FACES[1 + Math.floor(Math.random() * 6)]);
      dieB.src = spriteUrl(DIE_FACES[1 + Math.floor(Math.random() * 6)]);
      if (ticks >= 10) {
        session.clearInterval(timer);
        const a = 1 + Math.floor(Math.random() * 6);
        const b = 1 + Math.floor(Math.random() * 6);
        dieA.src = spriteUrl(DIE_FACES[a]);
        dieB.src = spriteUrl(DIE_FACES[b]);
        const sum = a + b;

        if (selectedCall.check(a, b)) {
          score += selectedCall.pts;
          wins += 1;
          hud.setLeft(String(score));
          hud.setRight(String(wins));
          fb.textContent = `Hasil ${a} + ${b} = ${sum}. Tebakan ${selectedCall.label} tepat (+${selectedCall.pts} poin)!`;
          audio.playSfx('game-coin');
        } else {
          fb.textContent = `Hasil ${a} + ${b} = ${sum}. Belum cocok dengan ${selectedCall.label}.`;
          audio.playSfx('ui-error');
        }

        session.setTimeout(() => {
          if (round >= maxRounds) {
            session.finish({
              score,
              scoreLabel: `${score} poin`,
              headline: wins >= 3 ? 'Dadu Berpihak Padamu!' : 'Lima Lemparan Selesai!',
              summary: `Tebakanmu tepat di ${wins} dari ${maxRounds} lemparan dadu.`,
              win: wins >= 2,
            });
          } else {
            round += 1;
            hud.setMid(`${round}/${maxRounds}`);
            rolling = false;
            rollBtn.disabled = false;
          }
        }, 980);
      }
    }, 65);
  });
});
