/**
 * Game 12 - Star Sequence
 * Solve 6 escalating visual pattern sequences using real moon phase, bulb, and numbered tile sprites.
 */

import { registerGame } from './game-engine.js';
import { shuffle, spriteUrl } from './game-utils.js';

registerGame('star-sequence', ({ stage, session, hud, audio }) => {
  const ROUNDS = [
    {
      prompt: 'Lanjutkan urutan fase bulan:',
      seq: ['25_sequence_symbols_10', '25_sequence_symbols_11', '25_sequence_symbols_12', '25_sequence_symbols_13'],
      answer: '25_sequence_symbols_10',
      options: ['25_sequence_symbols_10', '25_sequence_symbols_11', '25_sequence_symbols_12', '25_sequence_symbols_13'],
    },
    {
      prompt: 'Pola berselang-seling dua bohlam:',
      seq: ['26_colored_lights_01', '26_colored_lights_03', '26_colored_lights_01', '26_colored_lights_03'],
      answer: '26_colored_lights_01',
      options: ['26_colored_lights_01', '26_colored_lights_02', '26_colored_lights_03', '26_colored_lights_05'],
    },
    {
      prompt: 'Urutan angka ganjil (+2):',
      seq: ['25_sequence_symbols_01', '25_sequence_symbols_03', '25_sequence_symbols_05', '25_sequence_symbols_07'],
      answer: '25_sequence_symbols_09',
      options: ['25_sequence_symbols_06', '25_sequence_symbols_08', '25_sequence_symbols_09', '25_sequence_symbols_02'],
    },
    {
      prompt: 'Pola warna berulang tiga langkah:',
      seq: ['26_collectible_stars_01', '26_collectible_stars_02', '26_collectible_stars_04', '26_collectible_stars_01', '26_collectible_stars_02'],
      answer: '26_collectible_stars_04',
      options: ['26_collectible_stars_01', '26_collectible_stars_02', '26_collectible_stars_03', '26_collectible_stars_04'],
    },
    {
      prompt: 'Hitung mundur angka karnaval:',
      seq: ['25_sequence_symbols_08', '25_sequence_symbols_07', '25_sequence_symbols_06', '25_sequence_symbols_05'],
      answer: '25_sequence_symbols_04',
      options: ['25_sequence_symbols_03', '25_sequence_symbols_04', '25_sequence_symbols_06', '25_sequence_symbols_09'],
    },
    {
      prompt: 'Pola simetris cermin:',
      seq: ['25_memory_symbols_01', '25_memory_symbols_02', '25_memory_symbols_07', '25_memory_symbols_02'],
      answer: '25_memory_symbols_01',
      options: ['25_memory_symbols_01', '25_memory_symbols_02', '25_memory_symbols_06', '25_memory_symbols_07'],
    },
  ];

  const board = document.createElement('div');
  board.className = 'arcade-board';
  stage.appendChild(board);

  let idx = 0;
  let score = 0;
  let correct = 0;

  hud.show('Skor', '0', 'Pola', `1/${ROUNDS.length}`, 'Benar', '0');

  function renderRound() {
    const r = ROUNDS[idx];
    hud.setMid(`${idx + 1}/${ROUNDS.length}`);
    const opts = shuffle(r.options);
    let locked = false;

    board.innerHTML = `
      <p style="font-family:var(--font-serif); color:var(--color-butter); text-align:center;">${r.prompt}</p>
      <div class="sequence-strip">
        ${r.seq.map((id) => `<div class="sequence-slot"><img src="${spriteUrl(id)}" alt=""></div>`).join('')}
        <div class="sequence-slot sequence-slot--mystery">?</div>
      </div>
      <div class="puzzle-options-grid">
        ${opts
          .map(
            (oid) => `
              <button type="button" class="puzzle-choice-btn" data-opt="${oid}">
                <img src="${spriteUrl(oid)}" alt="Pilihan pola">
              </button>
            `
          )
          .join('')}
      </div>
      <div class="arcade-feedback" id="seqFeedback">Pilih simbol yang melengkapi tanda tanya.</div>
    `;

    const fb = board.querySelector('#seqFeedback');
    board.querySelectorAll('[data-opt]').forEach((btn) => {
      session.listen(btn, 'click', () => {
        if (locked) return;
        locked = true;
        const picked = btn.dataset.opt;
        if (picked === r.answer) {
          btn.classList.add('is-correct');
          score += 30;
          correct += 1;
          hud.setLeft(String(score));
          hud.setRight(String(correct));
          fb.textContent = 'Tepat! Pola langitnya tersambung (+30 poin).';
          audio.playSfx('celestial-star');
        } else {
          btn.classList.add('is-wrong');
          board.querySelector(`[data-opt="${r.answer}"]`)?.classList.add('is-correct');
          fb.textContent = 'Pola yang tepat ditandai warna hijau.';
          audio.playSfx('game-fail');
        }

        session.setTimeout(() => {
          idx += 1;
          if (idx >= ROUNDS.length) {
            session.finish({
              score,
              scoreLabel: `${score} poin`,
              headline: correct >= 5 ? 'Ahli Pola Bintang!' : 'Semua Pola Terbaca!',
              summary: `Kamu menyelesaikan ${correct} dari ${ROUNDS.length} urutan simbol.`,
              win: correct >= 4,
            });
          } else {
            renderRound();
          }
        }, 850);
      });
    });
  }

  renderRound();
});
