/**
 * Game 17 - Mystery Card Draw
 * Predict whether the next illustrated carnival card is Higher or Lower across 5 draws.
 */

import { registerGame } from './game-engine.js';
import { shuffle, spriteUrl } from './game-utils.js';

registerGame('mystery-card', ({ stage, session, hud, audio }) => {
  const CARD_DECK = shuffle([
    { rank: 1, name: 'Bintang I', id: '24_playing_cards_06' },
    { rank: 2, name: 'Bulan II', id: '24_playing_cards_07' },
    { rank: 3, name: 'Kunci III', id: '24_playing_cards_08' },
    { rank: 4, name: 'Mawar IV', id: '24_playing_cards_09' },
    { rank: 5, name: 'Lonceng V', id: '24_playing_cards_11' },
    { rank: 6, name: 'Mahkota VI', id: '24_playing_cards_12' },
    { rank: 7, name: 'Lentera VII', id: '24_playing_cards_13' },
    { rank: 8, name: 'Pita VIII', id: '24_playing_cards_14' },
    { rank: 9, name: 'Matahari IX', id: '24_playing_cards_04' },
  ]);
  const BACK_URL = spriteUrl('24_playing_cards_03');

  const board = document.createElement('div');
  board.className = 'arcade-board';
  stage.appendChild(board);

  let idx = 0;
  const maxDraws = 5;
  let score = 0;
  let hits = 0;
  let locked = false;

  hud.show('Skor', '0', 'Tarikan', '1/5', 'Tepat', '0');

  function renderTurn() {
    const cur = CARD_DECK[idx];
    const next = CARD_DECK[idx + 1];
    hud.setMid(`${idx + 1}/${maxDraws}`);

    board.innerHTML = `
      <div class="mc-cluster" style="justify-content:center; gap:var(--space-5);">
        <div style="text-align:center;">
          <div style="font-size:var(--text-xs); color:var(--color-ink-light-muted); margin-bottom:0.35rem;">Kartu Terbuka</div>
          <img src="${spriteUrl(cur.id)}" alt="${cur.name}" style="height:158px; object-fit:contain;">
          <div class="font-serif text-butter" style="margin-top:0.35rem;">${cur.name} (Nilai ${cur.rank})</div>
        </div>
        <div style="text-align:center;">
          <div style="font-size:var(--text-xs); color:var(--color-ink-light-muted); margin-bottom:0.35rem;">Kartu Berikutnya</div>
          <img id="mcNextImg" src="${BACK_URL}" alt="Kartu tertutup" style="height:158px; object-fit:contain;">
          <div id="mcNextLbl" class="font-serif text-gold" style="margin-top:0.35rem;">?</div>
        </div>
      </div>
      <div class="mc-cluster" style="justify-content:center;">
        <button type="button" class="mc-btn mc-btn--gold" data-guess="higher">Lebih Tinggi &uarr;</button>
        <button type="button" class="mc-btn mc-btn--velvet" data-guess="lower">Lebih Rendah &darr;</button>
      </div>
      <div class="arcade-feedback" id="mcFeedback">Apakah nilai kartu berikutnya lebih tinggi atau lebih rendah dari ${cur.rank}?</div>
    `;

    const fb = board.querySelector('#mcFeedback');
    board.querySelectorAll('[data-guess]').forEach((btn) => {
      session.listen(btn, 'click', () => {
        if (locked) return;
        locked = true;
        audio.playSfx('game-card-flip');
        board.querySelector('#mcNextImg').src = spriteUrl(next.id);
        board.querySelector('#mcNextLbl').textContent = `${next.name} (Nilai ${next.rank})`;

        const guess = btn.dataset.guess;
        const ok = (guess === 'higher' && next.rank > cur.rank) || (guess === 'lower' && next.rank < cur.rank);
        if (ok) {
          score += 30;
          hits += 1;
          hud.setLeft(String(score));
          hud.setRight(String(hits));
          fb.textContent = `Tepat! ${next.name} bernilai ${next.rank} (+30 poin).`;
          audio.playSfx('game-match');
        } else {
          fb.textContent = `Melenceng! Ternyata ${next.name} bernilai ${next.rank}.`;
          audio.playSfx('game-fail');
        }

        session.setTimeout(() => {
          idx += 1;
          locked = false;
          if (idx >= maxDraws) {
            session.finish({
              score,
              scoreLabel: `${score} poin`,
              headline: hits >= 4 ? 'Pembaca Kartu Andal!' : 'Lima Tarikan Tuntas!',
              summary: `Tebakanmu tepat pada ${hits} dari ${maxDraws} tarikan kartu.`,
              win: hits >= 3,
            });
          } else {
            renderTurn();
          }
        }, 1000);
      });
    });
  }

  renderTurn();
});
