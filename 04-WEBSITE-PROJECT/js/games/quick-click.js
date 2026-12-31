/**
 * Game 21 - Quick Click
 * Wait for the brass lantern to flash bright gold, then press the arcade button as fast as possible (5 rounds).
 */

import { registerGame } from './game-engine.js';
import { spriteUrl } from './game-utils.js';

registerGame('quick-click', ({ stage, session, hud, audio }) => {
  const UNLIT = spriteUrl('26_colored_lights_15');
  const LIT = spriteUrl('26_colored_lights_17');
  const BTN_IDLE = spriteUrl('26_arcade_buttons_01');
  const BTN_GO = spriteUrl('26_arcade_buttons_03');

  const board = document.createElement('div');
  board.className = 'arcade-board';
  board.innerHTML = `
    <img id="qcLantern" src="${UNLIT}" alt="Lentera reaksi" style="height:124px; object-fit:contain; transition:filter 120ms ease;">
    <button type="button" id="qcBuzzer" style="display:flex; flex-direction:column; align-items:center; gap:0.4rem; padding:0.75rem 1.8rem; border:2px solid var(--color-champagne); border-radius:8px; background:rgba(20,26,54,0.85);">
      <img id="qcBtnImg" src="${BTN_IDLE}" alt="" style="width:94px; height:72px; object-fit:contain;">
      <strong id="qcBtnText" class="font-serif text-butter" style="letter-spacing:0.08em;">TUNGGU CAHAYA…</strong>
    </button>
    <div class="arcade-feedback" id="qcFeedback">Jangan tekan sebelum lentera menyala terang!</div>
  `;
  stage.appendChild(board);

  const lanternEl = board.querySelector('#qcLantern');
  const buzzerBtn = board.querySelector('#qcBuzzer');
  const btnImg = board.querySelector('#qcBtnImg');
  const btnText = board.querySelector('#qcBtnText');
  const fb = board.querySelector('#qcFeedback');

  let round = 0;
  const totalRounds = 5;
  let phase = 'waiting'; // waiting | go | pause
  let goAt = 0;
  let waitTimer = null;
  const times = [];

  hud.show('Rata-rata', '-', 'Ronde', '1/5', 'Terakhir', '-');

  function nextRound() {
    round += 1;
    phase = 'waiting';
    hud.setMid(`${round}/${totalRounds}`);
    lanternEl.src = UNLIT;
    lanternEl.style.filter = '';
    btnImg.src = BTN_IDLE;
    btnText.textContent = 'TUNGGU CAHAYA…';
    fb.textContent = 'Bersiap… tekan begitu lentera menyala emas!';

    const delay = 1100 + Math.random() * 2100;
    waitTimer = session.setTimeout(() => {
      phase = 'go';
      goAt = performance.now();
      lanternEl.src = LIT;
      lanternEl.style.filter = 'drop-shadow(0 0 24px rgba(241,220,168,0.9))';
      btnImg.src = BTN_GO;
      btnText.textContent = 'TEKAN SEKARANG!';
      audio.playSfx('celestial-star');
    }, delay);
  }

  session.listen(buzzerBtn, 'pointerdown', () => {
    if (phase === 'pause') return;
    if (phase === 'waiting') {
      session.clearTimeout(waitTimer);
      phase = 'pause';
      audio.playSfx('game-fail');
      fb.textContent = 'Terlalu cepat! Penalti +600 ms. Mengulang siap…';
      times.push(600);
      hud.setRight('600 ms (Curi start)');
      const avg = Math.round(times.reduce((a, b) => a + b, 0) / times.length);
      hud.setLeft(`${avg} ms`);
      session.setTimeout(advanceOrFinish, 900);
      return;
    }

    if (phase === 'go') {
      phase = 'pause';
      const ms = Math.max(80, Math.round(performance.now() - goAt));
      times.push(ms);
      const avg = Math.round(times.reduce((a, b) => a + b, 0) / times.length);
      hud.setLeft(`${avg} ms`);
      hud.setRight(`${ms} ms`);
      audio.playSfx('game-bell');
      fb.textContent = ms < 260 ? `Secepat kilat! ${ms} ms!` : `Bagus! Reaksi ${ms} ms.`;
      session.setTimeout(advanceOrFinish, 850);
    }
  });

  function advanceOrFinish() {
    if (round >= totalRounds) {
      const avg = Math.round(times.reduce((a, b) => a + b, 0) / times.length);
      const score = Math.max(10, Math.round(600 - avg));
      session.finish({
        score,
        scoreLabel: `${avg} ms (${score} poin)`,
        headline: avg <= 300 ? 'Refleks Sekilat Cahaya!' : 'Uji Reaksi Tuntas!',
        summary: `Rata-rata kecepatan reaksimu dari 5 ronde adalah ${avg} milidetik.`,
        win: avg <= 420,
      });
    } else {
      nextRound();
    }
  }

  nextRound();
});
