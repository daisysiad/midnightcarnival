/**
 * Game 19 - Pick a Door
 * Choose 1 of 3 ornate miniature doors across 4 rounds to uncover golden light, bonus tokens, or playful tricks.
 */

import { registerGame } from './game-engine.js';
import { shuffle, spriteUrl } from './game-utils.js';

registerGame('pick-door', ({ stage, session, hud, audio }) => {
  const CLOSED_DOORS = [
    { name: 'Pintu Anggur', id: '24_miniature_doors_01' },
    { name: 'Pintu Malam', id: '24_miniature_doors_02' },
    { name: 'Pintu Pirus', id: '24_miniature_doors_03' },
  ];
  const OPEN_GOLD = spriteUrl('24_miniature_doors_07');
  const OPEN_PLAIN = spriteUrl('24_miniature_doors_06');

  const board = document.createElement('div');
  board.className = 'arcade-board';
  stage.appendChild(board);

  let round = 0;
  const maxRounds = 4;
  let score = 0;
  let goldFound = 0;

  hud.show('Skor', '0', 'Ronde', '1/4', 'Cahaya Emas', '0');

  function renderRound() {
    round += 1;
    hud.setMid(`${round}/${maxRounds}`);
    const outcomes = shuffle([
      { type: 'gold', pts: 40, text: 'Cahaya emas menyambutmu! (+40 poin)', img: OPEN_GOLD },
      { type: 'token', pts: 20, text: 'Kantung koin kecil di ambang pintu! (+20 poin)', img: OPEN_PLAIN },
      { type: 'trick', pts: 5, text: 'Hanya embusan angin konfeti! (+5 poin hiburan)', img: OPEN_PLAIN },
    ]);
    let pickedDone = false;

    board.innerHTML = `
      <p style="font-family:var(--font-serif); color:var(--color-butter); text-align:center;">
        Ketuk satu pintu untuk membukanya.
      </p>
      <div class="puzzle-options-grid" style="max-width:540px;">
        ${CLOSED_DOORS.map(
          (d, i) => `
            <button type="button" class="puzzle-choice-btn" data-door="${i}" style="padding:0.9rem 0.6rem;">
              <img src="${spriteUrl(d.id)}" alt="${d.name}" style="width:94px; height:128px;">
              <strong style="font-size:var(--text-sm);">${d.name}</strong>
            </button>
          `
        ).join('')}
      </div>
      <div class="arcade-feedback" id="doorFeedback">Di balik salah satu pintu ada cahaya emas.</div>
    `;

    const fb = board.querySelector('#doorFeedback');
    board.querySelectorAll('[data-door]').forEach((btn) => {
      session.listen(btn, 'click', () => {
        if (pickedDone) return;
        pickedDone = true;
        const idx = Number(btn.dataset.door);
        const chosen = outcomes[idx];
        audio.playSfx('game-door');

        board.querySelectorAll('[data-door]').forEach((b) => {
          const i = Number(b.dataset.door);
          b.querySelector('img').src = outcomes[i].img;
          if (outcomes[i].type === 'gold') b.classList.add('is-correct');
          else if (i === idx) b.classList.add('is-wrong');
        });

        score += chosen.pts;
        if (chosen.type === 'gold') {
          goldFound += 1;
          audio.playSfx('collect-prize');
        }
        hud.setLeft(String(score));
        hud.setRight(String(goldFound));
        fb.textContent = chosen.text;

        session.setTimeout(() => {
          if (round >= maxRounds) {
            session.finish({
              score,
              scoreLabel: `${score} poin`,
              headline: goldFound >= 2 ? 'Pintu Keberuntungan Terbuka!' : 'Lorong Pintu Selesai!',
              summary: `Kamu menemukan ${goldFound} pintu cahaya emas dari ${maxRounds} ronde.`,
              win: score >= 80,
            });
          } else {
            renderRound();
          }
        }, 1100);
      });
    });
  }

  renderRound();
});
