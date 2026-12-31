/**
 * MIDNIGHT CARNIVAL - Shared Game Alley Arcade Engine
 * ===================================================
 * Manages the complete booth lifecycle for all 26 distinct games:
 *   Intro & Instructions -> Start -> Active Gameplay -> Finish -> Result -> Replay / Return
 *
 * Guarantees clean timer & listener teardown on Replay, Exit, or Route Navigation.
 */

import { GAME_REGISTRY, getGameById } from '../../data/games/game-registry.js';
import { assetLoader } from '../core/asset-loader.js';
import { audioManager } from '../core/audio-manager.js';
import { router } from '../core/router.js';
import { visitorState } from '../core/state.js';
import { escapeHtml } from '../core/utils.js';
import { GameSession } from './game-session.js';

const gameModules = new Map();

export function registerGame(gameId, mountFn) {
  gameModules.set(gameId, mountFn);
}

export function renderGamePage(rootEl, gameId) {
  if (!visitorState.hasVisitorName()) {
    router.navigate('/admission', { replace: true });
    return;
  }

  const meta = getGameById(gameId);
  const mountFn = gameModules.get(gameId);

  if (!meta || !mountFn) {
    rootEl.innerHTML = `
      <section class="district-page">
        <div class="mc-container--narrow" style="text-align:center;">
          <h1 class="district-lead-title">Loket Permainan Tidak Ditemukan</h1>
          <p class="district-voice-quote" style="margin:0.75rem auto 1.5rem;">
            Permainan <code>${escapeHtml(gameId)}</code> tidak tersedia di Game Alley.
          </p>
          <a href="#/game-alley" class="mc-btn mc-btn--gold">Kembali ke Game Alley</a>
        </div>
      </section>
    `;
    return;
  }

  let activeSession = null;
  const iconUrl = assetLoader.getUrl(meta.iconAssetId);
  const idx = GAME_REGISTRY.findIndex((g) => g.id === meta.id);
  const nextGame = GAME_REGISTRY[(idx + 1) % GAME_REGISTRY.length];

  const teardownSession = () => {
    if (activeSession) {
      activeSession.destroy();
      activeSession = null;
    }
  };

  rootEl.innerHTML = `
    <section class="arcade-booth-page" style="--booth-accent:${meta.accent};">
      <div class="mc-container mc-stack">
        <div class="arcade-booth-topbar">
          <a href="#/game-alley" class="mc-nav-link" id="btnBackAlley">&larr; Kembali ke Game Alley</a>
          <div class="arcade-booth-meta">
            <span class="font-mono text-gold">BOOTH #${escapeHtml(meta.number)}</span>
            <span aria-hidden="true">&middot;</span>
            <span id="boothBestBadge"></span>
          </div>
        </div>

        <div class="arcade-cabinet-shell anim-fade-up">
          <header class="arcade-marquee">
            ${iconUrl ? `<img class="arcade-marquee__icon" src="${iconUrl}" alt="">` : ''}
            <div>
              <h1 class="arcade-marquee__title">${escapeHtml(meta.title)}</h1>
              <p class="arcade-marquee__tagline">${escapeHtml(meta.tagline)}</p>
            </div>
          </header>

          <div class="arcade-hud" id="arcadeHud" hidden>
            <div class="arcade-hud__slot"><span class="arcade-hud__lbl" id="hudLeftLbl">Skor</span><strong class="arcade-hud__val" id="hudLeftVal">0</strong></div>
            <div class="arcade-hud__slot"><span class="arcade-hud__lbl" id="hudMidLbl">Ronde</span><strong class="arcade-hud__val" id="hudMidVal">-</strong></div>
            <div class="arcade-hud__slot"><span class="arcade-hud__lbl" id="hudRightLbl">Waktu</span><strong class="arcade-hud__val" id="hudRightVal">-</strong></div>
          </div>

          <div class="arcade-stage" id="arcadeStage"></div>
        </div>
      </div>
    </section>
  `;

  const stageEl = rootEl.querySelector('#arcadeStage');
  const hudEl = rootEl.querySelector('#arcadeHud');
  const bestBadgeEl = rootEl.querySelector('#boothBestBadge');

  const hud = {
    show(leftLbl, leftVal, midLbl, midVal, rightLbl, rightVal) {
      hudEl.hidden = false;
      rootEl.querySelector('#hudLeftLbl').textContent = leftLbl;
      rootEl.querySelector('#hudLeftVal').textContent = leftVal;
      rootEl.querySelector('#hudMidLbl').textContent = midLbl;
      rootEl.querySelector('#hudMidVal').textContent = midVal;
      rootEl.querySelector('#hudRightLbl').textContent = rightLbl;
      rootEl.querySelector('#hudRightVal').textContent = rightVal;
    },
    setLeft(val) { rootEl.querySelector('#hudLeftVal').textContent = val; },
    setMid(val) { rootEl.querySelector('#hudMidVal').textContent = val; },
    setRight(val) { rootEl.querySelector('#hudRightVal').textContent = val; },
    hide() { hudEl.hidden = true; },
  };

  function updateBestBadge() {
    const rec = visitorState.getState().progress.gameScores[meta.id];
    bestBadgeEl.textContent = rec?.bestLabel ? `Rekor terbaik: ${rec.bestLabel}` : 'Belum dicoba';
  }

  function showIntro() {
    teardownSession();
    hud.hide();
    updateBestBadge();
    stageEl.innerHTML = `
      <div class="arcade-intro">
        ${iconUrl ? `<img class="arcade-intro__art anim-float" src="${iconUrl}" alt="${escapeHtml(meta.title)}">` : ''}
        <p class="arcade-intro__instructions">${escapeHtml(meta.instructions)}</p>
        <div class="mc-cluster" style="justify-content:center;">
          <button type="button" class="mc-btn mc-btn--gold" id="btnStartGame">
            Mainkan
          </button>
          <a href="#/game-alley" class="mc-btn mc-btn--ghost">Pilih Loket Lain</a>
        </div>
      </div>
    `;

    stageEl.querySelector('#btnStartGame')?.addEventListener('click', () => {
      audioManager.playSfx('ui-click');
      startPlay();
    });
  }

  function showResult(result) {
    const {
      score = 0,
      scoreLabel = `${score} poin`,
      headline = 'Permainan Selesai!',
      summary = 'Terima kasih sudah bermain di Game Alley.',
      higherIsBetter = true,
      win = true,
    } = result || {};

    const saved = visitorState.recordGameResult(meta.id, {
      score,
      label: scoreLabel,
      higherIsBetter,
    });
    updateBestBadge();
    hud.hide();

    audioManager.playSfx(win ? 'game-win' : 'ui-notify');

    stageEl.innerHTML = `
      <div class="arcade-result anim-fade-up">
        <div class="arcade-result__kicker">${saved?.isNewRecord ? '✦ REKOR BARU DI LOKET INI ✦' : 'HASIL PERMAINAN'}</div>
        <h2 class="arcade-result__headline">${escapeHtml(headline)}</h2>
        <div class="arcade-result__score">${escapeHtml(scoreLabel)}</div>
        <p class="arcade-result__summary">${escapeHtml(summary)}</p>
        <div class="mc-cluster" style="justify-content:center; margin-top:0.5rem;">
          <button type="button" class="mc-btn mc-btn--gold" id="btnReplayGame">Main Lagi</button>
          <a href="#/game/${escapeHtml(nextGame.id)}" class="mc-btn mc-btn--velvet" id="btnNextGame">
            Game Berikutnya &rarr;
          </a>
          <a href="#/game-alley" class="mc-btn mc-btn--ghost" id="btnExitAlley">Ke Game Alley</a>
        </div>
      </div>
    `;

    stageEl.querySelector('#btnReplayGame')?.addEventListener('click', () => {
      audioManager.playSfx('ui-click');
      startPlay();
    });
    stageEl.querySelector('#btnNextGame')?.addEventListener('click', () => audioManager.playSfx('ui-transition'));
    stageEl.querySelector('#btnExitAlley')?.addEventListener('click', () => audioManager.playSfx('ui-click'));
  }

  function startPlay() {
    teardownSession();
    visitorState.recordGameAttempt(meta.id);
    stageEl.innerHTML = '';

    activeSession = new GameSession(stageEl, {
      onFinish: (result) => showResult(result),
    });

    try {
      mountFn({
        stage: stageEl,
        session: activeSession,
        hud,
        audio: audioManager,
        meta,
        visitorName: visitorState.getVisitorName(),
      });
    } catch (err) {
      console.error(`[GameEngine] Error mounting "${meta.id}":`, err);
      stageEl.innerHTML = `<div class="arcade-intro"><p>Terjadi kendala memulai loket ini. Silakan coba lagi.</p></div>`;
    }
  }

  rootEl.querySelector('#btnBackAlley')?.addEventListener('click', () => {
    audioManager.playSfx('ui-transition');
  });

  showIntro();

  // Router calls this teardown function whenever leaving the game route
  return () => {
    teardownSession();
  };
}
