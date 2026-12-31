/**
 * Game 10 - The Missing Piece
 * Renders a crisp carnival artifact with a clean masked missing section on Canvas,
 * and asks the player to identify its matching complete counterpart across 6 rounds.
 */

import { MISSING_PIECE_PUZZLES } from '../../data/games/game-data.js';
import { loadImage } from '../core/utils.js';
import { registerGame } from './game-engine.js';
import { shuffle, spriteUrl } from './game-utils.js';

function drawMaskedArtifact(canvas, img, cut) {
  const ctx = canvas.getContext('2d');
  const W = canvas.width;
  const H = canvas.height;
  ctx.clearRect(0, 0, W, H);

  // Fit sprite crisply inside canvas with comfortable breathing room
  const pad = 22;
  const maxW = W - pad * 2;
  const maxH = H - pad * 2;
  const sc = Math.min(maxW / Math.max(1, img.naturalWidth), maxH / Math.max(1, img.naturalHeight));
  const dw = Math.round(img.naturalWidth * sc);
  const dh = Math.round(img.naturalHeight * sc);
  const dx = Math.round((W - dw) / 2);
  const dy = Math.round((H - dh) / 2);

  ctx.drawImage(img, dx, dy, dw, dh);

  // Define crisp missing-piece rectangle over a clean portion of the sprite
  let rx = W * 0.46;
  let ry = 14;
  let rw = W * 0.46;
  let rh = H * 0.46;

  if (cut === 'tl') {
    rx = 14;
    ry = 14;
    rw = W * 0.46;
    rh = H * 0.46;
  } else if (cut === 'br') {
    rx = W * 0.46;
    ry = H * 0.46;
    rw = W * 0.46;
    rh = H * 0.46;
  } else if (cut === 'bl') {
    rx = 14;
    ry = H * 0.46;
    rw = W * 0.46;
    rh = H * 0.46;
  } else if (cut === 'right') {
    rx = W * 0.52;
    ry = 14;
    rw = W * 0.42;
    rh = H - 28;
  } else if (cut === 'bottom') {
    rx = 14;
    ry = H * 0.52;
    rw = W - 28;
    rh = H * 0.42;
  }

  // Mask out the missing section cleanly to match stage backdrop
  ctx.save();
  ctx.fillStyle = '#0F142A';
  ctx.fillRect(rx, ry, rw, rh);

  // Crisp dashed antique gold missing-piece frame + question mark
  ctx.strokeStyle = 'rgba(241, 220, 168, 0.72)';
  ctx.lineWidth = 2;
  ctx.setLineDash([6, 5]);
  ctx.strokeRect(rx + 2, ry + 2, rw - 4, rh - 4);
  ctx.setLineDash([]);

  ctx.fillStyle = 'rgba(241, 220, 168, 0.85)';
  ctx.font = '700 28px "Cinzel Decorative", Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('?', rx + rw / 2, ry + rh / 2 + 1);
  ctx.restore();
}

registerGame('missing-piece', ({ stage, session, hud, audio }) => {
  const rounds = shuffle(MISSING_PIECE_PUZZLES);
  const board = document.createElement('div');
  board.className = 'arcade-board';
  stage.appendChild(board);

  let idx = 0;
  let score = 0;
  let solved = 0;

  hud.show('Skor', '0', 'Ronde', `1/${rounds.length}`, 'Tepat', '0');

  function renderRound() {
    const puzzle = rounds[idx];
    hud.setMid(`${idx + 1}/${rounds.length}`);
    const choices = shuffle([puzzle.intact, ...puzzle.decoys]);
    let locked = false;

    board.innerHTML = `
      <div style="text-align:center;">
        <p style="font-size:var(--text-sm); color:var(--color-ink-light-muted);">Benda yang hilang sebagian:</p>
        <div style="margin:0.65rem auto; width:154px; height:154px; display:grid; place-items:center; border:1.5px solid var(--color-champagne); background:#0F142A; border-radius:6px; overflow:hidden;">
          <canvas id="mpClueCanvas" width="180" height="180" style="width:146px; height:146px; display:block;" aria-label="Potongan benda karnaval"></canvas>
        </div>
        <p style="font-family:var(--font-serif); color:var(--color-butter);">Pilih bentuk utuh yang sesuai:</p>
      </div>
      <div class="puzzle-options-grid">
        ${choices
          .map(
            (cid) => `
              <button type="button" class="puzzle-choice-btn" data-choice="${cid}">
                <img src="${spriteUrl(cid)}" alt="Pilihan benda utuh">
              </button>
            `
          )
          .join('')}
      </div>
      <div class="arcade-feedback" id="mpFeedback">&nbsp;</div>
    `;

    const clueCanvas = board.querySelector('#mpClueCanvas');
    const roundAtStart = idx;
    loadImage(spriteUrl(puzzle.intact))
      .then((img) => {
        if (idx === roundAtStart && clueCanvas && clueCanvas.isConnected) {
          drawMaskedArtifact(clueCanvas, img, puzzle.cut);
        }
      })
      .catch(() => {});

    const fb = board.querySelector('#mpFeedback');
    board.querySelectorAll('[data-choice]').forEach((btn) => {
      session.listen(btn, 'click', () => {
        if (locked) return;
        locked = true;
        const picked = btn.dataset.choice;
        if (picked === puzzle.intact) {
          btn.classList.add('is-correct');
          score += 25;
          solved += 1;
          hud.setLeft(String(score));
          hud.setRight(String(solved));
          fb.textContent = `Cocok! ${puzzle.label} kembali utuh (+25 poin).`;
          audio.playSfx('game-match');
        } else {
          btn.classList.add('is-wrong');
          board.querySelector(`[data-choice="${puzzle.intact}"]`)?.classList.add('is-correct');
          fb.textContent = `Bukan yang itu. Pasangan utuhnya adalah ${puzzle.label}.`;
          audio.playSfx('game-fail');
        }

        session.setTimeout(() => {
          idx += 1;
          if (idx >= rounds.length) {
            session.finish({
              score,
              scoreLabel: `${score} poin`,
              headline: solved >= 5 ? 'Pengamat Rinci!' : 'Teka-Teki Selesai!',
              summary: `Kamu melengkapi ${solved} dari ${rounds.length} benda karnaval.`,
              win: solved >= 4,
            });
          } else {
            renderRound();
          }
        }, 880);
      });
    });
  }

  renderRound();
});
