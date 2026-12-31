/**
 * MIDNIGHT CARNIVAL - Celestial Hill Hub & All 10 Observatory Experiences
 * Routes:
 *   #/district/celestial-hill     -> Observatory Hub
 *   #/celestial/:wing             -> All 10 experiences:
 *     finder | random | personal | number | hidden-constellation |
 *     constellations | archive | cosmic-message | planetarium | shooting-star
 */

import { CARNIVAL_CONSTELLATIONS, getConstellationById } from '../../data/stars/constellations.js';
import { getStarByNumber, STARS_365 } from '../../data/stars/stars-365.js';
import { mountHiddenConstellationExperience } from '../celestial/hidden-constellation.js';
import { mountPlanetariumExperience } from '../celestial/planetarium.js';
import { mountShootingStarWishExperience } from '../celestial/shooting-star-wish.js';
import {
  bindStarCertificateButton,
  buildStarSpecimenMarkup,
  openStarDiscoveryModal,
} from '../celestial/star-card-modal.js';
import {
  composeCosmicMessage,
  computePersonalStar,
  dayOfYearFromMonthDay,
  getAllClassifications,
  getCalendarLabelForNumber,
  getConstellationProgress,
  pickRandomStar,
  searchStars,
} from '../celestial/star-engine.js';
import { assetLoader } from '../core/asset-loader.js';
import { audioManager } from '../core/audio-manager.js';
import { router } from '../core/router.js';
import { visitorState } from '../core/state.js';
import { escapeHtml } from '../core/utils.js';

const OBSERVATORY_WINGS = [
  {
    group: '365 Star Archive',
    items: [
      { id: 'finder', title: 'Star Finder', sub: 'Cari 365 bintang dari nama, warna, golongan, atau rasi' },
      { id: 'random', title: 'Random Discovery', sub: 'Putar teleskop buat nemuin bintang secara acak' },
      { id: 'personal', title: 'Personal Discovery', sub: 'Cocokkan namamu dan suasana malam jadi satu bintang' },
      { id: 'number', title: 'Choose Your Number', sub: 'Pilih angka 001–365 atau ubah tanggal jadi nomor bintang' },
      { id: 'archive', title: 'Star Archive', sub: 'Daftar lengkap 001–365 beserta status koleksimu' },
      { id: 'cosmic-message', title: 'Cosmic Message', sub: 'Buka satu pesan acak dari bintang yang kamu kumpulin' },
    ],
  },
  {
    group: 'Constellations & Sky Wishes',
    items: [
      { id: 'constellations', title: 'Constellation Room', sub: 'Lihat 8 rasi fiksi dan daftar bintang di dalamnya' },
      { id: 'hidden-constellation', title: 'Hidden Constellation', sub: 'Sambungkan titik bintang buat ngebuka pola rasi' },
      { id: 'shooting-star', title: 'Shooting Star Wish', sub: 'Tulis harapan singkat dan lepasin bersama bintang jatuh' },
    ],
  },
  {
    group: 'Planetarium',
    isScience: true,
    items: [
      { id: 'planetarium', title: 'Planetarium', sub: 'Tata Surya, Fase Bulan, Rasi Nyata, Gerhana, dan Hujan Meteor' },
    ],
  },
];

