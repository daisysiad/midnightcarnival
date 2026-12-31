/**
 * MIDNIGHT CARNIVAL - Hidden Secrets (#/attraction/hidden-secrets)
 * All 6 independent hidden discoveries with 6 distinct tactile mechanics
 * using Sheet 37 extracted props (zero mascot, zero page-reload blinking):
 *   1. The Forgotten Ticket (Brush away dust + turn ribbon key)
 *   2. The Clockmaker's Room (Advance clock to 12:00 + wind brass key)
 *   3. The Starless Observatory (Align compass to North + light 4 oculus points)
 *   4. The Empty Carousel (Turn brass music box 4 times to awaken horse & lamp)
 *   5. The Hidden Stash (Open 3 physical keepsake latches in sequence)
 *   6. The Last Midnight Letter (Crack wax seal + unroll letter + PNG download)
 *
 * Every interaction mutates live DOM nodes in place so CSS transitions animate smoothly
 * without ever replacing rootEl.innerHTML or replaying page-entry fade animations.
 */

import { getHiddenSecretById, HIDDEN_SECRETS } from '../../data/special/special-attractions.js';
import { assetLoader } from '../core/asset-loader.js';
import { audioManager } from '../core/audio-manager.js';
import { notificationManager } from '../core/notification-manager.js';
import { router } from '../core/router.js';
import { visitorState } from '../core/state.js';
import { escapeHtml } from '../core/utils.js';
import {
  createHiResCanvas,
  drawFourPointStar,
  ensureExportFonts,
  fitFontSize,
  safeLoadAsset,
  slugifyVisitor,
  triggerPngDownload,
  wrapLines,
} from '../keepsakes/export-utils.js';

function splitLetterParagraphs(rawText) {
  const clean = String(rawText || '').trim();
  if (!clean) {
    return [
      'Terima kasih sudah meluangkan malam pergantian tahun di Midnight Carnival. Semoga malam ini sempat memberi jeda sejenak sebelum tahun baru dimulai.',
      'Tidak semua rencana harus beres di bulan Januari. Ambil langkah secukupnya, jaga kesehatanmu, dan simpan hal-hal kecil yang membuatmu tersenyum.',
    ];
  }
  if (clean.includes('\n')) {
    return clean.split(/\n+/).map((p) => p.trim()).filter(Boolean);
  }
  // Split smoothly into 2 natural correspondence paragraphs if single block has 2+ sentences
  const sentences = clean.match(/[^.!?]+[.!?]+/g);
  if (sentences && sentences.length >= 3) {
    const mid = Math.ceil(sentences.length / 2);
    return [sentences.slice(0, mid).join(' ').trim(), sentences.slice(mid).join(' ').trim()];
  }
  return [clean];
}

