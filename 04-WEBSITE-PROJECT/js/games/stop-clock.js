/**
 * Game 24 - Stop the Clock
 * Stop the brass pocket watch as close as possible to 3 target times (3.00s, 4.50s, 5.00s).
 */

import { registerGame } from './game-engine.js';
import { spriteUrl } from './game-utils.js';

registerGame('stop-clock', ({ stage, session, hud, audio }) => {
  const TARGETS = [3.0, 4.5, 5.0];

  const board = document.createElement('div');
  board.className = 'arcade-board';
  board.innerHTML = `
    <img src="${spriteUrl('26_clocks_timers_01')}" alt="Jam saku kuningan" style="height:106px; object-fit:contain;">
    <div style="text-align:center;">
      <div style="font-size:var(--text-xs); letter-spacing:0.14em; text-transform:uppercase; color:var(--color-champagne-bright);">
        Target Detik: <strong id="scTarget" class="font-mono" style="font-size:var(--text-base);">3.00 dtk</strong>
      </div>
      <div id="scReadout" class="font-display text-butter" style="font-size:clamp(2.4rem, 6vw, 3.6rem); font-variant-numeric:tabular-nums; margin-top:0.2rem;">
        0.00
      </div>
    </div>
    <button type="button" class="mc-btn mc-btn--gold" id="scActionBtn" style="min-width:200px;">Mulai Jam</button>
    <div class="arcade-feedback" id="scFeedback">Tekan Mulai Jam, lalu hentikan tepat di angka target!</div>
  `;
  stage.appendChild(board);

  const targetEl = board.querySelector('#scTarget');
  const readoutEl = board.querySelector('#scReadout');
  const actionBtn = board.querySelector('#scActionBtn');
  const fb = board.querySelector('#scFeedback');

  let round = 0;
  let running = false;
  let startTs = 0;
  let elapsedSec = 0;
  let lastTickWhole = -1;
  let totalScore = 0;
  const diffs = [];

  hud.show('Skor', '0', 'Ronde', '1/3', 'Selisih', '-');

  function setupRound() {
    const tgt = TARGETS[round];
    targetEl.textContent = `${tgt.toFixed(2)} dtk`;
    readoutEl.textContent = '0.00';
    actionBtn.textContent = 'Mulai Jam';
    actionBtn.className = 'mc-btn mc-btn--gold';
    hud.setMid(`${round + 1}/${TARGETS.length}`);
  }

  session.listen(actionBtn, 'click', () => {
    if (!running) {
      running = true;
      startTs = performance.now();
      lastTickWhole = -1;
      actionBtn.textContent = 'BERHENTI!';
      actionBtn.className = 'mc-btn mc-btn--velvet';
      fb.textContent = 'Rasakan ritme detiknya…';
      audio.playSfx('ui-click');
    } else {
      running = false;
      const tgt = TARGETS[round];
      const diff = Math.abs(elapsedSec - tgt);
      diffs.push(diff);
      const roundPts = Math.max(5, Math.round(100 - diff * 120));
      totalScore += roundPts;
      hud.setLeft(String(totalScore));
      hud.setRight(`±${diff.toFixed(2)} dtk`);

      if (diff <= 0.12) {
        fb.textContent = `Tepat sekali! Selisih cuma ${diff.toFixed(2)} dtk (+${roundPts} poin)!`;
        audio.playSfx('game-bell');
      } else if (diff <= 0.35) {
        fb.textContent = `Cukup dekat! Berhenti di ${elapsedSec.toFixed(2)} dtk (+${roundPts} poin).`;
        audio.playSfx('game-coin');
      } else {
        fb.textContent = `Berhenti di ${elapsedSec.toFixed(2)} dtk (selisih ${diff.toFixed(2)} dtk).`;
        audio.playSfx('ui-notify');
      }

      actionBtn.disabled = true;
      session.setTimeout(() => {
        round += 1;
        if (round >= TARGETS.length) {
          const avgDiff = diffs.reduce((a, b) => a + b, 0) / diffs.length;
          session.finish({
            score: totalScore,
            scoreLabel: `${totalScore} poin (±${avgDiff.toFixed(2)} dtk)`,
            headline: avgDiff <= 0.2 ? 'Penjaga Waktu Sempurna!' : 'Tiga Ronde Jam Saku Selesai!',
            summary: `Rata-rata selisih waktumu hanya ±${avgDiff.toFixed(2)} detik.`,
            win: avgDiff <= 0.35,
          });
        } else {
          actionBtn.disabled = false;
          setupRound();
        }
      }, 1100);
    }
  });

  setupRound();

  session.rafLoop(() => {
    if (!running) return;
    elapsedSec = (performance.now() - startTs) / 1000;
    readoutEl.textContent = elapsedSec.toFixed(2);
    const whole = Math.floor(elapsedSec);
    if (whole !== lastTickWhole) {
      lastTickWhole = whole;
      audio.playSfx('game-clock-tick', { minIntervalMs: 250 });
    }
  });
});