export function renderCelestialHillHub(rootEl) {
  if (!visitorState.hasVisitorName()) {
    router.navigate('/admission', { replace: true });
    return;
  }

  visitorState.markDistrictVisited('celestial-hill');

  const visitorName = visitorState.getVisitorName();
  const state = visitorState.getState();
  const discoveredStars = state.celestial.discoveredStars || [];
  const discoveredConsts = state.celestial.discoveredConstellations || [];
  const extUrl = assetLoader.getUrl('scene_15_celestial_hill_building');
  const masterStarUrl = assetLoader.getUrl('star_365th_master');

  rootEl.innerHTML = `
    <section class="celestial-page">
      <div class="mc-container mc-stack mc-stack--lg anim-fade-up">
        <div class="district-back-rail">
          <a href="#/map" class="mc-nav-link" data-sfx-nav>&larr; Kembali ke Peta Karnaval</a>
        </div>

        <div class="celestial-hero-grid">
          <div class="mc-scene-frame mc-scene-frame--fullbleed">
            <img src="${extUrl}" alt="Observatorium Celestial Hill di puncak bukit" loading="eager">
          </div>
          <div class="celestial-hero-copy mc-stack">
            <div style="display:flex; align-items:center; gap:var(--space-4);">
              ${masterStarUrl ? `<img class="celestial-master-emblem" src="${masterStarUrl}" alt="Ilustrasi The 365th Star">` : ''}
              <h1 class="district-lead-title">Celestial Hill</h1>
            </div>
            <p class="district-voice-quote">
              Ada 365 bintang koleksi dan 8 rasi di sini buat kamu eksplor,
              <strong class="text-butter">${escapeHtml(visitorName)}</strong>. Di bawah juga ada Planetarium buat bahas Tata Surya dan langit nyata.
            </p>
            <div class="mc-cluster">
              <a href="#/celestial/random" class="mc-btn mc-btn--gold" data-sfx-nav>Penemuan Acak</a>
              <a href="#/celestial/personal" class="mc-btn mc-btn--turquoise" data-sfx-nav>Bintang Personal</a>
              <button type="button" class="mc-btn mc-btn--ghost" id="btnPeek365">The 365th Star</button>
            </div>
          </div>
        </div>

        <!-- Editorial Observatory Directory (All 10 Experiences) -->
        <div class="celestial-wings-stack mc-stack mc-stack--lg">
          ${OBSERVATORY_WINGS.map(
            (group) => `
              <section class="celestial-wing-section ${group.isScience ? 'celestial-wing-section--science' : ''}">
                <div class="celestial-wing-section__head">
                  <h2 class="font-display ${group.isScience ? 'text-turquoise' : 'text-butter'}" style="font-size:var(--text-lg);">
                    ${escapeHtml(group.group)}
                  </h2>
                </div>
                <div class="celestial-wing-ledger">
                  ${group.items
                    .map(
                      (w) => `
                        <a href="#/celestial/${w.id}" class="celestial-wing-link" data-sfx-nav>
                          <div class="celestial-wing-link__title">${escapeHtml(w.title)}</div>
                          <span class="celestial-wing-link__arrow" aria-hidden="true">&rarr;</span>
                        </a>
                      `
                    )
                    .join('')}
                </div>
              </section>
            `
          ).join('')}
        </div>
      </div>
    </section>
  `;

  rootEl.querySelectorAll('[data-sfx-nav]').forEach((a) => {
    a.addEventListener('click', () => audioManager.playSfx('ui-transition'));
  });

  rootEl.querySelector('#btnPeek365')?.addEventListener('click', () => {
    const star365 = getStarByNumber(365);
    openStarDiscoveryModal(star365, {
      onAfterDiscover: () => {
        const counter = rootEl.querySelector('.district-back-rail .font-mono');
        if (counter) {
          const st = visitorState.getState().celestial;
          counter.textContent = `${st.discoveredStars.length} / 365 BINTANG · ${st.discoveredConstellations.length} / 8 RASI`;
        }
      },
    });
  });
}

export function renderCelestialWingPage(rootEl, wingId) {
  if (!visitorState.hasVisitorName()) {
    router.navigate('/admission', { replace: true });
    return;
  }

  visitorState.markDistrictVisited('celestial-hill');

  const validWings = new Set([
    'finder', 'random', 'personal', 'number', 'hidden-constellation',
    'constellations', 'archive', 'cosmic-message', 'planetarium', 'shooting-star',
  ]);
  if (!validWings.has(wingId)) {
    router.navigate('/district/celestial-hill', { replace: true });
    return;
  }

  const st = visitorState.getState().celestial;

  rootEl.innerHTML = `
    <section class="celestial-page">
      <div class="mc-container mc-stack mc-stack--lg anim-fade-up">
        <div class="district-back-rail">
          <a href="#/district/celestial-hill" class="mc-nav-link" data-sfx-back>&larr; Kembali ke Celestial Hill</a>
          <span class="font-mono text-gold" id="celestialWingCounter" style="font-size:var(--text-xs);">
            ${st.discoveredStars.length} / 365 BINTANG
          </span>
        </div>

        <nav class="celestial-quick-rail" aria-label="Pindah ruang Celestial Hill">
          ${[
            ['finder', 'Star Finder'],
            ['random', 'Random'],
            ['personal', 'Personal'],
            ['number', 'Number 1–365'],
            ['constellations', 'Constellations'],
            ['hidden-constellation', 'Hidden'],
            ['archive', 'Archive 365'],
            ['cosmic-message', 'Cosmic Msg'],
            ['planetarium', 'Planetarium'],
            ['shooting-star', 'Shooting Star'],
          ]
            .map(
              ([id, lbl]) => `
                <a href="#/celestial/${id}" class="alley-filter-tab ${id === wingId ? 'is-active' : ''}" data-sfx-tab>
                  ${escapeHtml(lbl)}
                </a>
              `
            )
            .join('')}
        </nav>

        <div id="celestialWingHost"></div>
      </div>
    </section>
  `;

  rootEl.querySelectorAll('[data-sfx-back], [data-sfx-tab]').forEach((a) => {
    a.addEventListener('click', () => audioManager.playSfx('ui-click'));
  });

  const hostEl = rootEl.querySelector('#celestialWingHost');
  const refreshCounter = () => {
    const el = rootEl.querySelector('#celestialWingCounter');
    if (!el) return;
    const cur = visitorState.getState().celestial;
    el.textContent = `${cur.discoveredStars.length} / 365 BINTANG`;
  };

  if (wingId === 'hidden-constellation') return mountHiddenConstellationExperience(hostEl, refreshCounter);
  if (wingId === 'planetarium') return mountPlanetariumExperience(hostEl);
  if (wingId === 'shooting-star') return mountShootingStarWishExperience(hostEl);
  if (wingId === 'finder') return mountStarFinder(hostEl, refreshCounter);
  if (wingId === 'random') return mountRandomDiscovery(hostEl, refreshCounter);
  if (wingId === 'personal') return mountPersonalDiscovery(hostEl, refreshCounter);
  if (wingId === 'number') return mountChooseYourNumber(hostEl, refreshCounter);
  if (wingId === 'constellations') return mountConstellationRoom(hostEl, refreshCounter);
  if (wingId === 'archive') return mountStarArchive(hostEl, refreshCounter);
  if (wingId === 'cosmic-message') return mountCosmicMessage(hostEl, refreshCounter);
}

