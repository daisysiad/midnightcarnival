/**
 * Game 20 - Shell Game
 * Watch the golden ball hide under 1 of 3 illustrated carnival cups, follow rapid animated swaps, and pick!
 */

import { registerGame } from './game-engine.js';
import { spriteUrl } from './game-utils.js';

registerGame('shell-game', ({ stage, session, hud, audio }) => {
  const CUP_IDS = ['24_shell_game_01', '24_shell_game_02', '24_shell_game_03'];
  const SLOTS_PCT = [20, 50, 80];

  const board = document.createElement('div');
  board.className = 'arcade-board';
  board.innerHTML = `
    <div class="shell-stage" id="shellStage">
      <div class="shell-ball" id="shellBall" style="left:50%;"></div>
      ${CUP_IDS.map(
        (id, i) => `
          <button type="button" class="shell-cup" data-cup="${i}" aria-label="Cangkir ${i + 1}" style="left:${SLOTS_PCT[i]}%;">
            <img src="${spriteUrl(id)}" alt="">
          </button>
        `
      ).join('')}
    </div>
    <div class="arcade-feedback" id="shellFeedback">Perhatikan di mana bola emas disembunyikan…</div>
  `;
  stage.appendChild(board);

  const cupEls = [...board.querySelectorAll('.shell-cup')];
  const ballEl = board.querySelector('#shellBall');
  const fb = board.querySelector('#shellFeedback');

  let round = 0;
  const maxRounds = 4;
  let score = 0;
  let wins = 0;
  let ballCup = 1;
  let cupSlots = [0, 1, 2]; // cupIndex -> slotIndex (0,1,2)
  let canPick = false;

  hud.show('Skor', '0', 'Ronde', '1/4', 'Benar', '0');

  function syncPositions() {
    cupEls.forEach((el, cupIdx) => {
      el.style.left = `${SLOTS_PCT[cupSlots[cupIdx]]}%`;
    });
    ballEl.style.left = `${SLOTS_PCT[cupSlots[ballCup]]}%`;
  }

  function startRound() {
    round += 1;
    canPick = false;
    hud.setMid(`${round}/${maxRounds}`);
    ballCup = Math.floor(Math.random() * 3);
    cupSlots = [0, 1, 2];
    syncPositions();

    // Lift winning cup briefly to show golden ball
    ballEl.style.opacity = '1';
    cupEls.forEach((el, i) => el.classList.toggle('is-lifted', i === ballCup));
    fb.textContent = 'Ingat posisi bola emasnya!';

    session.setTimeout(() => {
      cupEls.forEach((el) => el.classList.remove('is-lifted'));
      session.setTimeout(() => {
        ballEl.style.opacity = '0';
        fb.textContent = 'Ikuti perpindahan cangkir…';
        const swapsTotal = 4 + round * 2;
        const speedMs = Math.max(260, 420 - round * 35);
        let swapsDone = 0;

        const swapTimer = session.setInterval(() => {
          const a = Math.floor(Math.random() * 3);
          const b = (a + 1 + Math.floor(Math.random() * 2)) % 3;
          [cupSlots[a], cupSlots[b]] = [cupSlots[b], cupSlots[a]];
          syncPositions();
          audio.playSfx('game-wheel-tick', { minIntervalMs: 80 });
          swapsDone += 1;
          if (swapsDone >= swapsTotal) {
            session.clearInterval(swapTimer);
            session.setTimeout(() => {
              canPick = true;
              fb.textContent = 'Di bawah cangkir mana bola emas berada? Ketuk pilihanmu!';
            }, 220);
          }
        }, speedMs);
      }, 280);
    }, 900);
  }

  cupEls.forEach((el, cupIdx) => {
    session.listen(el, 'click', () => {
      if (!canPick) return;
      canPick = false;
      syncPositions();
      ballEl.style.opacity = '1';
      el.classList.add('is-lifted');
      cupEls[ballCup].classList.add('is-lifted');

      if (cupIdx === ballCup) {
        score += 35;
        wins += 1;
        hud.setLeft(String(score));
        hud.setRight(String(wins));
        fb.textContent = 'Mata tajam! Bola emasnya memang di situ (+35 poin).';
        audio.playSfx('game-bell');
      } else {
        fb.textContent = 'Melenceng! Bola emasnya ada di cangkir sebelah.';
        audio.playSfx('game-fail');
      }

      session.setTimeout(() => {
        if (round >= maxRounds) {
          session.finish({
            score,
            scoreLabel: `${score} poin`,
            headline: wins >= 3 ? 'Tak Bisa Dikecoh!' : 'Permainan Cangkir Selesai!',
            summary: `Kamu menebak tepat di ${wins} dari ${maxRounds} ronde acakan.`,
            win: wins >= 2,
          });
        } else {
          startRound();
        }
      }, 1150);
    });
  });

  startRound();
});
