/**
 * Game 25 - Follow the Lights
 * Simon-style 4-pad musical carnival light board climbing up to 6 levels.
 */

import { registerGame } from './game-engine.js';
import { spriteUrl } from './game-utils.js';

registerGame('follow-lights', ({ stage, session, hud, audio }) => {
  const PADS = [
    { id: 0, label: 'Kuningan', sprite: '26_arcade_buttons_01', color: '#D9A64E', glow: 'rgba(217,166,78,0.34)', sfx: 'ui-click' },
    { id: 1, label: 'Anggur', sprite: '26_arcade_buttons_02', color: '#E77C83', glow: 'rgba(231,124,131,0.34)', sfx: 'game-pop' },
    { id: 2, label: 'Pirus', sprite: '26_arcade_buttons_03', color: '#55A9A4', glow: 'rgba(85,169,164,0.34)', sfx: 'celestial-star' },
    { id: 3, label: 'Bintang', sprite: '26_arcade_buttons_04', color: '#F1DCA8', glow: 'rgba(241,220,168,0.36)', sfx: 'game-coin' },
  ];

  const board = document.createElement('div');
  board.className = 'arcade-board';
  board.innerHTML = `
    <div class="lights-pad-grid">
      ${PADS.map(
        (p) => `
          <button type="button" class="light-pad-btn" data-pad="${p.id}" style="--pad-color:${p.color}; --pad-glow:${p.glow};">
            <img src="${spriteUrl(p.sprite)}" alt="Tombol ${p.label}">
            <span class="font-serif" style="font-size:var(--text-xs); color:var(--color-ivory);">${p.label}</span>
          </button>
        `
      ).join('')}
    </div>
    <div class="arcade-feedback" id="flFeedback">Perhatikan urutan nyala lampu…</div>
  `;
  stage.appendChild(board);

  const padBtns = [...board.querySelectorAll('.light-pad-btn')];
  const fb = board.querySelector('#flFeedback');

  const maxLevel = 6;
  const sequence = [];
  let userIndex = 0;
  let accepting = false;
  let score = 0;

  hud.show('Skor', '0', 'Tingkat', '1/6', 'Status', 'Amati');

  function flashPad(padId, durMs = 420) {
    const btn = padBtns[padId];
    const pad = PADS[padId];
    if (!btn || !pad) return;
    btn.classList.add('is-lit');
    audio.playSfx(pad.sfx, { minIntervalMs: 40 });
    session.setTimeout(() => btn.classList.remove('is-lit'), durMs);
  }

  function playNextLevel() {
    accepting = false;
    userIndex = 0;
    sequence.push(Math.floor(Math.random() * 4));
    hud.setMid(`${sequence.length}/${maxLevel}`);
    hud.setRight('Amati');
    fb.textContent = `Tingkat ${sequence.length}: perhatikan ${sequence.length} nyala lampu…`;

    sequence.forEach((padId, stepIdx) => {
      session.setTimeout(() => {
        flashPad(padId, 380);
      }, 550 + stepIdx * 580);
    });

    session.setTimeout(() => {
      accepting = true;
      hud.setRight('Giliranmu');
      fb.textContent = 'Ulangi urutannya sekarang!';
    }, 620 + sequence.length * 580);
  }

  padBtns.forEach((btn) => {
    session.listen(btn, 'click', () => {
      if (!accepting) return;
      const padId = Number(btn.dataset.pad);
      flashPad(padId, 240);

      if (padId !== sequence[userIndex]) {
        accepting = false;
        audio.playSfx('game-fail');
        fb.textContent = 'Urutan meleset. Panggung lampu berhenti di sini!';
        const cleared = sequence.length - 1;
        session.setTimeout(() => {
          session.finish({
            score,
            scoreLabel: `${score} poin (Tingkat ${cleared})`,
            headline: cleared >= 4 ? 'Hafalan Panggung Hebat!' : 'Permainan Lampu Selesai!',
            summary: `Kamu menuntaskan ${cleared} tingkat urutan lampu karnaval.`,
            win: cleared >= 3,
          });
        }, 780);
        return;
      }

      userIndex += 1;
      if (userIndex === sequence.length) {
        accepting = false;
        score += sequence.length * 25;
        hud.setLeft(String(score));
        audio.playSfx('game-match');

        if (sequence.length >= maxLevel) {
          fb.textContent = 'Sempurna! Semua 6 tingkat berhasil kau hafalkan!';
          session.setTimeout(() => {
            session.finish({
              score,
              scoreLabel: `${score} poin (6/6)`,
              headline: 'Maestro Lampu Panggung!',
              summary: 'Seluruh 6 tingkat urutan lampu selesai tanpa satu pun kesalahan.',
              win: true,
            });
          }, 800);
        } else {
          fb.textContent = 'Tepat! Bersiap untuk urutan berikutnya…';
          session.setTimeout(playNextLevel, 780);
        }
      }
    });
  });

  playNextLevel();
});