/* --- 1. Star Finder --- */
function mountStarFinder(hostEl, refreshCounter) {
  let query = '';
  let constellationId = 'all';
  let classification = 'all';
  const classifications = getAllClassifications();

  hostEl.innerHTML = `
    <div class="mc-stack mc-stack--lg">
      <div class="celestial-wing-head">
        <div>
          <h1 class="district-lead-title">Star Finder</h1>
          <p class="district-voice-quote" style="margin-top:0.35rem;">
            Telusuri 365 bintang koleksi observatorium berdasarkan nomor (001–365), nama, kata kunci pesan, rasi, atau golongannya.
          </p>
        </div>
      </div>

      <div class="finder-controls">
        <input type="search" id="sfQuery" class="mc-input" placeholder="Cari nama bintang, nomor (mis. 027 atau 365), warna, atau pesan…">
        <select id="sfConst" class="mc-input" aria-label="Filter Rasi">
          <option value="all">Semua 8 Rasi</option>
          ${CARNIVAL_CONSTELLATIONS.map((c) => `<option value="${c.id}">${escapeHtml(c.code)}. ${escapeHtml(c.title)}</option>`).join('')}
        </select>
        <select id="sfClass" class="mc-input" aria-label="Filter Klasifikasi">
          <option value="all">Semua Klasifikasi</option>
          ${classifications.map((cl) => `<option value="${escapeHtml(cl)}">${escapeHtml(cl)}</option>`).join('')}
        </select>
      </div>

      <div class="font-mono text-gold" id="sfCount" style="font-size:var(--text-xs);"></div>
      <div class="star-result-grid" id="sfGrid"></div>
    </div>
  `;

  const gridEl = hostEl.querySelector('#sfGrid');
  const countEl = hostEl.querySelector('#sfCount');

  function renderResults() {
    const discoveredSet = new Set(visitorState.getState().celestial.discoveredStars);
    const matches = searchStars({ query, constellationId, classification, discoveredSet });
    const shown = matches.slice(0, 60);
    countEl.textContent = `MENAMPILKAN ${shown.length} DARI ${matches.length} BINTANG YANG COCOK`;

    if (shown.length === 0) {
      gridEl.innerHTML = `<p class="district-voice-quote">Tidak ada bintang yang cocok dengan kata kunci tersebut. Coba nomor 001–365 atau hapus filter.</p>`;
      return;
    }

    gridEl.innerHTML = shown
      .map((s) => {
        const found = discoveredSet.has(s.id);
        return `
          <button type="button" class="star-ledger-item ${found ? 'is-discovered' : ''}" data-open-star="${s.id}">
            <span class="star-ledger-item__id font-mono">#${s.id}</span>
            <div style="text-align:left;">
              <div class="star-ledger-item__name">${escapeHtml(s.name)}</div>
              <div class="star-ledger-item__meta">
                <i class="star-color-dot" style="background:${s.colorHex};"></i>
                ${escapeHtml(s.constellationTitle)} · ${escapeHtml(s.classification)}
              </div>
            </div>
            <span class="star-ledger-item__state">${found ? '✦ Tercatat' : 'Buka'}</span>
          </button>
        `;
      })
      .join('');

    gridEl.querySelectorAll('[data-open-star]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const star = getStarByNumber(Number(btn.dataset.openStar));
        openStarDiscoveryModal(star, {
          onAfterDiscover: () => {
            refreshCounter();
            renderResults();
          },
        });
      });
    });
  }

  hostEl.querySelector('#sfQuery').addEventListener('input', (e) => {
    query = e.target.value;
    renderResults();
  });
  hostEl.querySelector('#sfConst').addEventListener('change', (e) => {
    constellationId = e.target.value;
    audioManager.playSfx('ui-click');
    renderResults();
  });
  hostEl.querySelector('#sfClass').addEventListener('change', (e) => {
    classification = e.target.value;
    audioManager.playSfx('ui-click');
    renderResults();
  });

  renderResults();
}

