/**
 * Game 15 - Lucky Number
 * Pick a number (1–12) and spin the brass tumbling drum across 3 rounds.
 */

import { registerGame } from './game-engine.js';

registerGame('lucky-number', ({ stage, session, hud, audio }) => {
  const board = document.createElement('div');
  board.className = 'arcade-board';
  stage.appendChild(board);

  let round = 1;
  const maxRounds = 3;
  let score = 0;
  let selectedNum = 7;
  let spinning = false;

  hud.show('Skor', '0', 'Ronde', '1/3', 'Pilihan', '7');

  board.innerHTML = `
    <div style="width:140px; height:112px; display:grid; place-items:center; border:2px solid var(--color-champagne); border-radius:6px; background:#141A36; box-shadow:inset 0 0 18px rgba(217,166,78,0.2);">
      <span id="lnDrum" class="font-display text-butter" style="font-size:3.1rem;">?</span>
    </div>
    <div style="display:grid; grid-template-columns:repeat(6, minmax(44px, 64px)); gap:0.5rem;" id="lnGrid">
      ${Array.from({ length: 12 }, (_, i) => {
        const n = i + 1;
        return `<button type="button" class="puzzle-choice-btn ${n === selectedNum ? 'is-correct' : ''}" data-num="${n}" style="min-height:48px; padding:0.35rem; font-family:var(--font-display); font-size:1.15rem;">${n}</button>`;
      }).join('')}
    </div>
    <button type="button" class="mc-btn mc-btn--gold" id="btnDrawNum">Putar Undian</button>
    <div class="arcade-feedback" id="lnFeedback">Pilih satu angka keberuntungan lalu tekan Putar Undian.</div>
  `;

  const drumEl = board.querySelector('#lnDrum');
  const fb = board.querySelector('#lnFeedback');
  const drawBtn = board.querySelector('#btnDrawNum');

  board.querySelectorAll('[data-num]').forEach((btn) => {
    session.listen(btn, 'click', () => {
      if (spinning) return;
      selectedNum = Number(btn.dataset.num);
      hud.setRight(String(selectedNum));
      board.querySelectorAll('[data-num]').forEach((b) => b.classList.toggle('is-correct', Number(b.dataset.num) === selectedNum));
      audio.playSfx('ui-click');
    });
  });

  session.listen(drawBtn, 'click', () => {
    if (spinning) return;
    spinning = true;
    drawBtn.disabled = true;
    const winner = 1 + Math.floor(Math.random() * 12);
    let ticks = 0;

    const timer = session.setInterval(() => {
      ticks += 1;
      drumEl.textContent = String(1 + Math.floor(Math.random() * 12));
      audio.playSfx('game-wheel-tick', { minIntervalMs: 45 });
      if (ticks >= 16) {
        session.clearInterval(timer);
        drumEl.textContent = String(winner);
        const diff = Math.abs(winner - selectedNum);
        if (diff === 0) {
          score += 50;
          fb.textContent = `Tepat sasaran! Angka ${winner} muncul (+50 poin)!`;
          audio.playSfx('game-bell');
        } else if (diff === 1) {
          score += 20;
          fb.textContent = `Nyaris tepat! Keluar ${winner} (selisih 1, +20 poin).`;
          audio.playSfx('game-coin');
        } else {
          score += 5;
          fb.textContent = `Keluar angka ${winner}. Tetap dapat +5 poin keberuntungan!`;
          audio.playSfx('ui-notify');
        }
        hud.setLeft(String(score));

        session.setTimeout(() => {
          if (round >= maxRounds) {
            session.finish({
              score,
              scoreLabel: `${score} poin`,
              headline: score >= 70 ? 'Angka Keberuntungan Berpihak!' : 'Undian Malam Selesai!',
              summary: `Total perolehan dari ${maxRounds} putaran undian angka.`,
              win: score >= 35,
            });
          } else {
            round += 1;
            hud.setMid(`${round}/${maxRounds}`);
            spinning = false;
            drawBtn.disabled = false;
          }
        }, 1050);
      }
    }, 75);
  });
});
