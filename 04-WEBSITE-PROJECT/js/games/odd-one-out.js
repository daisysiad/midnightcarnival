/**
 * Game 11 - Odd One Out
 * Spot the single different illustrated carnival prop in each row across 6 timed rounds.
 */

import { ODD_ONE_OUT_ROUNDS } from '../../data/games/game-data.js';
import { registerGame } from './game-engine.js';
import { shuffle, spriteUrl } from './game-utils.js';

registerGame('odd-one-out', ({ stage, session, hud, audio }) => {
  const rounds = shuffle(ODD_ONE_OUT_ROUNDS);
  const board = document.createElement('div');
  board.className = 'arcade-board';
  stage.appendChild(board);

  let idx = 0;
  let score = 0;
  let found = 0;
  let roundStartMs = 0;

  hud.show('Skor', '0', 'Ronde', `1/${rounds.length}`, 'Benar', '0');

  function renderRound() {
    const r = rounds[idx];
    hud.setMid(`${idx + 1}/${rounds.length}`);
    roundStartMs = performance.now();
    const oddPos = Math.floor(Math.random() * r.count);
    let locked = false;

    const items = Array.from({ length: r.count }, (_, i) => ({
      i,
      isOdd: i === oddPos,
      id: i === oddPos ? r.odd : r.normal,
    }));

    board.innerHTML = `
      <p style="font-family:var(--font-serif); color:var(--color-butter); text-align:center;">
        Ketuk satu benda yang berbeda dari lainnya.
      </p>
      <div class="puzzle-options-grid" style="max-width:620px;">
        ${items
          .map(
            (it) => `
              <button type="button" class="puzzle-choice-btn" data-idx="${it.i}">
                <img src="${spriteUrl(it.id)}" alt="Objek ${it.i + 1}">
              </button>
            `
          )
          .join('')}
      </div>
      <div class="arcade-feedback" id="oddFeedback">${r.hint}</div>
    `;

    const fb = board.querySelector('#oddFeedback');
    board.querySelectorAll('[data-idx]').forEach((btn) => {
      session.listen(btn, 'click', () => {
        if (locked) return;
        locked = true;
        const picked = Number(btn.dataset.idx);
        if (picked === oddPos) {
          btn.classList.add('is-correct');
          const sec = (performance.now() - roundStartMs) / 1000;
          const speedBonus = Math.max(5, Math.round(25 - sec * 3));
          const pts = 20 + speedBonus;
          score += pts;
          found += 1;
          hud.setLeft(String(score));
          hud.setRight(String(found));
          fb.textContent = `Ketemu dalam ${sec.toFixed(1)} detik! (+${pts} poin)`;
          audio.playSfx('game-match');
        } else {
          btn.classList.add('is-wrong');
          board.querySelector(`[data-idx="${oddPos}"]`)?.classList.add('is-correct');
          fb.textContent = 'Yang berbeda ada di kotak hijau!';
          audio.playSfx('game-fail');
        }

        session.setTimeout(() => {
          idx += 1;
          if (idx >= rounds.length) {
            session.finish({
              score,
              scoreLabel: `${score} poin`,
              headline: found >= 5 ? 'Mata Jeli Tengah Malam!' : 'Observasi Tuntas!',
              summary: `Kamu menemukan ${found} dari ${rounds.length} objek yang berbeda.`,
              win: found >= 4,
            });
          } else {
            renderRound();
          }
        }, 820);
      });
    });
  }

  renderRound();
});