/* --- 2. Random Discovery (Brass Telescope Sweep) --- */
function mountRandomDiscovery(hostEl, refreshCounter) {
  const visitorName = visitorState.getVisitorName();
  const teleUrl = assetLoader.getUrl('orn_brass_telescope');
  let currentStar = null;
  let isNew = false;
  let scanning = false;
  let timerId = null;

  hostEl.innerHTML = `
    <div class="mc-stack mc-stack--lg">
      <div class="celestial-wing-head">
        <div>
          <h1 class="district-lead-title">Random Discovery</h1>
          <p class="district-voice-quote" style="margin-top:0.35rem;">
            Putar teleskop buat nemuin satu bintang acak. Bintang yang belum ada di koleksimu selalu diprioritaskan dulu.
          </p>
        </div>
      </div>

      <div class="telescope-stage" id="telescopeStage">
        <div class="telescope-visual" aria-hidden="true">
          ${teleUrl ? `<img class="telescope-art" src="${teleUrl}" alt="">` : '<span class="text-gold">✦</span>'}
        </div>

        <p class="telescope-status font-mono text-gold" id="telescopeStatus" aria-live="polite">
          SIAP MEMINDAI LANGIT MALAM
        </p>

        <div class="telescope-action">
          <button type="button" class="mc-btn mc-btn--gold telescope-btn" id="btnSweepSky">
            Arahkan Teleskop
          </button>
        </div>
      </div>

      <div id="rdSpecimenHost"></div>
    </div>
  `;

  const stageEl = hostEl.querySelector('#telescopeStage');
  const statusEl = hostEl.querySelector('#telescopeStatus');
  const btnEl = hostEl.querySelector('#btnSweepSky');
  const specimenHost = hostEl.querySelector('#rdSpecimenHost');

  function syncState() {
    if (!stageEl || !statusEl || !btnEl || !specimenHost) return;

    stageEl.classList.toggle('is-scanning', scanning);

    if (scanning) {
      statusEl.textContent = 'MEMINDAI KOORDINAT LANGIT 001–365…';
      btnEl.disabled = true;
      btnEl.textContent = 'Mengarahkan Lensa…';
      specimenHost.innerHTML = '';
      return;
    }

    btnEl.disabled = false;
    if (currentStar) {
      statusEl.textContent = `TERKUNCI PADA KOORDINAT #${currentStar.id}`;
      btnEl.textContent = 'Putar Teleskop Lagi';
      specimenHost.innerHTML = `<div id="rdSpecimen" class="anim-fade-up">${buildStarSpecimenMarkup(currentStar, { visitorName, isNewDiscovery: isNew })}</div>`;
      bindStarCertificateButton(specimenHost.querySelector('#rdSpecimen'), currentStar, visitorName);
    } else {
      statusEl.textContent = 'SIAP MEMINDAI LANGIT MALAM';
      btnEl.textContent = 'Arahkan Teleskop';
      specimenHost.innerHTML = '';
    }
  }

  btnEl?.addEventListener('click', () => {
    if (scanning) return;
    scanning = true;
    audioManager.playSfx('celestial-shooting-star');
    syncState();
    timerId = window.setTimeout(() => {
      scanning = false;
      const discovered = visitorState.getState().celestial.discoveredStars;
      currentStar = pickRandomStar(discovered, currentStar?.id);
      const res = visitorState.discoverStar(currentStar.id);
      isNew = res.isNew;
      audioManager.playSfx('celestial-star', { duck: true });
      refreshCounter();
      syncState();
    }, 700);
  });

  syncState();
  return () => {
    if (timerId !== null) window.clearTimeout(timerId);
  };
}

