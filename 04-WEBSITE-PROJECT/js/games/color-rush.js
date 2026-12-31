/**
 * Game 22 - Color Rush
 * Stroop carnival booth: tap the colored bulb matching the WRITTEN Indonesian color word (ignore ink color!) in 22s.
 */

import { registerGame } from './game-engine.js';
import { pickRandom, spriteUrl } from './game-utils.js';

registerGame('color-rush', ({ stage, session, hud, audio }) => {
  const COLORS = [
    { id: 'merah', label: 'MERAH', hex: '#E77C83', sprite: '26_colored_lights_01' },
    { id: 'kuning', label: 'KUNING', hex: '#F1DCA8', sprite: '26_colored_lights_02' },
    { id: 'toska', label: 'TOSKA', hex: '#55A9A4', sprite: '26_colored_lights_03' },
    { id: 'ungu', label: 'UNGU', hex: '#8975B8', sprite: '26_colored_lights_04' },
  ];

  const board = document.createElement('div');
  board.className = 'arcade-board';
  board.innerHTML = `
    <div style="text-align:center;">
      <div style="font-size:var(--text-xs); letter-spacing:0.14em; text-transform:uppercase; color:var(--color-ink-light-muted);">
        Ketuk bohlam sesuai TULISAN kata ini:
      </div>
      <div id="crWord" class="font-display" style="font-size:clamp(2rem, 5vw, 3.2rem); margin-top:0.35rem; letter-spacing:0.08em;">MERAH</div>
    </div>
    <div class="puzzle-options-grid" style="max-width:520px;">
      ${COLORS.map(
        (c) => `
          <button type="button" class="puzzle-choice-btn" data-color="${c.id}">
            <img src="${spriteUrl(c.sprite)}" alt="Bohlam ${c.label}">
            <strong style="font-size:var(--text-xs); color:${c.hex};">${c.label}</strong>
          </button>
        `
      ).join('')}
    </div>
    <div class="arcade-feedback" id="crFeedback">Fokus pada kata yang tertulis, bukan warna hurufnya!</div>
  `;
  stage.appendChild(board);

  const wordEl = board.querySelector('#crWord');
  const fb = board.querySelector('#crFeedback');

  let target = COLORS[0];
  let score = 0;
  let streak = 0;
  let hits = 0;
  let timeLeft = 22;

  hud.show('Skor', '0', 'Beruntun', '0x', 'Waktu', '22 dtk');

  function nextPrompt() {
    target = pickRandom(COLORS);
    // 75% of the time pick a mismatched ink color to create the Stroop twist
    const ink = Math.random() < 0.75 ? pickRandom(COLORS.filter((c) => c.id !== target.id)) : target;
    wordEl.textContent = target.label;
    wordEl.style.color = ink.hex;
  }

  board.querySelectorAll('[data-color]').forEach((btn) => {
    session.listen(btn, 'click', () => {
      const picked = btn.dataset.color;
      if (picked === target.id) {
        streak += 1;
        hits += 1;
        const pts = 10 + Math.min(streak, 5) * 2;
        score += pts;
        hud.setLeft(String(score));
        hud.setMid(`${streak}x`);
        fb.textContent = `Tepat! +${pts} poin.`;
        audio.playSfx('game-coin');
      } else {
        streak = 0;
        score = Math.max(0, score - 5);
        hud.setLeft(String(score));
        hud.setMid('0x');
        fb.textContent = `Terkecoh warna tinta! (-5 poin)`;
        audio.playSfx('game-fail');
      }
      nextPrompt();
    });
  });

  nextPrompt();

  session.setInterval(() => {
    timeLeft -= 1;
    hud.setRight(`${Math.max(0, timeLeft)} dtk`);
    if (timeLeft <= 0) {
      session.finish({
        score,
        scoreLabel: `${score} poin`,
        headline: hits >= 15 ? 'Fokus Tak Tergoyahkan!' : 'Lampu Warna-Warni Selesai!',
        summary: `Kamu menjawab tepat ${hits} kali dalam 22 detik.`,
        win: hits >= 8,
      });
    }
  }, 1000);
});
