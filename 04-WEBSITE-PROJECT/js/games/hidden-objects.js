/**
 * Game 14 - Hidden Objects
 * Spot 6 camouflaged carnival curios tucked into the illustrated Game Alley interior within 45 seconds.
 */

import { registerGame } from './game-engine.js';
import { shuffle, spriteUrl } from './game-utils.js';

registerGame('hidden-objects', ({ stage, session, hud, audio }) => {
  const BG_URL = spriteUrl('scene_08_game_alley_interior') || './public/assets/scenes/08_game_alley_interior.webp';

  const PROP_CATALOG = [
    { id: '25_hidden_clues_01', name: 'Kunci Antik', x: 14, y: 74 },
    { id: '25_hidden_clues_02', name: 'Lonceng Emas', x: 28, y: 42 },
    { id: '25_hidden_clues_03', name: 'Mahkota Mini', x: 48, y: 58 },
    { id: '25_hidden_clues_05', name: 'Surat Bersegel', x: 65, y: 77 },
    { id: '25_hidden_clues_07', name: 'Peti Rahasia', x: 82, y: 69 },
    { id: '25_hidden_clues_09', name: 'Kaca Pembesar', x: 90, y: 46 },
    { id: '25_memory_symbols_01', name: 'Bulan Sabit', x: 37, y: 24 },
    { id: '25_memory_symbols_13', name: 'Jam Saku', x: 74, y: 34 },
  ];

  const targets = shuffle(PROP_CATALOG).slice(0, 6);
  const foundSet = new Set();
  let timeLeft = 45;

  const board = document.createElement('div');
  board.className = 'arcade-board';
  board.innerHTML = `
    <div class="hidden-scene-wrap" id="hoScene">
      <img class="hidden-scene-bg" src="${BG_URL}" alt="Lorong Game Alley dengan benda tersembunyi">
      ${targets
        .map(
          (t) => `
            <button
              type="button"
              class="hidden-prop-btn"
              data-prop="${t.id}"
              aria-label="${t.name}"
              style="left:${t.x}%; top:${t.y}%;"
            >
              <img src="${spriteUrl(t.id)}" alt="">
            </button>
          `
        )
        .join('')}
    </div>
    <div class="mc-cluster" id="hoChecklist" style="justify-content:center;">
      ${targets
        .map(
          (t) => `
            <span data-check="${t.id}" style="display:inline-flex; align-items:center; gap:0.35rem; padding:0.28rem 0.65rem; border:1px solid rgba(217,166,78,0.45); background:rgba(15,20,42,0.75); font-size:var(--text-xs);">
              <img src="${spriteUrl(t.id)}" alt="" style="width:20px; height:20px; object-fit:contain;">
              <span>${t.name}</span>
            </span>
          `
        )
        .join('')}
    </div>
    <div class="arcade-feedback" id="hoFeedback">Temukan ke-6 benda yang tersembunyi di dalam ruangan.</div>
  `;
  stage.appendChild(board);

  const fb = board.querySelector('#hoFeedback');
  hud.show('Ditemukan', '0/6', 'Skor', '0', 'Waktu', '45 dtk');

  function finishGame() {
    const score = foundSet.size * 30 + (foundSet.size === 6 ? timeLeft * 3 : 0);
    session.finish({
      score,
      scoreLabel: `${score} poin`,
      headline: foundSet.size === 6 ? 'Semua Benda Ditemukan!' : 'Waktu Pencarian Habis!',
      summary: `Kamu menemukan ${foundSet.size} dari 6 benda tersembunyi${foundSet.size === 6 ? ` dengan sisa ${timeLeft} detik` : ''}.`,
      win: foundSet.size >= 4,
    });
  }

  board.querySelectorAll('[data-prop]').forEach((btn) => {
    session.listen(btn, 'click', () => {
      const id = btn.dataset.prop;
      if (foundSet.has(id)) return;
      foundSet.add(id);
      btn.classList.add('is-found');
      const chip = board.querySelector(`[data-check="${id}"]`);
      if (chip) {
        chip.style.opacity = '0.45';
        chip.style.textDecoration = 'line-through';
        chip.style.borderColor = 'var(--color-turquoise)';
      }
      const prop = targets.find((t) => t.id === id);
      hud.setLeft(`${foundSet.size}/6`);
      hud.setMid(String(foundSet.size * 30));
      fb.textContent = `Ketemu: ${prop?.name}!`;
      audio.playSfx('celestial-star');

      if (foundSet.size === 6) {
        session.setTimeout(finishGame, 420);
      }
    });
  });

  session.setInterval(() => {
    timeLeft -= 1;
    hud.setRight(`${Math.max(0, timeLeft)} dtk`);
    if (timeLeft <= 0) finishGame();
  }, 1000);
});