/* --- 3. Personal Discovery --- */
function mountPersonalDiscovery(hostEl, refreshCounter) {
  const visitorName = visitorState.getVisitorName();
  const ticketId = visitorState.getTicketId() || 'MC-270001';
  const moods = [
    { key: 'tenang', label: 'Malam Tenang', hint: 'Langit bening, langkah pelan' },
    { key: 'berani', label: 'Langkah Berani', hint: 'Siap membuka halaman baru' },
    { key: 'penasaran', label: 'Rasa Ingin Tahu', hint: 'Mencari sudut yang belum dikenal' },
    { key: 'hangat', label: 'Hangat & Akrab', hint: 'Dekat dengan tawa dan kenangan' },
  ];
  let selectedMood = 'tenang';
  let revealedStar = null;
  let isNew = false;

  function render() {
    hostEl.innerHTML = `
      <div class="personal-page">
        <header class="personal-header">
          <h1 class="district-lead-title">Personal Discovery</h1>
          <p class="personal-lead">
            Nama <strong class="text-butter">${escapeHtml(visitorName)}</strong>, nomor tiketmu, dan pilihan suasana malam di bawah ini akan menunjuk satu bintang dari koleksi 365 bintang karnaval.
          </p>
        </header>

        <section class="personal-stage" aria-label="Pilih suasana langit">
          <p class="personal-prompt">Suasana langit seperti apa yang paling dekat denganmu malam ini?</p>

          <div class="personal-mood-list" role="radiogroup" aria-label="Suasana malam">
            ${moods
              .map(
                (m) => `
                  <button
                    type="button"
                    role="radio"
                    aria-checked="${m.key === selectedMood ? 'true' : 'false'}"
                    class="personal-mood-item ${m.key === selectedMood ? 'is-selected' : ''}"
                    data-pmood="${m.key}"
                  >
                    <span class="personal-mood-item__name">${escapeHtml(m.label)}</span>
                    <span class="personal-mood-item__hint">${escapeHtml(m.hint)}</span>
                  </button>
                `
              )
              .join('')}
          </div>

          <div class="personal-action-row">
            <button type="button" class="mc-btn mc-btn--gold personal-cta" id="btnRevealPersonalStar">
              ${revealedStar ? 'Cocokkan Ulang' : 'Temukan Bintangmu'}
            </button>
          </div>

          <p class="personal-footnote">
            Pemetaan simbolik khas observatorium karnaval, bukan perhitungan astrologi atau astronomi nyata.
          </p>
        </section>

        ${
          revealedStar
            ? `<div id="pdSpecimen" class="personal-result anim-fade-up">${buildStarSpecimenMarkup(revealedStar, { visitorName, isNewDiscovery: isNew })}</div>`
            : ''
        }
      </div>
    `;

    if (revealedStar) {
      bindStarCertificateButton(hostEl.querySelector('#pdSpecimen'), revealedStar, visitorName);
    }

    hostEl.querySelectorAll('[data-pmood]').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedMood = btn.dataset.pmood;
        audioManager.playSfx('ui-click');
        render();
      });
    });

    hostEl.querySelector('#btnRevealPersonalStar')?.addEventListener('click', () => {
      revealedStar = computePersonalStar({ visitorName, ticketId, moodKey: selectedMood });
      const res = visitorState.discoverStar(revealedStar.id);
      isNew = res.isNew;
      audioManager.playSfx('celestial-constellation', { duck: true });
      refreshCounter();
      render();
    });
  }

  render();
}

