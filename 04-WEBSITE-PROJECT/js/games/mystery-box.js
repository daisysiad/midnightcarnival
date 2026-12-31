/**
 * Game 09 - Guess the Mystery Box
 * 5-round deduction booth: read two playful keeper clues and open the chest hiding the star.
 */

import { registerGame } from './game-engine.js';
import { spriteUrl } from './game-utils.js';

registerGame('mystery-box', ({ stage, session, hud, audio }) => {
  const CHESTS = [
    { name: 'Peti Kayu', closedId: '24_mystery_boxes_01', pos: 'kiri' },
    { name: 'Peti Beludru', closedId: '24_mystery_boxes_02', pos: 'tengah' },
    { name: 'Peti Bintang', closedId: '24_mystery_boxes_03', pos: 'kanan' },
  ];
  const OPEN_EMPTY = spriteUrl('24_mystery_boxes_04');
  const OPEN_STAR = spriteUrl('24_mystery_boxes_06');

  const board = document.createElement('div');
  board.className = 'arcade-board';
  stage.appendChild(board);

  let round = 0;
  const totalRounds = 5;
  let score = 0;
  let correctCount = 0;

  hud.show('Skor', '0', 'Ronde', '1/5', 'Benar', '0');

  function makeClues(winnerIdx) {
    const others = [0, 1, 2].filter((i) => i !== winnerIdx);
    const eliminated = others[Math.floor(Math.random() * others.length)];
    const clue1 = `Penjaga mengetuk ${CHESTS[eliminated].name}, dan suaranya terdengar kosong.`;
    const clue2 =
      winnerIdx === 1
        ? 'Cahaya emas tampak paling hangat di bagian tengah meja.'
        : winnerIdx === 0
          ? 'Peti yang menyimpan bintang tidak berada di sebelah kanan.'
          : 'Peti yang menyimpan bintang tidak berada di sebelah kiri.';
    return [clue1, clue2];
  }

  function renderRound() {
    round += 1;
    hud.setMid(`${round}/${totalRounds}`);
    const winnerIdx = Math.floor(Math.random() * 3);
    const [clue1, clue2] = makeClues(winnerIdx);
    let answered = false;

    board.innerHTML = `
      <div style="text-align:center; max-width:520px;">
        <p style="font-family:var(--font-serif); color:var(--color-butter); font-size:var(--text-base);">Petunjuk Penjaga Loket:</p>
        <p style="font-size:var(--text-sm); color:var(--color-ivory); margin-top:0.35rem;">1. ${clue1}</p>
        <p style="font-size:var(--text-sm); color:var(--color-ivory); margin-top:0.2rem;">2. ${clue2}</p>
      </div>
      <div class="puzzle-options-grid" style="max-width:540px;">
        ${CHESTS.map(
          (c, i) => `
            <button type="button" class="puzzle-choice-btn" data-chest="${i}">
              <img src="${spriteUrl(c.closedId)}" alt="${c.name}" style="width:92px; height:92px;">
              <strong style="font-size:var(--text-sm);">${c.name}</strong>
            </button>
          `
        ).join('')}
      </div>
      <div class="arcade-feedback" id="boxFeedback">Pilih satu peti untuk dibuka.</div>
    `;

    const fb = board.querySelector('#boxFeedback');
    board.querySelectorAll('[data-chest]').forEach((btn) => {
      session.listen(btn, 'click', () => {
        if (answered) return;
        answered = true;
        const picked = Number(btn.dataset.chest);

        board.querySelectorAll('[data-chest]').forEach((b) => {
          const idx = Number(b.dataset.chest);
          b.querySelector('img').src = idx === winnerIdx ? OPEN_STAR : OPEN_EMPTY;
          if (idx === winnerIdx) b.classList.add('is-correct');
          else if (idx === picked) b.classList.add('is-wrong');
        });

        if (picked === winnerIdx) {
          score += 30;
          correctCount += 1;
          hud.setLeft(String(score));
          hud.setRight(String(correctCount));
          fb.textContent = 'Tepat! Bintang emas bersinar dari dalam peti itu (+30 poin).';
          audio.playSfx('collect-prize');
        } else {
          fb.textContent = `Peti itu kosong. Bintangnya ada di dalam ${CHESTS[winnerIdx].name}.`;
          audio.playSfx('game-fail');
        }

        session.setTimeout(() => {
          if (round >= totalRounds) {
            session.finish({
              score,
              scoreLabel: `${score} poin`,
              headline: correctCount >= 4 ? 'Insting Detektif Malam!' : 'Semua Peti Terbuka!',
              summary: `Kamu menemukan bintang di ${correctCount} dari ${totalRounds} ronde.`,
              win: correctCount >= 3,
            });
          } else {
            renderRound();
          }
        }, 1050);
      });
    });
  }

  renderRound();
});
