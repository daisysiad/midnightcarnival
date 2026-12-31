/**
 * MIDNIGHT CARNIVAL - The Fortune Machines Hall & 14 Distinct Mechanical Interactions
 * Routes: `#/fortune/machines` (Hall) and `#/fortune/machines/:id` (Individual Machine)
 */

import { FORTUNE_MACHINES, getMachineById } from '../../data/fortunes/fortune-machines.js';
import { assetLoader } from '../core/asset-loader.js';
import { audioManager } from '../core/audio-manager.js';
import { router } from '../core/router.js';
import { visitorState } from '../core/state.js';
import { escapeHtml } from '../core/utils.js';

function pickResult(machine, lastHeadline = null) {
  let pool = machine.results;
  if (pool.length > 1 && lastHeadline) {
    pool = pool.filter((r) => r.headline !== lastHeadline);
  }
  return pool[Math.floor(Math.random() * pool.length)];
}

export function renderFortuneMachinesHall(rootEl) {
  if (!visitorState.hasVisitorName()) {
    router.navigate('/admission', { replace: true });
    return;
  }
  visitorState.markDistrictVisited('fortune-square');

  const interiorUrl = assetLoader.getUrl('scene_12_fortune_machines_interior');
  const machinesEmblemUrl = assetLoader.getUrl('prize_badge_03');
  const triedIds = new Set((visitorState.getState().fortune.machineResults || []).map((r) => r.machineId));

  rootEl.innerHTML = `
    <section class="fortune-page">
      <div class="mc-container mc-stack mc-stack--lg anim-fade-up">
        <div class="district-back-rail">
          <a href="#/district/fortune-square" class="mc-nav-link" data-sfx-back>&larr; Kembali ke Fortune Square</a>
        </div>

        <div class="alley-hero-grid">
          <div class="mc-scene-frame mc-scene-frame--fullbleed">
            <img src="${interiorUrl}" alt="Deretan mesin ramalan kuningan di The Fortune Machines" loading="eager">
          </div>
          <div class="mc-stack" style="gap:0.75rem;">
            <div class="hero-emblem-row">
              ${machinesEmblemUrl ? `<img class="hero-emblem-icon" src="${machinesEmblemUrl}" alt="Emblem bola kristal The Fortune Machines">` : ''}
              <h1 class="district-lead-title">The Fortune Machines</h1>
            </div>
            <p class="district-voice-quote">
              Ada 14 mesin ramalan berbeda di sini, dari tarik tuas sampai buka pintu mini. Pilih satu mesin dan coba mainin mekanismenya.
            </p>
            <p class="alley-progress-line">${triedIds.size} / ${FORTUNE_MACHINES.length} MESIN DICOBA</p>
          </div>
        </div>

        <div class="alley-booth-list">
          ${FORTUNE_MACHINES.map((m) => {
            const iconUrl = assetLoader.getUrl(m.iconAssetId);
            const tried = triedIds.has(m.id);
            return `
              <a href="#/fortune/machines/${escapeHtml(m.id)}" class="alley-booth-row" style="--wing-accent:${m.accent};" data-machine-link>
                ${iconUrl ? `<img class="alley-booth-row__icon" src="${iconUrl}" alt="" loading="lazy">` : '<span>✦</span>'}
                <div>
                  <div class="alley-booth-row__num">#${escapeHtml(m.number)}</div>
                  <div class="alley-booth-row__name">${escapeHtml(m.title)}</div>
                  <div class="alley-booth-row__hook">${escapeHtml(m.subtitleId)}</div>
                </div>
                <div class="alley-booth-row__status">
                  ${tried ? '<span class="text-turquoise">&#10003; Dicoba</span>' : 'Buka &rarr;'}
                </div>
              </a>
            `;
          }).join('')}
        </div>
      </div>
    </section>
  `;

  rootEl.querySelectorAll('[data-sfx-back], [data-machine-link]').forEach((a) => {
    a.addEventListener('click', () => audioManager.playSfx('ui-transition'));
  });
}