export async function renderMidnightLetterToCanvas(visitorName, letterBody) {
  await ensureExportFonts();
  // Match exact native ratio of frame_portrait_tall.png (1233 x 1812 => 0.6805)
  const W = 1080;
  const H = 1588;
  const { canvas, ctx } = createHiResCanvas(W, H);

  ctx.fillStyle = '#F5ECD8';
  ctx.fillRect(0, 0, W, H);

  const frameImg = await safeLoadAsset('frame_portrait_tall');
  if (frameImg) {
    ctx.drawImage(frameImg, 0, 0, W, H);
  } else {
    ctx.strokeStyle = '#5D1E34';
    ctx.lineWidth = 8;
    ctx.strokeRect(48, 48, W - 96, H - 96);
  }

  // 1. Top Painted Cream Plaque (exact measured y = 0.0762..0.1347, center = 0.1054)
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#4A1427';
  ctx.font = '700 28px "Cinzel Decorative", "Playfair Display", Georgia, serif';
  ctx.fillText('MIDNIGHT CARNIVAL', W * 0.5, H * 0.1055);

  // 2. Correspondence Header (left-aligned letterhead + discreet top-right wax seal)
  const marginX = 166;
  const rightX = W - 166;
  const bodyW = rightX - marginX;
  const safeName = String(visitorName || 'Tamu Tengah Malam').trim();

  // Small vintage wax-seal detail at top-right of stationery sheet
  const sealImg =
    (await safeLoadAsset('orn_crescent_wax_seal')) ||
    (await safeLoadAsset('secret_last_midnight_letter_01'));
  if (sealImg) {
    const maxSz = 92;
    const sc = Math.min(maxSz / Math.max(1, sealImg.naturalWidth), maxSz / Math.max(1, sealImg.naturalHeight));
    const sw = Math.round(sealImg.naturalWidth * sc);
    const sh = Math.round(sealImg.naturalHeight * sc);
    ctx.drawImage(sealImg, rightX - sw, Math.round(H * 0.195), sw, sh);
  }

  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#7A545E';
  ctx.font = 'italic 600 20px "Playfair Display", Georgia, serif';
  ctx.fillText('31 Desember 2026', marginX, H * 0.232);

  // Salutation
  const salutation = `Untuk ${safeName},`;
  fitFontSize(ctx, salutation, bodyW - 115, 36, 22, '"Playfair Display", Georgia, serif', '700', 'italic');
  ctx.fillStyle = '#202A50';
  ctx.fillText(salutation, marginX, H * 0.288);

  // Fine stationery divider below salutation
  ctx.strokeStyle = 'rgba(100, 31, 56, 0.26)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(marginX, H * 0.308);
  ctx.lineTo(rightX, H * 0.308);
  ctx.stroke();

  // 3. Natural Book-Serif Letter Body (left-aligned with genuine paragraph rhythm)
  const paragraphs = splitLetterParagraphs(letterBody);
  const fullChars = paragraphs.join(' ').length;
  let bodyPx = fullChars > 340 ? 23 : fullChars > 220 ? 25 : 27;
  let lineH = Math.round(bodyPx * 1.62);
  let paraGap = Math.round(bodyPx * 1.1);

  const availTop = H * 0.352;
  const maxBodyBot = H * 0.675;

  // Auto-fit paragraphs cleanly inside the stationery sheet
  let wrappedParas = [];
  for (let attempt = 0; attempt < 8; attempt += 1) {
    ctx.font = `400 ${bodyPx}px "Playfair Display", Georgia, serif`;
    lineH = Math.round(bodyPx * 1.62);
    paraGap = Math.round(bodyPx * 1.05);
    wrappedParas = paragraphs.map((p) => wrapLines(ctx, p, bodyW));
    const totalLines = wrappedParas.reduce((s, arr) => s + arr.length, 0);
    const totalH = totalLines * lineH + Math.max(0, wrappedParas.length - 1) * paraGap;
    if (availTop + totalH <= maxBodyBot || bodyPx <= 19) break;
    bodyPx -= 1;
  }

  ctx.fillStyle = '#261D26';
  ctx.font = `400 ${bodyPx}px "Playfair Display", Georgia, serif`;
  let cursorY = availTop;
  wrappedParas.forEach((lines, pIdx) => {
    lines.forEach((ln) => {
      ctx.fillText(ln, marginX, cursorY);
      cursorY += lineH;
    });
    if (pIdx < wrappedParas.length - 1) {
      cursorY += paraGap;
    }
  });

  // 4. Distinct Correspondence Closing & Carnival Signature (naturally anchored below body without big empty gap)
  const sigTop = Math.min(Math.max(cursorY + 62, H * 0.56), H * 0.725);
  ctx.strokeStyle = 'rgba(184, 137, 61, 0.55)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(rightX - 280, sigTop - 18);
  ctx.lineTo(rightX, sigTop - 18);
  ctx.stroke();

  ctx.textAlign = 'right';
  ctx.fillStyle = '#5D444C';
  ctx.font = 'italic 500 22px "Playfair Display", Georgia, serif';
  ctx.fillText('Sampai jumpa di tahun 2027,', rightX, sigTop + 18);

  ctx.fillStyle = '#4A1427';
  ctx.font = 'italic 700 30px "Playfair Display", Georgia, serif';
  ctx.fillText('Penjaga Gerbang Malam', rightX, sigTop + 62);

  drawFourPointStar(ctx, rightX - 312, sigTop + 54, 7, '#B8893D');

  // 5. Bottom Painted Cream Plaque (exact measured y = 0.8681..0.9134, center = 0.8907)
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#4A1427';
  ctx.font = '700 18px "Playfair Display", Georgia, serif';
  ctx.fillText('A LITTLE LETTER FROM MIDNIGHT', W * 0.5, H * 0.891);

  return canvas;
}

export async function downloadMidnightLetterPng(visitorName, letterBody) {
  const canvas = await renderMidnightLetterToCanvas(visitorName, letterBody);
  triggerPngDownload(canvas, `midnight-carnival-letter-${slugifyVisitor(visitorName)}.png`);
}

