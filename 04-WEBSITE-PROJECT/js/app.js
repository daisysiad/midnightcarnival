/**
 * MIDNIGHT CARNIVAL - Main Application Bootstrapper (Stage 02)
 * Predictable initialization sequence per 03_WEBSITE_ARCHITECTURE.md:
 * 1. Load asset manifest & audio manifest
 * 2. Initialize persistent visitor state (with corruption recovery)
 * 3. Mount persistent UI shells (header, modals, toasts, sound permission overlay)
 * 4. Register all client-side hash routes + 404 fallback
 * 5. Start router
 */

import { mountHeader } from './components/header.js';
import { mountSoundPermissionOverlay } from './components/sound-overlay.js';
import { assetLoader } from './core/asset-loader.js';
import { audioManager } from './core/audio-manager.js';
import { modalManager } from './core/modal-manager.js';
import { notificationManager } from './core/notification-manager.js';
import { router } from './core/router.js';
import { visitorState } from './core/state.js';
import { renderAdmissionPage, renderTicketPage } from './pages/admission.js';
import { renderCarnivalMapPage } from './pages/carnival-map.js';
import { renderDistrictPage, renderNotFoundPage, renderPassportPage } from './pages/district.js';
import { renderEntrancePage } from './pages/entrance.js';
import { renderGameAlleyPage, renderMainMidwayHub } from './pages/game-alley.js';
import { renderFortuneSquareHub } from './pages/fortune-square.js';
import { renderTarotParlourPage } from './fortune/tarot-renderer.js';
import { renderOracleCornerPage } from './fortune/oracle-renderer.js';
import { renderFortuneMachinesHall, renderSingleFortuneMachine } from './fortune/fortune-machine-engine.js';
import { renderCelestialHillHub, renderCelestialWingPage } from './pages/celestial-hill.js';
import { renderPrizeCornerPage } from './pages/prize-corner.js';
import { renderMysteryTicketPage } from './pages/mystery-ticket.js';
import { renderWishingFountainPage } from './pages/wishing-fountain.js';
import { renderHiddenSecretsPage } from './pages/hidden-secrets.js';
import { renderGrandCountdownPage } from './pages/grand-countdown.js';
import { renderKeepsakesPage } from './pages/keepsakes.js';
import { renderGamePage } from './games/game-engine.js';
import './games/register-all-games.js';

async function bootstrap() {
  const appRoot = document.getElementById('appRoot');
  const headerEl = document.getElementById('appHeader');
  const modalHost = document.getElementById('modalHost');
  const toastHost = document.getElementById('toastHost');
  const overlayHost = document.getElementById('soundOverlayHost');

  // 1. Initialize persistent visitor state safely
  visitorState.init();

  // 2. Load manifests in parallel
  await Promise.all([assetLoader.init(), audioManager.init()]);

  // 3. Mount shared managers & persistent header
  modalManager.init(modalHost);
  notificationManager.init(toastHost);
  mountHeader(headerEl);

  if (visitorState.wasRecoveredFromCorruption()) {
    notificationManager.show({
      icon: '✦',
      title: 'Data Lokal Dipulihkan',
      message: 'Catatan lama tidak valid, sehingga karnaval dimulai dengan kondisi bersih.',
      sfx: null,
    });
  }

  // 4. Register routes (hash-based SPA routing)
  router.register('/', () => renderEntrancePage(appRoot));
  router.register('/entrance', () => renderEntrancePage(appRoot));
  router.register('/admission', () => renderAdmissionPage(appRoot));
  router.register('/ticket', () => renderTicketPage(appRoot));
  router.register('/map', () => renderCarnivalMapPage(appRoot));
  router.register('/district/main-midway', () => renderMainMidwayHub(appRoot));
  router.register('/game-alley', () => renderGameAlleyPage(appRoot));
  router.register('/district/fortune-square', () => renderFortuneSquareHub(appRoot));
  router.register('/fortune/tarot', () => renderTarotParlourPage(appRoot));
  router.register('/fortune/oracle', () => renderOracleCornerPage(appRoot));
  router.register('/fortune/machines', () => renderFortuneMachinesHall(appRoot));
  router.register('/fortune/machines/:id', ({ params }) => renderSingleFortuneMachine(appRoot, params.id));
  router.register('/district/celestial-hill', () => renderCelestialHillHub(appRoot));
  router.register('/celestial/:wing', ({ params }) => renderCelestialWingPage(appRoot, params.wing));
  router.register('/district/wonder-arcade', () => renderPrizeCornerPage(appRoot));
  router.register('/attraction/mystery-ticket', () => renderMysteryTicketPage(appRoot));
  router.register('/attraction/wishing-fountain', () => renderWishingFountainPage(appRoot));
  router.register('/attraction/hidden-secrets', () => renderHiddenSecretsPage(appRoot));
  router.register('/attraction/grand-countdown', () => renderGrandCountdownPage(appRoot));
  router.register('/keepsakes', () => renderKeepsakesPage(appRoot));
  router.register('/game/:id', ({ params }) => renderGamePage(appRoot, params.id));
  router.register('/district/:id', ({ params }) => renderDistrictPage(appRoot, params.id));
  router.register('/attraction/:id', ({ params }) => renderDistrictPage(appRoot, params.id));
  router.register('/passport', () => renderPassportPage(appRoot));
  router.setNotFound(({ path }) => renderNotFoundPage(appRoot, path));

  // 5. Render initial route
  router.start();

  // 6. Mount first-visit sound permission overlay (never repeats once chosen)
  mountSoundPermissionOverlay(overlayHost);

  // Expose lightweight debug handle for Stage 02/09 verification
  window.__MIDNIGHT_CARNIVAL__ = {
    state: visitorState,
    audio: audioManager,
    router,
    assets: assetLoader,
  };
}

bootstrap().catch((err) => {
  console.error('[MIDNIGHT CARNIVAL] Fatal bootstrap error:', err);
  const appRoot = document.getElementById('appRoot');
  if (appRoot) {
    appRoot.innerHTML = `
      <section class="mc-section">
        <div class="mc-container--narrow">
          <div class="mc-panel mc-panel--velvet mc-stack" style="text-align:center;">
            <h1 class="mc-title-section">Terjadi Kendala Memuat Karnaval</h1>
            <p class="mc-prose">Silakan muat ulang halaman ini. Jika dibuka langsung dari berkas lokal (<code>file://</code>), jalankan melalui server lokal seperti <code>npx serve .</code>.</p>
          </div>
        </div>
      </section>
    `;
  }
});