export function renderSingleFortuneMachine(rootEl, machineId) {
  if (!visitorState.hasVisitorName()) {
    router.navigate('/admission', { replace: true });
    return;
  }

  const machine = getMachineById(machineId);
  if (!machine) {
    router.navigate('/fortune/machines', { replace: true });
    return;
  }

  visitorState.markDistrictVisited('fortune-square');

  const visitorName = visitorState.getVisitorName();
  const iconUrl = assetLoader.getUrl(machine.iconAssetId);
  const idx = FORTUNE_MACHINES.findIndex((m) => m.id === machine.id);
  const nextMachine = FORTUNE_MACHINES[(idx + 1) % FORTUNE_MACHINES.length];

  const timers = new Set();
  const addTimeout = (fn, ms) => {
    const id = window.setTimeout(() => {
      timers.delete(id);
      fn();
    }, ms);
    timers.add(id);
    return id;
  };
  const addInterval = (fn, ms) => {
    const id = window.setInterval(fn, ms);
    timers.add(id);
    return id;
  };
  const clearAllTimers = () => {
    timers.forEach((id) => {
      window.clearTimeout(id);
      window.clearInterval(id);
    });
    timers.clear();
  };

  let lastHeadline = null;
  let busy = false;

  rootEl.innerHTML = `
    <section class="fortune-page" style="--machine-accent:${machine.accent};">
      <div class="mc-container mc-stack anim-fade-up">
        <div class="district-back-rail">
          <a href="#/fortune/machines" class="mc-nav-link" data-sfx-back>&larr; Kembali ke 14 Mesin Ramalan</a>
          <span class="font-mono text-gold" style="font-size:var(--text-xs);">MESIN #${escapeHtml(machine.number)} / 14</span>
        </div>

        <div class="machine-theater">
          <header class="machine-theater__head">
            ${iconUrl ? `<img class="machine-theater__icon" src="${iconUrl}" alt="">` : ''}
            <div>
              <h1 class="arcade-marquee__title">${escapeHtml(machine.title)}</h1>
              <p class="arcade-marquee__tagline">${escapeHtml(machine.subtitleId)}</p>
            </div>
          </header>

          <div class="machine-theater__stage" id="machineStage"></div>
          <div class="machine-theater__result" id="machineResult" hidden></div>

          <footer class="machine-theater__foot">
            <a href="#/fortune/machines/${escapeHtml(nextMachine.id)}" class="mc-nav-link" data-sfx-next>
              Mesin Berikutnya: ${escapeHtml(nextMachine.title)} &rarr;
            </a>
          </footer>
        </div>
      </div>
    </section>
  `;

  const stageEl = rootEl.querySelector('#machineStage');
  const resultEl = rootEl.querySelector('#machineResult');

  function showResult(rawRes) {
    busy = false;
    lastHeadline = rawRes.headline;
    const headline = rawRes.headline.replace(/\{name\}/g, visitorName);
    const body = rawRes.body.replace(/\{name\}/g, visitorName);

    visitorState.recordMachineResult({
      machineId: machine.id,
      machineTitle: machine.title,
      subtitleId: machine.subtitleId || '',
      headline,
      body,
      createdAt: new Date().toISOString(),
    });

    resultEl.hidden = false;
    resultEl.innerHTML = `
      <div class="machine-ticket-out anim-fade-up">
        ${
          rawRes.swatch
            ? `<div style="width:76px; height:76px; margin:0.25rem auto 0.75rem; border-radius:50%; background:${rawRes.swatch}; border:3px solid #FAF2E3; box-shadow:0 0 24px ${rawRes.swatch};"></div>`
            : ''
        }
        <h2 class="font-display text-butter" style="font-size:clamp(1.25rem, 2.5vw, 1.8rem);">
          ${escapeHtml(headline)}
        </h2>
        <p id="machineResultBody" class="mc-prose" style="margin:0.55rem auto 0; color:var(--color-ivory);">
          ${machine.interaction === 'typewriter' ? '' : escapeHtml(body)}
        </p>
        <div class="mc-cluster" style="justify-content:center; margin-top:var(--space-4);">
          <button type="button" class="mc-btn mc-btn--gold" id="btnMachineAgain">Coba Lagi</button>
          <a href="#/fortune/machines" class="mc-btn mc-btn--ghost">Pilih Mesin Lain</a>
        </div>
      </div>
    `;

    if (machine.interaction === 'typewriter') {
      const target = resultEl.querySelector('#machineResultBody');
      let pos = 0;
      const tid = addInterval(() => {
        pos += 2;
        target.textContent = body.slice(0, pos);
        if (pos >= body.length) {
          window.clearInterval(tid);
          timers.delete(tid);
        }
      }, 24);
    }

    resultEl.querySelector('#btnMachineAgain')?.addEventListener('click', () => {
      audioManager.playSfx('ui-click');
      mountInteraction();
    });
  }

  function mountInteraction() {
    clearAllTimers();
    busy = false;
    resultEl.hidden = true;
    resultEl.innerHTML = '';

    const type = machine.interaction;

    if (type === 'lever') {
      // 01. Your 2027 Energy - Brass Lever Pull + Energy Gauge
      stageEl.innerHTML = `
        <div class="fm-widget">
          <div class="fm-energy-meter"><div class="fm-energy-fill" id="fmEnergyFill"></div></div>
          <button type="button" class="fm-lever-btn" id="fmLeverBtn">
            <img src="${assetLoader.getUrl('26_mechanical_controls_01')}" alt="Tuas kuningan" style="height:104px; object-fit:contain;">
            <span class="mc-btn mc-btn--gold">Tarik Tuas Energi</span>
          </button>
        </div>
      `;
      stageEl.querySelector('#fmLeverBtn')?.addEventListener('click', () => {
        if (busy) return;
        busy = true;
        audioManager.playSfx('machine-lever');
        const btnImg = stageEl.querySelector('#fmLeverBtn img');
        const pulled = assetLoader.getUrl('26_mechanical_controls_02');
        if (pulled && btnImg) btnImg.src = pulled;
        stageEl.querySelector('#fmEnergyFill').style.width = '100%';
        addTimeout(() => {
          audioManager.playSfx('machine-bell');
          showResult(pickResult(machine, lastHeadline));
        }, 720);
      });
    } else if (type === 'telegraph') {
      // 02. Unexpected Good News - Telegraph Strip Printer
      stageEl.innerHTML = `
        <div class="fm-widget">
          <div class="fm-tape-slot">
            <div class="fm-paper-strip" id="fmTape">SIAP MENCETAK TELEGRAM 2027…</div>
          </div>
          <button type="button" class="mc-btn mc-btn--gold" id="fmTeleBtn">Tekan Kunci Telegraf</button>
        </div>
      `;
      stageEl.querySelector('#fmTeleBtn')?.addEventListener('click', () => {
        if (busy) return;
        busy = true;
        audioManager.playSfx('machine-spin');
        const tape = stageEl.querySelector('#fmTape');
        tape.textContent = '· − · · MENERIMA SINYAL KABAR BAIK · · − ·';
        tape.classList.add('is-printing');
        addTimeout(() => {
          audioManager.playSfx('ticket-print');
          showResult(pickResult(machine, lastHeadline));
        }, 780);
      });
    } else if (type === 'reels') {
      // 03. Lucky Word - 3 Mechanical Word Reels
      const sampleWords = ['TEDUH', 'MEKAR', 'LENTUR', 'BERANI', 'JERNIH', 'HANGAT', 'RINGAN'];
      stageEl.innerHTML = `
        <div class="fm-widget">
          <div class="fm-reels-row">
            <div class="fm-reel" id="reel0">✦</div>
            <div class="fm-reel" id="reel1">2027</div>
            <div class="fm-reel" id="reel2">✦</div>
          </div>
          <button type="button" class="mc-btn mc-btn--gold" id="fmReelBtn">Putar Roda Kata</button>
        </div>
      `;
      stageEl.querySelector('#fmReelBtn')?.addEventListener('click', () => {
        if (busy) return;
        busy = true;
        const picked = pickResult(machine, lastHeadline);
        let ticks = 0;
        const tid = addInterval(() => {
          ticks += 1;
          audioManager.playSfx('game-wheel-tick', { minIntervalMs: 55 });
          const r0 = stageEl.querySelector('#reel0');
          const r1 = stageEl.querySelector('#reel1');
          const r2 = stageEl.querySelector('#reel2');
          if (ticks < 8) r0.textContent = ['✦', '☽', '★', '❖'][ticks % 4];
          if (ticks < 12) r1.textContent = sampleWords[ticks % sampleWords.length];
          if (ticks < 15) r2.textContent = ['✦', '☀', '★', '◈'][ticks % 4];
          if (ticks >= 15) {
            window.clearInterval(tid);
            timers.delete(tid);
            r0.textContent = '★';
            r1.textContent = picked.headline;
            r2.textContent = '★';
            audioManager.playSfx('machine-bell');
            showResult(picked);
          }
        }, 70);
      });
    } else if (type === 'dial') {
      // 04. January Forecast - Rotating Brass Calendar Dial
      stageEl.innerHTML = `
        <div class="fm-widget">
          <div class="fm-dial-disc" id="fmDialDisc">
            <img src="${assetLoader.getUrl('26_mechanical_controls_09')}" alt="Cakram kuningan" style="width:136px; height:136px; object-fit:contain;">
          </div>
          <button type="button" class="mc-btn mc-btn--gold" id="fmDialBtn">Putar Cakram Januari</button>
        </div>
      `;
      stageEl.querySelector('#fmDialBtn')?.addEventListener('click', () => {
        if (busy) return;
        busy = true;
        audioManager.playSfx('machine-spin');
        const deg = 420 + Math.floor(Math.random() * 300);
        stageEl.querySelector('#fmDialDisc').style.transform = `rotate(${deg}deg)`;
        addTimeout(() => {
          audioManager.playSfx('machine-bell');
          showResult(pickResult(machine, lastHeadline));
        }, 820);
      });
    } else if (type === 'gacha') {
      // 05. Love Forecast - Rose Capsule Gacha
      stageEl.innerHTML = `
        <div class="fm-widget">
          <div class="fm-gacha-box">
            <img id="fmCrankImg" src="${assetLoader.getUrl('27_control_panels_09')}" alt="Mesin gacha" style="height:98px; object-fit:contain; transition:transform 700ms ease;">
            <div class="fm-capsule" id="fmCapsule">♡</div>
          </div>
          <button type="button" class="mc-btn mc-btn--gold" id="fmGachaBtn">Putar Gacha</button>
        </div>
      `;
      stageEl.querySelector('#fmGachaBtn')?.addEventListener('click', () => {
        if (busy) return;
        busy = true;
        audioManager.playSfx('machine-lever');
        stageEl.querySelector('#fmCrankImg').style.transform = 'rotate(360deg)';
        addTimeout(() => {
          stageEl.querySelector('#fmCapsule').classList.add('is-dropped');
          audioManager.playSfx('game-pop');
        }, 420);
        addTimeout(() => {
          audioManager.playSfx('oracle-reveal');
          showResult(pickResult(machine, lastHeadline));
        }, 850);
      });
    } else if (type === 'switches') {
      // 06. Career & Ambition - 3 Brass Toggle Switches
      const toggled = [false, false, false];
      const labels = ['Fokus', 'Ritme', 'Keberanian'];
      stageEl.innerHTML = `
        <div class="fm-widget">
          <p style="font-size:var(--text-sm); color:var(--color-butter);">Nyalakan ketiga sakelar kuningan untuk menyetel kompasmu:</p>
          <div class="mc-cluster" style="justify-content:center;">
            ${labels
              .map(
                (lbl, i) => `
                  <button type="button" class="puzzle-choice-btn" data-sw="${i}" style="min-width:110px;">
                    <img src="${assetLoader.getUrl('26_mechanical_controls_04')}" alt="" style="height:64px; object-fit:contain;">
                    <strong style="font-size:var(--text-xs);">${lbl}</strong>
                  </button>
                `
              )
              .join('')}
          </div>
        </div>
      `;
      stageEl.querySelectorAll('[data-sw]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const i = Number(btn.dataset.sw);
          if (busy || toggled[i]) return;
          toggled[i] = true;
          btn.classList.add('is-correct');
          audioManager.playSfx('ui-toggle');
          if (toggled.every(Boolean)) {
            busy = true;
            addTimeout(() => {
              audioManager.playSfx('machine-bell');
              showResult(pickResult(machine, lastHeadline));
            }, 420);
          }
        });
      });
    } else if (type === 'prism') {
      // 07. Lucky Color - Glowing Carnival Bulb Prism
      const bulbIds = ['26_colored_lights_01', '26_colored_lights_02', '26_colored_lights_03', '26_colored_lights_04'];
      stageEl.innerHTML = `
        <div class="fm-widget">
          <div class="mc-cluster" style="justify-content:center;" id="fmBulbs">
            ${bulbIds.map((id, i) => `<img data-bulb="${i}" src="${assetLoader.getUrl(id)}" alt="" style="height:78px; opacity:0.35; transition:opacity 180ms, transform 180ms;">`).join('')}
          </div>
          <button type="button" class="mc-btn mc-btn--gold" id="fmPrismBtn">Nyalakan Prisma Warna</button>
        </div>
      `;
      stageEl.querySelector('#fmPrismBtn')?.addEventListener('click', () => {
        if (busy) return;
        busy = true;
        const bulbs = [...stageEl.querySelectorAll('[data-bulb]')];
        bulbs.forEach((b, i) => {
          addTimeout(() => {
            b.style.opacity = '1';
            b.style.transform = 'scale(1.12)';
            audioManager.playSfx('celestial-star', { minIntervalMs: 40 });
          }, i * 160);
        });
        addTimeout(() => showResult(pickResult(machine, lastHeadline)), 760);
      });
    } else if (type === 'waxseal') {
      // 08. Secret Message - Wax Seal Opener
      stageEl.innerHTML = `
        <div class="fm-widget">
          <button type="button" class="fm-wax-btn" id="fmWaxBtn" aria-label="Pecahkan segel lilin">
            <img src="${assetLoader.getUrl('orn_wax_envelope')}" alt="Amplop bersegel lilin" style="height:132px; object-fit:contain;">
            <span class="mc-btn mc-btn--velvet">Pecahkan Segel Lilin</span>
          </button>
        </div>
      `;
      stageEl.querySelector('#fmWaxBtn')?.addEventListener('click', () => {
        if (busy) return;
        busy = true;
        audioManager.playSfx('secret-unlock');
        stageEl.querySelector('#fmWaxBtn img').style.transform = 'scale(1.08) rotate(-3deg)';
        addTimeout(() => showResult(pickResult(machine, lastHeadline)), 420);
      });
    } else if (type === 'typewriter') {
      // 09. Letter from 2027 - Midnight Typewriter
      stageEl.innerHTML = `
        <div class="fm-widget">
          <img src="${assetLoader.getUrl('orn_tied_scroll')}" alt="Gulungan surat 2027" style="height:108px; object-fit:contain;">
          <p style="font-size:var(--text-sm); color:var(--color-butter);">Sepucuk surat singkat ditujukan untuk ${escapeHtml(visitorName)}.</p>
          <button type="button" class="mc-btn mc-btn--gold" id="fmTypeBtn">Mulai Ketik Surat</button>
        </div>
      `;
      stageEl.querySelector('#fmTypeBtn')?.addEventListener('click', () => {
        if (busy) return;
        busy = true;
        audioManager.playSfx('ticket-print');
        showResult(pickResult(machine, lastHeadline));
      });
    } else if (type === 'constellation-wheel') {
      // 10. Cosmic Animal - Spinning Constellation Disc
      stageEl.innerHTML = `
        <div class="fm-widget">
          <div class="fm-dial-disc" id="fmAnimalDisc">
            <img src="${assetLoader.getUrl('constellation_03_celestial_swan')}" alt="Roda rasi satwa" style="width:148px; height:148px; object-fit:contain;">
          </div>
          <button type="button" class="mc-btn mc-btn--gold" id="fmAnimalBtn">Putar Roda Satwa Langit</button>
        </div>
      `;
      stageEl.querySelector('#fmAnimalBtn')?.addEventListener('click', () => {
        if (busy) return;
        busy = true;
        audioManager.playSfx('celestial-constellation');
        stageEl.querySelector('#fmAnimalDisc').style.transform = `rotate(${540 + Math.floor(Math.random() * 240)}deg)`;
        addTimeout(() => showResult(pickResult(machine, lastHeadline)), 820);
      });
    } else if (type === 'hold-charge') {
      // 11. Wish Oracle - Press & Hold Crystal Bell
      stageEl.innerHTML = `
        <div class="fm-widget">
          <p style="font-size:var(--text-sm); color:var(--color-butter);">Tahan bola kristal (atau ketuk) untuk mengisi cahaya:</p>
          <button type="button" class="fm-crystal-btn" id="fmCrystalBtn">
            <img src="${assetLoader.getUrl('orn_crystal_ball')}" alt="Bola kristal Wish Oracle" style="height:124px; object-fit:contain;">
            <span class="font-mono text-gold" id="fmChargeLbl">0%</span>
          </button>
        </div>
      `;
      const btn = stageEl.querySelector('#fmCrystalBtn');
      const lbl = stageEl.querySelector('#fmChargeLbl');
      let charge = 0;
      let chargeTimer = null;

      const startCharge = () => {
        if (busy) return;
        audioManager.playSfx('celestial-shooting-star');
        chargeTimer = addInterval(() => {
          charge = Math.min(100, charge + 10);
          lbl.textContent = `${charge}%`;
          btn.style.filter = `drop-shadow(0 0 ${Math.round(charge * 0.3)}px rgba(85,169,164,0.95))`;
          if (charge >= 100) {
            window.clearInterval(chargeTimer);
            timers.delete(chargeTimer);
            busy = true;
            audioManager.playSfx('oracle-reveal');
            showResult(pickResult(machine, lastHeadline));
          }
        }, 65);
      };
      const stopCharge = () => {
        if (chargeTimer && charge < 100) {
          window.clearInterval(chargeTimer);
          timers.delete(chargeTimer);
          chargeTimer = null;
          // Allow quick tap accessibility fallback if user taps briefly
          if (charge >= 10 && !busy) {
            busy = true;
            lbl.textContent = '100%';
            audioManager.playSfx('oracle-reveal');
            addTimeout(() => showResult(pickResult(machine, lastHeadline)), 320);
          }
        }
      };
      btn.addEventListener('pointerdown', startCharge);
      btn.addEventListener('pointerup', stopCharge);
      btn.addEventListener('pointerleave', stopCharge);
    } else if (type === 'curtain') {
      // 12. Unexpected Plot Twist - Velvet Stage Curtains
      stageEl.innerHTML = `
        <div class="fm-widget">
          <div class="fm-curtain-box" id="fmCurtainBox">
            <div class="fm-curtain fm-curtain--left"></div>
            <div class="fm-curtain fm-curtain--right"></div>
            <span class="font-display text-butter">BABAK 2027</span>
          </div>
          <button type="button" class="mc-btn mc-btn--velvet" id="fmCurtainBtn">Buka Tirai Kejutan</button>
        </div>
      `;
      stageEl.querySelector('#fmCurtainBtn')?.addEventListener('click', () => {
        if (busy) return;
        busy = true;
        audioManager.playSfx('game-door');
        stageEl.querySelector('#fmCurtainBox').classList.add('is-open');
        addTimeout(() => {
          audioManager.playSfx('game-bell');
          showResult(pickResult(machine, lastHeadline));
        }, 620);
      });
    } else if (type === 'tokens') {
      // 13. New Year Archetype - 3 Symbolic Brass Tokens
      const tokens = [
        { label: 'Koin Bintang', id: 'prize_token_01' },
        { label: 'Koin Bulan', id: 'prize_token_02' },
        { label: 'Koin Lonceng', id: 'prize_token_06' },
      ];
      stageEl.innerHTML = `
        <div class="fm-widget">
          <p style="font-size:var(--text-sm); color:var(--color-butter);">Pilih satu koin kuningan yang paling menarik matamu:</p>
          <div class="mc-cluster" style="justify-content:center;">
            ${tokens
              .map(
                (t, i) => `
                  <button type="button" class="puzzle-choice-btn" data-tok="${i}" style="min-width:118px;">
                    <img src="${assetLoader.getUrl(t.id)}" alt="${t.label}" style="width:74px; height:74px;">
                    <strong style="font-size:var(--text-xs);">${t.label}</strong>
                  </button>
                `
              )
              .join('')}
          </div>
        </div>
      `;
      stageEl.querySelectorAll('[data-tok]').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (busy) return;
          busy = true;
          btn.classList.add('is-correct');
          audioManager.playSfx('collect-token');
          addTimeout(() => {
            audioManager.playSfx('machine-bell');
            showResult(pickResult(machine, lastHeadline));
          }, 420);
        });
      });
    } else if (type === 'doors') {
      // 14. Door You Should Open - 3 Illustrated Miniature Doors
      const doors = [
        { label: 'Pintu Anggur', id: '24_miniature_doors_01' },
        { label: 'Pintu Malam', id: '24_miniature_doors_02' },
        { label: 'Pintu Pirus', id: '24_miniature_doors_03' },
      ];
      const openGold = assetLoader.getUrl('24_miniature_doors_07');
      stageEl.innerHTML = `
        <div class="fm-widget">
          <p style="font-size:var(--text-sm); color:var(--color-butter);">Ketuk pintu mana yang ingin kamu buka di 2027:</p>
          <div class="mc-cluster" style="justify-content:center;">
            ${doors
              .map(
                (d, i) => `
                  <button type="button" class="puzzle-choice-btn" data-fdoor="${i}" style="min-width:124px;">
                    <img src="${assetLoader.getUrl(d.id)}" alt="${d.label}" style="width:84px; height:114px;">
                    <strong style="font-size:var(--text-xs);">${d.label}</strong>
                  </button>
                `
              )
              .join('')}
          </div>
        </div>
      `;
      stageEl.querySelectorAll('[data-fdoor]').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (busy) return;
          busy = true;
          btn.classList.add('is-correct');
          btn.querySelector('img').src = openGold;
          audioManager.playSfx('game-door');
          addTimeout(() => {
            audioManager.playSfx('oracle-reveal');
            showResult(pickResult(machine, lastHeadline));
          }, 480);
        });
      });
    }
  }

  rootEl.querySelectorAll('[data-sfx-back], [data-sfx-next]').forEach((a) => {
    a.addEventListener('click', () => audioManager.playSfx('ui-transition'));
  });

  mountInteraction();
  return () => clearAllTimers();
}