export function renderHiddenSecretsPage(rootEl) {
  if (!visitorState.hasVisitorName()) {
    router.navigate('/admission', { replace: true });
    return;
  }

  visitorState.markDistrictVisited('hidden-secrets');

  let activeId = HIDDEN_SECRETS[0].id;

  // Per-chamber interactive local states (monotonic angles prevent backward snap)
  const puzzleState = {
    'forgotten-ticket': { dustClicks: 0, keyTurned: false },
    'clockmakers-room': { minutesLeft: 5, wound: false },
    'starless-observatory': { compassTurns: 2, litDots: [] }, // turns % 4 === 0 => North
    'empty-carousel': { cranks: 0 },
    'hidden-stash': { step: 0 },
    'last-midnight-letter': { stage: 0 },
  };

  function getFoundIds() {
    return visitorState.getState().progress.hiddenSecrets || [];
  }

  function syncChromeStatus() {
    const foundIds = getFoundIds();
    const counterEl = rootEl.querySelector('#hsProgressCounter');
    if (counterEl) {
      counterEl.textContent = `${foundIds.length} / ${HIDDEN_SECRETS.length} RAHASIA TERUNGKAP`;
    }

    rootEl.querySelectorAll('[data-hs-pick]').forEach((btn) => {
      const id = btn.dataset.hsPick;
      const found = foundIds.includes(id);
      const selected = id === activeId;
      btn.classList.toggle('is-active', selected);
      btn.classList.toggle('is-found', found);
      btn.setAttribute('aria-selected', selected ? 'true' : 'false');
      const numEl = btn.querySelector('.hs-entry-btn__num');
      if (numEl) {
        const s = getHiddenSecretById(id);
        numEl.textContent = found ? 'Terungkap' : `#${s?.number || ''}`;
      }
    });
  }

  function renderRevealSheet(secret) {
    const host = rootEl.querySelector('#hsRevealHost');
    if (!host) return;
    if (host.dataset.revealedId === secret.id) return;

    const visitorName = visitorState.getVisitorName();
    const revealAssetId =
      secret.id === 'forgotten-ticket'
        ? secret.props.ticket
        : secret.id === 'clockmakers-room'
          ? secret.props.watch
          : secret.id === 'starless-observatory'
            ? secret.props.crescent
            : secret.id === 'empty-carousel'
              ? secret.props.stub
              : secret.id === 'hidden-stash'
                ? secret.props.coins
                : secret.props.pen;
    const revealUrl = assetLoader.getUrl(revealAssetId);

    host.dataset.revealedId = secret.id;
    host.innerHTML = `
      <div class="hs-reveal-sheet anim-fade-up">
        ${revealUrl ? `<img src="${revealUrl}" alt="${escapeHtml(secret.revealHeading)}">` : ''}
        <div class="mc-stack" style="gap:0.55rem;">
          <h3 class="font-display text-butter" style="font-size:var(--text-xl); margin:0;">
            ${escapeHtml(secret.revealHeading)}
          </h3>
          <p class="mt-stage__prose">
            ${
              secret.id === 'last-midnight-letter'
                ? `<strong class="text-butter">${escapeHtml(visitorName)}</strong>, ${escapeHtml(secret.revealStory.charAt(0).toLowerCase() + secret.revealStory.slice(1))}`
                : escapeHtml(secret.revealStory)
            }
          </p>
          <p class="mt-stage__footnote">${escapeHtml(secret.rewardNote)}</p>
        </div>
      </div>
    `;
  }

  function completeSecret(secret) {
    const res = visitorState.discoverSecret(secret.id, { tokenBonus: 2 });
    audioManager.playSfx('secret-unlock', { duck: true });
    if (res.isNew) {
      notificationManager.show({
        icon: '✦',
        title: `Rahasia Terungkap: ${secret.title}`,
        message: `${res.total} dari ${HIDDEN_SECRETS.length} rahasia tercatat di jurnalmu (+2 Koin).`,
        sfx: 'collect-prize',
      });
    }
    syncChromeStatus();
    renderRevealSheet(secret);
  }

  function mountChamber(secret) {
    const chamberEl = rootEl.querySelector('#hsChamber');
    if (!chamberEl) return;

    const isFound = getFoundIds().includes(secret.id);
    const ps = puzzleState[secret.id];

    chamberEl.innerHTML = `
      <div>
        <span class="font-serif text-gold" style="font-size:var(--text-xs); font-style:italic;">${escapeHtml(secret.locationHint)}</span>
        <h2 class="font-display text-butter" style="font-size:clamp(1.45rem, 2.8vw, 2.15rem); margin-top:0.25rem;">
          ${escapeHtml(secret.title)}
        </h2>
        <p class="mt-lead" style="margin-top:0.45rem;">${escapeHtml(secret.teaser)}</p>
      </div>
      <div id="hsBenchHost"></div>
      <div id="hsRevealHost"></div>
    `;

    const benchHost = chamberEl.querySelector('#hsBenchHost');

    // --- 1. The Forgotten Ticket (Brush Dust + Turn Ribbon Key) ---
    if (secret.mechanic === 'dust-key') {
      const ticketUrl = assetLoader.getUrl(secret.props.ticket);
      const keyUrl = assetLoader.getUrl(secret.props.key);
      benchHost.innerHTML = `
        <div class="hs-puzzle-bench">
          <p class="font-serif text-gold" style="margin:0;">${escapeHtml(secret.instruction)}</p>
          <div class="hs-prop-row">
            <button type="button" class="hs-dust-ticket" id="hsBrushTicket" aria-label="Usap debu pada tiket lama">
              ${ticketUrl ? `<img id="hsDustImg" src="${ticketUrl}" alt="Tiket lama berdebu">` : ''}
              <div class="font-mono" id="hsDustLbl" style="font-size:0.74rem; color:var(--color-champagne-bright); margin-top:0.35rem;"></div>
            </button>

            <button type="button" class="hs-prop-btn" id="hsTurnRibbonKey">
              ${keyUrl ? `<img id="hsRibbonKeyImg" src="${keyUrl}" alt="Kunci kuningan berpita">` : ''}
              <span class="font-mono" id="hsRibbonKeyLbl" style="font-size:0.74rem;"></span>
            </button>
          </div>
        </div>
      `;

      const dustImg = benchHost.querySelector('#hsDustImg');
      const dustLbl = benchHost.querySelector('#hsDustLbl');
      const keyBtn = benchHost.querySelector('#hsTurnRibbonKey');
      const keyImg = benchHost.querySelector('#hsRibbonKeyImg');
      const keyLbl = benchHost.querySelector('#hsRibbonKeyLbl');

      const syncDustKey = () => {
        const solved = getFoundIds().includes(secret.id);
        const clicks = solved ? 3 : ps.dustClicks;
        const cleared = clicks >= 3;
        const turned = solved || ps.keyTurned;
        const blurPx = Math.max(0, 6 - clicks * 2);
        const sepAmt = Math.max(0, 0.85 - clicks * 0.28);

        if (dustImg) {
          dustImg.style.filter = `blur(${blurPx}px) sepia(${sepAmt}) brightness(${cleared ? 1.05 : 0.72})`;
        }
        if (dustLbl) dustLbl.textContent = cleared ? 'Debu bersih (3/3)' : `Usap Tiket (${clicks}/3)`;
        if (keyBtn) {
          keyBtn.disabled = !cleared || turned;
          keyBtn.classList.toggle('is-done', turned);
        }
        if (keyImg) keyImg.style.transform = turned ? 'rotate(90deg)' : 'rotate(0deg)';
        if (keyLbl) {
          keyLbl.textContent = turned ? 'Kunci Terputar' : cleared ? 'Putar Kunci Kuningan' : 'Bersihkan tiket dulu';
        }
      };

      benchHost.querySelector('#hsBrushTicket')?.addEventListener('click', () => {
        if (ps.dustClicks < 3 && !getFoundIds().includes(secret.id)) {
          ps.dustClicks += 1;
          audioManager.playSfx('tarot-draw');
          syncDustKey();
        }
      });

      keyBtn?.addEventListener('click', () => {
        if (ps.dustClicks >= 3 && !ps.keyTurned) {
          ps.keyTurned = true;
          syncDustKey();
          completeSecret(secret);
        }
      });

      syncDustKey();
    }

    // --- 2. The Clockmaker's Room (Advance Clock to 12:00 + Wind Key) ---
    else if (secret.mechanic === 'clock-wind') {
      const faceUrl = assetLoader.getUrl(secret.props.face);
      const keyUrl = assetLoader.getUrl(secret.props.key);
      const gearUrl = assetLoader.getUrl(secret.props.gearCluster);

      benchHost.innerHTML = `
        <div class="hs-puzzle-bench">
          <p class="font-serif text-gold" style="margin:0;">${escapeHtml(secret.instruction)}</p>
          <div class="hs-prop-row">
            <div class="mc-stack" style="align-items:center; gap:0.65rem;">
              <div class="hs-clock-dial" id="hsClockDial">
                ${faceUrl ? `<img class="hs-clock-dial__face" src="${faceUrl}" alt="Muka jam antik">` : ''}
                <span class="hs-clock-hand hs-clock-hand--hour" id="hsClockHour"></span>
                <span class="hs-clock-hand hs-clock-hand--min" id="hsClockMin"></span>
                <span class="hs-clock-pin"></span>
              </div>
              <div class="font-mono text-butter" id="hsClockReadout" style="font-size:var(--text-base);"></div>
              <button type="button" class="mc-btn mc-btn--ghost" id="hsAdvanceClock" style="min-height:38px; font-size:var(--text-xs);">Majukan +1 Menit</button>
            </div>

            <button type="button" class="hs-prop-btn" id="hsWindClockKey">
              ${keyUrl ? `<img id="hsClockKeyImg" src="${keyUrl}" alt="Kunci pemutar pegas jam">` : ''}
              <span class="font-mono" id="hsClockKeyLbl" style="font-size:0.74rem;"></span>
            </button>

            ${gearUrl ? `<img id="hsClockGears" src="${gearUrl}" alt="Roda gigi jam" style="height:96px; object-fit:contain; transition:transform 700ms ease, opacity 350ms ease;">` : ''}
          </div>
        </div>
      `;

      const dialEl = benchHost.querySelector('#hsClockDial');
      const hourHand = benchHost.querySelector('#hsClockHour');
      const minHand = benchHost.querySelector('#hsClockMin');
      const readout = benchHost.querySelector('#hsClockReadout');
      const advBtn = benchHost.querySelector('#hsAdvanceClock');
      const windBtn = benchHost.querySelector('#hsWindClockKey');
      const keyImg = benchHost.querySelector('#hsClockKeyImg');
      const keyLbl = benchHost.querySelector('#hsClockKeyLbl');
      const gearImg = benchHost.querySelector('#hsClockGears');

      const syncClock = () => {
        const solved = getFoundIds().includes(secret.id);
        const minsLeft = solved ? 0 : ps.minutesLeft;
        const atMidnight = minsLeft === 0;
        const wound = solved || ps.wound;

        // Monotonic forward angle (330 -> 336 -> ... -> 360) so hands glide smoothly clockwise
        const minDeg = 360 - minsLeft * 6;
        const hourDeg = 360 - minsLeft * 0.5;

        if (hourHand) hourHand.style.transform = `rotate(${hourDeg}deg)`;
        if (minHand) minHand.style.transform = `rotate(${minDeg}deg)`;
        if (readout) readout.textContent = atMidnight ? '12:00 WIB' : `11:${String(60 - minsLeft).padStart(2, '0')} WIB`;
        if (dialEl) dialEl.setAttribute('aria-label', `Jam tukang jam menunjukkan pukul ${atMidnight ? '12:00' : `11:${60 - minsLeft}`}`);
        if (advBtn) advBtn.hidden = atMidnight;
        if (windBtn) {
          windBtn.disabled = !atMidnight || wound;
          windBtn.classList.toggle('is-done', wound);
        }
        if (keyImg) keyImg.style.transform = wound ? 'rotate(180deg)' : 'rotate(0deg)';
        if (keyLbl) keyLbl.textContent = wound ? 'Pegas Berputar' : atMidnight ? 'Putar Kunci Pegas' : 'Setel ke 12:00 dulu';
        if (gearImg) {
          gearImg.style.transform = wound ? 'rotate(120deg)' : 'rotate(0deg)';
          gearImg.style.opacity = wound ? '1' : '0.65';
        }
      };

      advBtn?.addEventListener('click', () => {
        if (ps.minutesLeft > 0) {
          ps.minutesLeft -= 1;
          audioManager.playSfx('game-clock-tick');
          syncClock();
        }
      });

      windBtn?.addEventListener('click', () => {
        if (ps.minutesLeft === 0 && !ps.wound) {
          ps.wound = true;
          audioManager.playSfx('machine-spin');
          syncClock();
          completeSecret(secret);
        }
      });

      syncClock();
    }

    // --- 3. The Starless Observatory (Align Compass North + Light 4 Oculus Points) ---
    else if (secret.mechanic === 'compass-oculus') {
      const compassUrl = assetLoader.getUrl(secret.props.compass);
      const oculusUrl = assetLoader.getUrl(secret.props.oculus);
      const dirs = ['Utara (0°)', 'Timur (90°)', 'Selatan (180°)', 'Barat (270°)'];
      const dotCoords = [
        { id: 0, x: 38, y: 26 },
        { id: 1, x: 28, y: 48 },
        { id: 2, x: 38, y: 70 },
        { id: 3, x: 60, y: 64 },
      ];

      benchHost.innerHTML = `
        <div class="hs-puzzle-bench">
          <p class="font-serif text-gold" style="margin:0;">${escapeHtml(secret.instruction)}</p>
          <div class="hs-prop-row">
            <button type="button" class="hs-prop-btn" id="hsTurnCompass">
              ${compassUrl ? `<img id="hsCompassImg" src="${compassUrl}" alt="Kompas kuningan">` : ''}
              <span class="font-mono" id="hsCompassLbl" style="font-size:0.74rem;"></span>
            </button>

            <div class="mc-stack" style="align-items:center; gap:0.5rem;">
              <div class="hs-oculus-wrap">
                ${oculusUrl ? `<img src="${oculusUrl}" alt="Cermin langit oculus gelap">` : ''}
                ${dotCoords
                  .map(
                    (d) => `
                      <button
                        type="button"
                        class="hs-oculus-dot"
                        style="left:${d.x}%; top:${d.y}%;"
                        data-oculus-dot="${d.id}"
                        aria-label="Nyalakan titik bintang ${d.id + 1}"
                      ></button>
                    `
                  )
                  .join('')}
              </div>
              <span class="font-mono" id="hsOculusLbl" style="font-size:0.74rem; color:var(--color-champagne-bright);"></span>
            </div>
          </div>
        </div>
      `;

      const compassBtn = benchHost.querySelector('#hsTurnCompass');
      const compassImg = benchHost.querySelector('#hsCompassImg');
      const compassLbl = benchHost.querySelector('#hsCompassLbl');
      const oculusLbl = benchHost.querySelector('#hsOculusLbl');
      const dotBtns = [...benchHost.querySelectorAll('[data-oculus-dot]')];

      const syncOculus = () => {
        const solved = getFoundIds().includes(secret.id);
        const step = solved ? 0 : ps.compassTurns % 4;
        const rotDeg = solved ? Math.ceil(ps.compassTurns / 4) * 360 : ps.compassTurns * 90;
        const aligned = step === 0;
        const lit = solved ? [0, 1, 2, 3] : ps.litDots;

        if (compassBtn) compassBtn.classList.toggle('is-done', aligned);
        if (compassImg) compassImg.style.transform = `rotate(${rotDeg}deg)`;
        if (compassLbl) compassLbl.textContent = `Arah: ${dirs[step]}`;

        dotBtns.forEach((btn) => {
          const id = Number(btn.dataset.oculusDot);
          btn.disabled = !aligned;
          btn.classList.toggle('is-lit', lit.includes(id));
        });

        if (oculusLbl) {
          oculusLbl.textContent = aligned
            ? `Titik menyala: ${lit.length} / 4`
            : 'Putar kompas ke Utara terlebih dahulu';
        }
      };

      compassBtn?.addEventListener('click', () => {
        if (getFoundIds().includes(secret.id)) return;
        ps.compassTurns += 1;
        audioManager.playSfx('game-wheel-tick');
        syncOculus();
      });

      dotBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
          if (ps.compassTurns % 4 !== 0) return;
          const idx = Number(btn.dataset.oculusDot);
          if (!ps.litDots.includes(idx)) {
            ps.litDots.push(idx);
            audioManager.playSfx('celestial-star');
            syncOculus();
            if (ps.litDots.length >= 4) {
              completeSecret(secret);
            }
          }
        });
      });

      syncOculus();
    }

    // --- 4. The Empty Carousel (Turn Brass Music Box 4 Times) ---
    else if (secret.mechanic === 'music-crank') {
      const horseUrl = assetLoader.getUrl(secret.props.horse);
      const lampUrl = assetLoader.getUrl(secret.props.lamp);
      const crankUrl = assetLoader.getUrl(secret.props.crank);

      benchHost.innerHTML = `
        <div class="hs-puzzle-bench">
          <p class="font-serif text-gold" style="margin:0;">${escapeHtml(secret.instruction)}</p>
          <div class="hs-prop-row">
            ${lampUrl ? `<img id="hsCarouselLamp" src="${lampUrl}" alt="Lampu gantung komidi putar" style="height:132px; object-fit:contain; transition:filter 360ms ease;">` : ''}
            ${horseUrl ? `<img id="hsCarouselHorse" class="hs-carousel-horse" src="${horseUrl}" alt="Kuda kayu komidi putar">` : ''}
            <button type="button" class="hs-prop-btn" id="hsCrankCarousel">
              ${crankUrl ? `<img id="hsCarouselKey" src="${crankUrl}" alt="Pemutar kotak musik kuningan">` : ''}
              <span class="font-mono" id="hsCarouselLbl" style="font-size:0.74rem;"></span>
            </button>
          </div>
        </div>
      `;

      const lampEl = benchHost.querySelector('#hsCarouselLamp');
      const horseEl = benchHost.querySelector('#hsCarouselHorse');
      const crankBtn = benchHost.querySelector('#hsCrankCarousel');
      const crankImg = benchHost.querySelector('#hsCarouselKey');
      const crankLbl = benchHost.querySelector('#hsCarouselLbl');

      const syncCarousel = () => {
        const solved = getFoundIds().includes(secret.id);
        const cranks = solved ? 4 : ps.cranks;
        const glow = 0.42 + cranks * 0.16;
        const done = cranks >= 4;

        if (lampEl) lampEl.style.filter = `brightness(${glow}) drop-shadow(0 0 ${cranks * 6}px rgba(241,220,168,0.75))`;
        if (horseEl) {
          horseEl.style.filter = `brightness(${glow})`;
          horseEl.classList.toggle('is-rocking', done);
        }
        if (crankBtn) {
          crankBtn.classList.toggle('is-done', done);
          crankBtn.disabled = done;
        }
        if (crankImg) crankImg.style.transform = `rotate(${cranks * 45}deg)`;
        if (crankLbl) crankLbl.textContent = done ? 'Musik Menyala (4/4)' : `Putar Kotak Musik (${cranks}/4)`;
      };

      crankBtn?.addEventListener('click', () => {
        if (ps.cranks < 4 && !getFoundIds().includes(secret.id)) {
          ps.cranks += 1;
          audioManager.playSfx(ps.cranks < 4 ? 'machine-lever' : 'machine-bell');
          syncCarousel();
          if (ps.cranks >= 4) {
            completeSecret(secret);
          }
        }
      });

      syncCarousel();
    }

    // --- 5. The Hidden Stash (3 Physical Latches in Sequence) ---
    else if (secret.mechanic === 'three-latch') {
      const ribbonUrl = assetLoader.getUrl(secret.props.ribbon);
      const starUrl = assetLoader.getUrl(secret.props.starBrooch);
      const envUrl = assetLoader.getUrl(secret.props.envelope);
      const chestUrl = assetLoader.getUrl(secret.props.chest);

      benchHost.innerHTML = `
        <div class="hs-puzzle-bench">
          <p class="font-serif text-gold" style="margin:0;">${escapeHtml(secret.instruction)}</p>
          <div class="hs-prop-row">
            <button type="button" class="hs-prop-btn" data-latch="0">
              ${ribbonUrl ? `<img src="${ribbonUrl}" alt="Pita sutra pengikat">` : ''}
              <span class="font-mono" data-latch-lbl="0" style="font-size:0.74rem;"></span>
            </button>
            <button type="button" class="hs-prop-btn" data-latch="1">
              ${starUrl ? `<img src="${starUrl}" alt="Bros bintang kuningan">` : ''}
              <span class="font-mono" data-latch-lbl="1" style="font-size:0.74rem;"></span>
            </button>
            <button type="button" class="hs-prop-btn" data-latch="2">
              ${envUrl ? `<img src="${envUrl}" alt="Amplop bersegel bintang">` : ''}
              <span class="font-mono" data-latch-lbl="2" style="font-size:0.74rem;"></span>
            </button>
          </div>
          ${chestUrl ? `<img id="hsChestImg" src="${chestUrl}" alt="Peti kayu koleksi rahasia" style="height:124px; object-fit:contain; transition:transform 360ms ease, filter 360ms ease, opacity 360ms ease;">` : ''}
        </div>
      `;

      const latchBtns = [...benchHost.querySelectorAll('[data-latch]')];
      const chestImg = benchHost.querySelector('#hsChestImg');
      const labels = [
        ['1. Lepas Pita Sutra', '1. Pita Terlepas'],
        ['2. Angkat Bros Bintang', '2. Bros Terangkat'],
        ['3. Buka Segel Amplop', '3. Segel Terbuka'],
      ];

      const syncLatches = () => {
        const solved = getFoundIds().includes(secret.id);
        const step = solved ? 3 : ps.step;

        latchBtns.forEach((btn, idx) => {
          const done = step >= idx + 1;
          btn.classList.toggle('is-done', done);
          btn.disabled = idx !== step;
          const lbl = btn.querySelector(`[data-latch-lbl="${idx}"]`);
          if (lbl) lbl.textContent = done ? labels[idx][1] : labels[idx][0];
        });

        if (chestImg) {
          const open = step >= 3;
          chestImg.style.transform = open ? 'scale(1.08)' : 'scale(1)';
          chestImg.style.opacity = open ? '1' : '0.72';
          chestImg.style.filter = open ? 'drop-shadow(0 0 22px rgba(241,220,168,0.5))' : 'none';
        }
      };

      latchBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
          const idx = Number(btn.dataset.latch);
          if (idx === ps.step && !getFoundIds().includes(secret.id)) {
            ps.step += 1;
            audioManager.playSfx(ps.step < 3 ? 'game-door' : 'collect-token');
            syncLatches();
            if (ps.step >= 3) {
              completeSecret(secret);
            }
          }
        });
      });

      syncLatches();
    }

    // --- 6. The Last Midnight Letter (Crack Wax Seal + Unroll Scroll) ---
    else {
      const waxUrl = assetLoader.getUrl(secret.props.waxEnvelope);
      const darkUrl = assetLoader.getUrl(secret.props.darkEnvelope);
      const scrollUrl = assetLoader.getUrl(secret.props.scroll);

      benchHost.innerHTML = `
        <div class="hs-puzzle-bench">
          <p class="font-serif text-gold" style="margin:0;">${escapeHtml(secret.instruction)}</p>
          <div class="hs-prop-row">
            <button type="button" class="hs-prop-btn" id="hsCrackWax">
              ${waxUrl ? `<img id="hsWaxImg" src="${waxUrl}" alt="Amplop bersegel lilin bulan sabit">` : ''}
              <span class="font-mono" id="hsWaxLbl" style="font-size:0.74rem;"></span>
            </button>

            <button type="button" class="hs-prop-btn" id="hsUnrollLetter">
              ${darkUrl ? `<img id="hsScrollImg" src="${darkUrl}" alt="Surat tengah malam">` : ''}
              <span class="font-mono" id="hsScrollLbl" style="font-size:0.74rem;"></span>
            </button>
          </div>
        </div>
      `;

      const waxBtn = benchHost.querySelector('#hsCrackWax');
      const waxImg = benchHost.querySelector('#hsWaxImg');
      const waxLbl = benchHost.querySelector('#hsWaxLbl');
      const scrollBtn = benchHost.querySelector('#hsUnrollLetter');
      const scrollImg = benchHost.querySelector('#hsScrollImg');
      const scrollLbl = benchHost.querySelector('#hsScrollLbl');

      const syncLetter = () => {
        const solved = getFoundIds().includes(secret.id);
        const stage = solved ? 2 : ps.stage;

        if (waxBtn) {
          waxBtn.classList.toggle('is-done', stage >= 1);
          waxBtn.disabled = stage >= 1;
        }
        if (waxImg) waxImg.style.transform = stage >= 1 ? 'scale(0.96) rotate(-4deg)' : 'none';
        if (waxLbl) waxLbl.textContent = stage >= 1 ? 'Segel Lilin Terbuka' : 'Pecahkan Segel Lilin';

        if (scrollBtn) {
          scrollBtn.classList.toggle('is-done', stage >= 2);
          scrollBtn.disabled = stage !== 1;
        }
        if (scrollImg && (stage >= 2 ? scrollUrl : darkUrl)) {
          const targetSrc = stage >= 2 ? scrollUrl : darkUrl;
          if (scrollImg.getAttribute('src') !== targetSrc) scrollImg.src = targetSrc;
        }
        if (scrollLbl) {
          scrollLbl.textContent = stage >= 2 ? 'Gulungan Terbentang' : stage === 1 ? 'Bentangkan Surat' : 'Buka segel lilin dulu';
        }
      };

      waxBtn?.addEventListener('click', () => {
        if (ps.stage === 0 && !getFoundIds().includes(secret.id)) {
          ps.stage = 1;
          audioManager.playSfx('ticket-tear');
          syncLetter();
        }
      });

      scrollBtn?.addEventListener('click', () => {
        if (ps.stage === 1 && !getFoundIds().includes(secret.id)) {
          ps.stage = 2;
          syncLetter();
          completeSecret(secret);
        }
      });

      syncLetter();
    }

    if (isFound) {
      renderRevealSheet(secret);
    }
  }

  // Mount the outer shell ONCE (zero full-page blink on interaction or tab switch)
  const foundIds = getFoundIds();
  rootEl.innerHTML = `
    <section class="special-page">
      <div class="mc-container mc-stack mc-stack--lg anim-fade-up">
        <div class="district-back-rail">
          <a href="#/map" class="mc-nav-link" data-sfx-nav>&larr; Kembali ke Peta Karnaval</a>
          <span class="font-mono text-gold" id="hsProgressCounter" style="font-size:var(--text-xs);">
            ${foundIds.length} / ${HIDDEN_SECRETS.length} RAHASIA TERUNGKAP
          </span>
        </div>

        <header class="hs-header">
          <h1 class="district-lead-title">Sudut Rahasia Karnaval</h1>
          <p class="mt-lead">
            Ada enam ruang tersembunyi di sekitar karnaval yang masing-masing punya cara unik buat dibuka.
          </p>
        </header>

        <div class="hs-index-grid" role="tablist" aria-label="Pilih sudut rahasia">
          ${HIDDEN_SECRETS.map((s) => {
            const iconUrl = assetLoader.getUrl(s.iconAssetId);
            const found = foundIds.includes(s.id);
            const selected = s.id === activeId;
            return `
              <button
                type="button"
                role="tab"
                aria-selected="${selected ? 'true' : 'false'}"
                class="hs-entry-btn ${selected ? 'is-active' : ''} ${found ? 'is-found' : ''}"
                style="--secret-accent:${s.accent};"
                data-hs-pick="${s.id}"
              >
                ${iconUrl ? `<img class="hs-entry-btn__icon" src="${iconUrl}" alt="">` : ''}
                <div>
                  <div class="hs-entry-btn__num">${found ? 'Terungkap' : `#${s.number}`}</div>
                  <div class="hs-entry-btn__title">${escapeHtml(s.title)}</div>
                  <div class="hs-entry-btn__loc">${escapeHtml(s.locationHint)}</div>
                </div>
              </button>
            `;
          }).join('')}
        </div>

        <section class="hs-chamber mc-stack mc-stack--lg" id="hsChamber" aria-live="polite"></section>
      </div>
    </section>
  `;

  rootEl.querySelectorAll('[data-sfx-nav]').forEach((a) => {
    a.addEventListener('click', () => audioManager.playSfx('ui-transition'));
  });

  rootEl.querySelectorAll('[data-hs-pick]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const nextId = btn.dataset.hsPick;
      if (nextId === activeId) return;
      activeId = nextId;
      audioManager.playSfx('ui-click');
      syncChromeStatus();
      mountChamber(getHiddenSecretById(activeId) || HIDDEN_SECRETS[0]);
    });
  });

  mountChamber(getHiddenSecretById(activeId) || HIDDEN_SECRETS[0]);
}