/* --- 4. Choose Your Number (001–365 + Calendar Date Converter) --- */
function mountChooseYourNumber(hostEl, refreshCounter) {
  const visitorName = visitorState.getVisitorName();
  let activeStar = getStarByNumber(365);
  let isNew = false;

  function selectNum(n) {
    const clamped = Math.max(1, Math.min(365, Math.floor(Number(n) || 1)));
    activeStar = getStarByNumber(clamped);
    const res = visitorState.discoverStar(activeStar.id);
    isNew = res.isNew;
    audioManager.playSfx('celestial-star');
    refreshCounter();
    render();
  }

  function render() {
    hostEl.innerHTML = `
      <div class="mc-stack mc-stack--lg">
        <div class="celestial-wing-head">
          <div>
            <h1 class="district-lead-title">Choose Your Number</h1>
            <p class="district-voice-quote" style="margin-top:0.35rem;">
              Masukkan angka favorit antara 1 sampai 365, atau pilih tanggal spesial dalam setahun untuk membuka bintang bernomor hari tersebut.
            </p>
          </div>
        </div>

        <div class="number-dial-grid">
          <form id="numDirectForm" class="personal-star-box mc-stack">
            <label class="mc-stack" style="gap:0.35rem;">
              <span class="font-serif text-butter">Pilih Nomor Bintang (1 – 365)</span>
              <input type="number" id="numStarInput" class="mc-input font-mono" min="1" max="365" value="${activeStar.number}" required>
            </label>
            <div class="mc-cluster">
              <button type="submit" class="mc-btn mc-btn--gold">Buka Nomor Ini</button>
              ${[1, 27, 100, 183, 365]
                .map((n) => `<button type="button" class="alley-filter-tab" data-quick-num="${n}">#${String(n).padStart(3, '0')}</button>`)
                .join('')}
            </div>
          </form>

          <form id="dateConvertForm" class="personal-star-box mc-stack">
            <span class="font-serif text-butter">Atau Konversi Tanggal (Hari ke-1 s.d. ke-365)</span>
            <div style="display:grid; grid-template-columns:1fr 110px; gap:0.65rem;">
              <select id="dateMonthSel" class="mc-input" aria-label="Bulan">
                ${['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember']
                  .map((m, idx) => `<option value="${idx + 1}" ${idx === 11 ? 'selected' : ''}>${m}</option>`)
                  .join('')}
              </select>
              <input type="number" id="dateDayInput" class="mc-input font-mono" min="1" max="31" value="31" aria-label="Tanggal">
            </div>
            <div>
              <button type="submit" class="mc-btn mc-btn--turquoise">Buka Bintang Ini</button>
            </div>
          </form>
        </div>

        <div id="numSpecimen" class="anim-fade-up">
          ${buildStarSpecimenMarkup(activeStar, { visitorName, isNewDiscovery: isNew })}
        </div>
      </div>
    `;

    bindStarCertificateButton(hostEl.querySelector('#numSpecimen'), activeStar, visitorName);

    hostEl.querySelector('#numDirectForm').addEventListener('submit', (e) => {
      e.preventDefault();
      selectNum(hostEl.querySelector('#numStarInput').value);
    });

    hostEl.querySelectorAll('[data-quick-num]').forEach((btn) => {
      btn.addEventListener('click', () => selectNum(btn.dataset.quickNum));
    });

    hostEl.querySelector('#dateConvertForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const m = hostEl.querySelector('#dateMonthSel').value;
      const d = hostEl.querySelector('#dateDayInput').value;
      selectNum(dayOfYearFromMonthDay(m, d));
    });
  }

  render();
}

/* --- 6. Constellation Room (All 8 Carnival Constellations) --- */
function mountConstellationRoom(hostEl, refreshCounter) {
  let expandedId = CARNIVAL_CONSTELLATIONS[0].id;

  function render() {
    const state = visitorState.getState().celestial;
    const discoveredStars = state.discoveredStars || [];
    const discoveredSet = new Set(discoveredStars);
    const tracedConsts = new Set(state.discoveredConstellations || []);

    hostEl.innerHTML = `
      <div class="mc-stack mc-stack--lg">
        <div class="celestial-wing-head">
          <div>
            <h1 class="district-lead-title">Constellation Room</h1>
            <p class="district-voice-quote" style="margin-top:0.35rem;">
              Delapan rasi fiksi menaungi seluruh 365 bintang di arsip Celestial Hill. Pilih satu rasi untuk membaca kisahnya dan menelusuri bintang-bintang di dalamnya.
            </p>
          </div>
          <a href="#/celestial/hidden-constellation" class="mc-btn mc-btn--turquoise">Rasi Tersembunyi &rarr;</a>
        </div>

        <div class="constellation-gallery">
          ${CARNIVAL_CONSTELLATIONS.map((c) => {
            const artUrl = assetLoader.getUrl(c.assetId);
            const prog = getConstellationProgress(c.id, discoveredStars);
            const isExpanded = c.id === expandedId;
            const isTraced = tracedConsts.has(c.id);
            const [lo, hi] = c.starRange;

            return `
              <article class="constellation-plate ${isExpanded ? 'is-expanded' : ''}" style="--const-accent:${c.accent};">
                <div class="constellation-plate__top">
                  <div class="constellation-plate__art-wrap">
                    ${artUrl ? `<img src="${artUrl}" alt="${escapeHtml(c.title)}">` : ''}
                  </div>
                  <div class="mc-stack" style="gap:0.35rem; flex:1;">
                    <div style="display:flex; justify-content:space-between; align-items:center; gap:0.5rem;">
                      <span class="font-mono text-gold" style="font-size:0.72rem;">#${String(lo).padStart(3, '0')}–#${String(hi).padStart(3, '0')}</span>
                      ${isTraced ? '<span class="star-new-ribbon">✦ Terpetakan</span>' : ''}
                    </div>
                    <h2 class="font-display text-butter" style="font-size:var(--text-xl);">${escapeHtml(c.title)}</h2>
                    <div style="font-family:var(--font-serif); font-style:italic; color:var(--color-champagne-bright); font-size:var(--text-sm);">
                      ${escapeHtml(c.seasonMood)}
                    </div>
                    <p style="font-size:var(--text-sm); color:var(--color-ivory); line-height:1.58;">${escapeHtml(c.lore)}</p>
                    <div style="display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:0.5rem; margin-top:0.35rem;">
                      <span class="font-mono" style="font-size:var(--text-xs); color:var(--color-butter);">${prog.found} / ${prog.total} bintang ditemukan</span>
                      <button type="button" class="mc-btn mc-btn--ghost" data-toggle-const="${c.id}" style="min-height:36px; padding:0.35rem 0.9rem; font-size:var(--text-xs);">
                        ${isExpanded ? 'Tutup Daftar Bintang' : `Lihat ${prog.total} Bintang`}
                      </button>
                    </div>
                  </div>
                </div>

                ${
                  isExpanded
                    ? `
                      <div class="constellation-plate__roster">
                        ${STARS_365.slice(lo - 1, hi)
                          .map((s) => {
                            const found = discoveredSet.has(s.id);
                            return `
                              <button type="button" class="archive-star-chip ${found ? 'is-found' : ''}" data-open-star="${s.id}" title="${escapeHtml(s.name)}">
                                <span class="font-mono">#${s.id}</span>
                                <span>${escapeHtml(s.name)}</span>
                              </button>
                            `;
                          })
                          .join('')}
                      </div>
                    `
                    : ''
                }
              </article>
            `;
          }).join('')}
        </div>
      </div>
    `;

    hostEl.querySelectorAll('[data-toggle-const]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const cid = btn.dataset.toggleConst;
        expandedId = expandedId === cid ? null : cid;
        audioManager.playSfx('ui-click');
        render();
      });
    });

    hostEl.querySelectorAll('[data-open-star]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const star = getStarByNumber(Number(btn.dataset.openStar));
        openStarDiscoveryModal(star, {
          onAfterDiscover: () => {
            refreshCounter();
            render();
          },
        });
      });
    });
  }

  render();
}

/* --- 7. Star Archive (Complete 001–365 Ledger) --- */
function mountStarArchive(hostEl, refreshCounter) {
  let statusFilter = 'all';
  let constellationId = 'all';
  let page = 1;
  const pageSize = 60;

  function render() {
    const discoveredList = visitorState.getState().celestial.discoveredStars || [];
    const discoveredSet = new Set(discoveredList);
    const filtered = searchStars({ constellationId, status: statusFilter, discoveredSet });
    const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
    if (page > totalPages) page = totalPages;
    const startIdx = (page - 1) * pageSize;
    const slice = filtered.slice(startIdx, startIdx + pageSize);

    hostEl.innerHTML = `
      <div class="mc-stack mc-stack--lg">
        <div class="celestial-wing-head">
          <div>
            <h1 class="district-lead-title">Star Archive</h1>
            <p class="district-voice-quote" style="margin-top:0.35rem;">
              Seluruh 365 catatan bintang koleksi karnaval tersusun rapi di sini. Ketuk bintang mana pun untuk membuka kisahnya dan menyimpannya ke koleksimu.
            </p>
          </div>
          <div class="font-mono text-butter" style="font-size:var(--text-sm);">
            KOLEKSI: ${discoveredList.length} / 365
          </div>
        </div>

        <div class="archive-toolbar">
          <div class="alley-filter-rail">
            <button type="button" class="alley-filter-tab ${statusFilter === 'all' ? 'is-active' : ''}" data-ar-status="all">Semua (365)</button>
            <button type="button" class="alley-filter-tab ${statusFilter === 'discovered' ? 'is-active' : ''}" data-ar-status="discovered">Ditemukan (${discoveredList.length})</button>
            <button type="button" class="alley-filter-tab ${statusFilter === 'undiscovered' ? 'is-active' : ''}" data-ar-status="undiscovered">Belum (${365 - discoveredList.length})</button>
          </div>

          <select id="arConstSel" class="mc-input" style="max-width:240px;" aria-label="Filter Rasi">
            <option value="all">Semua 8 Rasi</option>
            ${CARNIVAL_CONSTELLATIONS.map((c) => `<option value="${c.id}" ${c.id === constellationId ? 'selected' : ''}>${escapeHtml(c.code)}. ${escapeHtml(c.title)}</option>`).join('')}
          </select>
        </div>

        ${
          slice.length === 0
            ? `<p class="district-voice-quote">Belum ada bintang pada kategori filter ini.</p>`
            : `
              <div class="archive-grid">
                ${slice
                  .map((s) => {
                    const found = discoveredSet.has(s.id);
                    return `
                      <button type="button" class="archive-cell ${found ? 'is-found' : ''} ${s.number === 365 ? 'is-365' : ''}" data-open-star="${s.id}">
                        <div class="archive-cell__top">
                          <span class="font-mono">#${s.id}</span>
                          <i class="star-color-dot" style="background:${found ? s.colorHex : 'rgba(241,220,168,0.28)'};"></i>
                        </div>
                        <div class="archive-cell__name">${escapeHtml(s.name)}</div>
                        <div class="archive-cell__sub">${found ? '✦ Tercatat' : escapeHtml(getCalendarLabelForNumber(s.number))}</div>
                      </button>
                    `;
                  })
                  .join('')}
              </div>
            `
        }

        ${
          totalPages > 1
            ? `
              <div class="archive-pagination">
                <button type="button" class="mc-btn mc-btn--ghost" id="arPrev" ${page <= 1 ? 'disabled' : ''}>&larr; Sebelumnya</button>
                <span class="font-mono text-gold" style="font-size:var(--text-xs);">HALAMAN ${page} / ${totalPages} (${filtered.length} BINTANG)</span>
                <button type="button" class="mc-btn mc-btn--ghost" id="arNext" ${page >= totalPages ? 'disabled' : ''}>Berikutnya &rarr;</button>
              </div>
            `
            : ''
        }
      </div>
    `;

    hostEl.querySelectorAll('[data-ar-status]').forEach((btn) => {
      btn.addEventListener('click', () => {
        statusFilter = btn.dataset.arStatus;
        page = 1;
        audioManager.playSfx('ui-click');
        render();
      });
    });

    hostEl.querySelector('#arConstSel')?.addEventListener('change', (e) => {
      constellationId = e.target.value;
      page = 1;
      audioManager.playSfx('ui-click');
      render();
    });

    hostEl.querySelector('#arPrev')?.addEventListener('click', () => {
      if (page > 1) {
        page -= 1;
        audioManager.playSfx('ui-click');
        render();
      }
    });
    hostEl.querySelector('#arNext')?.addEventListener('click', () => {
      if (page < totalPages) {
        page += 1;
        audioManager.playSfx('ui-click');
        render();
      }
    });

    hostEl.querySelectorAll('[data-open-star]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const star = getStarByNumber(Number(btn.dataset.openStar));
        openStarDiscoveryModal(star, {
          onAfterDiscover: () => {
            refreshCounter();
            render();
          },
        });
      });
    });
  }

  render();
}

/* --- 8. Cosmic Message --- */
function mountCosmicMessage(hostEl, refreshCounter) {
  const visitorName = visitorState.getVisitorName();
  let currentMsg = null;

  function drawMessage() {
    const discovered = visitorState.getState().celestial.discoveredStars || [];
    currentMsg = composeCosmicMessage(visitorName, discovered, currentMsg?.star?.id);
    visitorState.discoverStar(currentMsg.star.id);
    audioManager.playSfx('oracle-reveal', { duck: true });
    refreshCounter();
    render();
  }

  function render() {
    const ornUrl = assetLoader.getUrl('orn_mini_constellation');
    hostEl.innerHTML = `
      <div class="mc-stack mc-stack--lg">
        <div class="celestial-wing-head">
          <div>
            <h1 class="district-lead-title">Cosmic Message</h1>
            <p class="district-voice-quote" style="margin-top:0.35rem;">
              Ambil satu pesan acak dari bintang yang udah kamu kumpulin. Kalau koleksimu masih kosong, satu bintang baru bakal dipilih otomatis.
            </p>
          </div>
        </div>

        <div class="cosmic-telegram-box">
          ${ornUrl ? `<img src="${ornUrl}" alt="" style="height:78px; object-fit:contain; margin-inline:auto;">` : ''}
          ${
            currentMsg
              ? `
                <div class="font-mono text-gold" style="font-size:var(--text-xs); letter-spacing:0.16em;">
                  Bintang #${escapeHtml(currentMsg.star.id)}, ${escapeHtml(currentMsg.star.name)}
                </div>
                <p class="cosmic-telegram-box__salutation">${escapeHtml(currentMsg.salutation)}</p>
                <blockquote class="cosmic-telegram-box__quote">“${escapeHtml(currentMsg.body)}”</blockquote>
                <p class="cosmic-telegram-box__closing">${escapeHtml(currentMsg.closing)}</p>
                <div class="mc-cluster" style="justify-content:center; margin-top:var(--space-3);">
                  <button type="button" class="mc-btn mc-btn--gold" id="btnDrawCosmic">Terima Pesan Lain</button>
                  <button type="button" class="mc-btn mc-btn--ghost" id="btnInspectCosmicStar">Lihat Bintang #${escapeHtml(currentMsg.star.id)}</button>
                </div>
              `
              : `
                <p class="cosmic-telegram-box__salutation">
                  Siap buka satu pesan malam buat ${escapeHtml(visitorName)}? Tekan tombol di bawah.
                </p>
                <button type="button" class="mc-btn mc-btn--gold" id="btnDrawCosmic">Terima Pesan Kosmik</button>
              `
          }
        </div>
      </div>
    `;

    hostEl.querySelector('#btnDrawCosmic')?.addEventListener('click', drawMessage);
    hostEl.querySelector('#btnInspectCosmicStar')?.addEventListener('click', () => {
      if (currentMsg?.star) openStarDiscoveryModal(currentMsg.star, { onAfterDiscover: refreshCounter });
    });
  }

  render();
}
