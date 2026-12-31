/**
 * Game 13 - The Riddle Tent
 * Answer 5 original Indonesian midnight carnival riddles drawn from RIDDLE_POOL.
 */

import { RIDDLE_POOL } from '../../data/games/game-data.js';
import { registerGame } from './game-engine.js';
import { shuffle } from './game-utils.js';

registerGame('riddle-tent', ({ stage, session, hud, audio }) => {
  const riddles = shuffle(RIDDLE_POOL).slice(0, 5);
  const board = document.createElement('div');
  board.className = 'arcade-board';
  stage.appendChild(board);

  let idx = 0;
  let score = 0;
  let solved = 0;

  hud.show('Skor', '0', 'Teka-Teki', '1/5', 'Benar', '0');

  function renderRiddle() {
    const r = riddles[idx];
    hud.setMid(`${idx + 1}/${riddles.length}`);
    let locked = false;

    board.innerHTML = `
      <blockquote style="max-width:540px; padding:1.15rem 1.35rem; border-left:3px solid var(--color-champagne); background:rgba(15,20,42,0.72); font-family:var(--font-serif); font-size:var(--text-lg); line-height:1.55; color:var(--color-ivory);">
        “${r.q}”
      </blockquote>
      <div class="mc-stack" style="width:100%; max-width:440px;">
        ${r.options
          .map(
            (opt, oi) => `
              <button type="button" class="puzzle-choice-btn" data-ans="${oi}" style="min-height:54px; flex-direction:row; justify-content:flex-start; padding-inline:1.2rem; font-family:var(--font-serif); font-size:var(--text-base);">
                <span class="font-mono text-gold" style="margin-right:0.5rem;">${String.fromCharCode(65 + oi)}.</span>
                <span>${opt}</span>
              </button>
            `
          )
          .join('')}
      </div>
      <div class="arcade-feedback" id="riddleFeedback">Pilih jawaban yang paling tepat.</div>
    `;

    const fb = board.querySelector('#riddleFeedback');
    board.querySelectorAll('[data-ans]').forEach((btn) => {
      session.listen(btn, 'click', () => {
        if (locked) return;
        locked = true;
        const picked = Number(btn.dataset.ans);
        if (picked === r.answer) {
          btn.classList.add('is-correct');
          score += 30;
          solved += 1;
          hud.setLeft(String(score));
          hud.setRight(String(solved));
          fb.textContent = r.replyOk;
          audio.playSfx('ui-success');
        } else {
          btn.classList.add('is-wrong');
          board.querySelector(`[data-ans="${r.answer}"]`)?.classList.add('is-correct');
          fb.textContent = r.replyNo;
          audio.playSfx('game-fail');
        }

        session.setTimeout(() => {
          idx += 1;
          if (idx >= riddles.length) {
            session.finish({
              score,
              scoreLabel: `${score} poin`,
              headline: solved >= 4 ? 'Pemecah Teka-Teki Ulung!' : 'Tenda Teka-Teki Selesai!',
              summary: `Kamu menjawab benar ${solved} dari ${riddles.length} teka-teki malam.`,
              win: solved >= 3,
            });
          } else {
            renderRiddle();
          }
        }, 1150);
      });
    });
  }

  renderRiddle();
});
