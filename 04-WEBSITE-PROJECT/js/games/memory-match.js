/**
 * Game 08 - Memory Match
 * Match 6 pairs of illustrated carnival symbols in as few moves as possible.
 */

import { registerGame } from './game-engine.js';
import { shuffle, spriteUrl } from './game-utils.js';

registerGame('memory-match', ({ stage, session, hud, audio }) => {
  const BACK_URL = spriteUrl('24_playing_cards_01');
  const SYMBOL_POOL = [
    '25_memory_symbols_01',
    '25_memory_symbols_04',
    '25_memory_symbols_06',
    '25_memory_symbols_07',
    '25_memory_symbols_10',
    '25_memory_symbols_13',
    '25_memory_symbols_15',
    '25_memory_symbols_19',
  ];

  const chosen = shuffle(SYMBOL_POOL).slice(0, 6);
  const deck = shuffle([...chosen, ...chosen]).map((symbolId, idx) => ({
    idx,
    symbolId,
    open: false,
    matched: false,
  }));

  const board = document.createElement('div');
  board.className = 'arcade-board';
  const grid = document.createElement('div');
  grid.className = 'memory-grid';
  const feedback = document.createElement('div');
  feedback.className = 'arcade-feedback';
  feedback.textContent = 'Buka dua kartu untuk mencari pasangan yang sama.';
  board.append(grid, feedback);
  stage.appendChild(board);

  let moves = 0;
  let matchedPairs = 0;
  let elapsed = 0;
  let openCards = [];
  let locked = false;

  hud.show('Cocok', '0/6', 'Langkah', '0', 'Waktu', '0 dtk');

  session.setInterval(() => {
    elapsed += 1;
    hud.setRight(`${elapsed} dtk`);
  }, 1000);

  const buttons = deck.map((card) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'memory-tile';
    btn.setAttribute('aria-label', `Kartu ${card.idx + 1}`);
    btn.innerHTML = `<img src="${BACK_URL}" alt="">`;
    grid.appendChild(btn);

    session.listen(btn, 'click', () => {
      if (locked || card.open || card.matched) return;
      card.open = true;
      btn.classList.add('is-open');
      btn.querySelector('img').src = spriteUrl(card.symbolId);
      audio.playSfx('game-card-flip');
      openCards.push({ card, btn });

      if (openCards.length === 2) {
        moves += 1;
        hud.setMid(String(moves));
        const [a, b] = openCards;
        if (a.card.symbolId === b.card.symbolId) {
          a.card.matched = true;
          b.card.matched = true;
          a.btn.classList.add('is-matched');
          b.btn.classList.add('is-matched');
          matchedPairs += 1;
          hud.setLeft(`${matchedPairs}/6`);
          audio.playSfx('game-match');
          feedback.textContent = 'Cocok! Satu pasang terbuka.';
          openCards = [];

          if (matchedPairs === 6) {
            const score = Math.max(40, 220 - moves * 10);
            session.setTimeout(() => {
              session.finish({
                score,
                scoreLabel: `${moves} langkah (${score} poin)`,
                headline: moves <= 9 ? 'Ingatan Sejernih Kristal!' : 'Semua Pasangan Terbuka!',
                summary: `6 pasang simbol ditemukan dalam ${moves} langkah dan ${elapsed} detik.`,
                win: true,
              });
            }, 480);
          }
        } else {
          locked = true;
          feedback.textContent = 'Belum sama. Ingat letaknya.';
          session.setTimeout(() => {
            [a, b].forEach((entry) => {
              entry.card.open = false;
              entry.btn.classList.remove('is-open');
              entry.btn.querySelector('img').src = BACK_URL;
            });
            openCards = [];
            locked = false;
          }, 720);
        }
      }
    });
    return btn;
  });

  void buttons;
});
