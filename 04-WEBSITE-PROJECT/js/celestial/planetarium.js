/**
 * MIDNIGHT CARNIVAL - Experience #9: Planetarium (#/celestial/planetarium)
 * Real Astronomy Science Hall - strictly separated from fictional carnival star lore.
 * Covers all 6 real topics: Solar System, Moon Phases (interactive slider),
 * Real Constellations (88 IAU / Indonesia sky), Eclipses (interactive diagram),
 * Annual Meteor Showers, and Stars/Planets/Satellites.
 */

import { PLANETARIUM_TOPICS } from '../../data/stars/planetarium-topics.js';
import { audioManager } from '../core/audio-manager.js';
import { escapeHtml } from '../core/utils.js';

function renderMoonPhaseSvg(phaseIndex) {
  // Clean geometric lunar phase visual (0=New .. 4=Full .. 7=Waning Crescent)
  const r = 64;
  const cx = 80;
  const cy = 80;
  let litPath = '';
  if (phaseIndex === 0) {
    litPath = ''; // New Moon
  } else if (phaseIndex === 4) {
    litPath = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#F5EAD7" />`; // Full Moon
  } else if (phaseIndex === 2) {
    litPath = `<path d="M ${cx},${cy - r} A ${r},${r} 0 0,1 ${cx},${cy + r} Z" fill="#F5EAD7" />`; // First Quarter
  } else if (phaseIndex === 6) {
    litPath = `<path d="M ${cx},${cy - r} A ${r},${r} 0 0,0 ${cx},${cy + r} Z" fill="#F5EAD7" />`; // Last Quarter
  } else if (phaseIndex === 1) {
    // Waxing Crescent
    litPath = `<path d="M ${cx},${cy - r} A ${r},${r} 0 0,1 ${cx},${cy + r} A ${r * 0.52},${r} 0 0,0 ${cx},${cy - r} Z" fill="#F5EAD7" />`;
  } else if (phaseIndex === 3) {
    // Waxing Gibbous
    litPath = `<path d="M ${cx},${cy - r} A ${r},${r} 0 0,1 ${cx},${cy + r} A ${r * 0.52},${r} 0 0,1 ${cx},${cy - r} Z" fill="#F5EAD7" />`;
  } else if (phaseIndex === 5) {
    // Waning Gibbous
    litPath = `<path d="M ${cx},${cy - r} A ${r},${r} 0 0,0 ${cx},${cy + r} A ${r * 0.52},${r} 0 0,0 ${cx},${cy - r} Z" fill="#F5EAD7" />`;
  } else if (phaseIndex === 7) {
    // Waning Crescent
    litPath = `<path d="M ${cx},${cy - r} A ${r},${r} 0 0,0 ${cx},${cy + r} A ${r * 0.52},${r} 0 0,1 ${cx},${cy - r} Z" fill="#F5EAD7" />`;
  }

  return `
    <svg viewBox="0 0 160 160" width="150" height="150" role="img" aria-label="Ilustrasi fase Bulan">
      <circle cx="${cx}" cy="${cy}" r="${r}" fill="#171E3D" stroke="#55A9A4" stroke-width="2" />
      ${litPath}
      <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="rgba(241,220,168,0.45)" stroke-width="1.5" />
    </svg>
  `;
}

function renderEclipseSvg(modeId) {
  if (modeId === 'solar') {
    return `
      <svg viewBox="0 0 560 170" class="planetarium-eclipse-svg" role="img" aria-label="Diagram Gerhana Matahari: Matahari, Bulan, Bumi">
        <defs>
          <radialGradient id="sunG"><stop offset="0%" stop-color="#FFF2C2"/><stop offset="100%" stop-color="#D9A64E"/></radialGradient>
        </defs>
        <polygon points="90,42 320,76 320,94 90,128" fill="rgba(241,220,168,0.12)" />
        <polygon points="315,72 474,83 474,87 315,98" fill="rgba(8,10,22,0.78)" />
        <circle cx="88" cy="85" r="44" fill="url(#sunG)" />
        <circle cx="315" cy="85" r="14" fill="#A9B0C6" stroke="#F5EAD7" stroke-width="1.5" />
        <circle cx="478" cy="85" r="24" fill="#55A9A4" stroke="#F5EAD7" stroke-width="1.5" />
        <text x="88" y="152" text-anchor="middle" fill="#F1DCA8" font-size="13">Matahari</text>
        <text x="315" y="152" text-anchor="middle" fill="#F5EAD7" font-size="13">Bulan (Fase Baru)</text>
        <text x="478" y="152" text-anchor="middle" fill="#88D9D3" font-size="13">Bumi</text>
      </svg>
    `;
  }
  return `
    <svg viewBox="0 0 560 170" class="planetarium-eclipse-svg" role="img" aria-label="Diagram Gerhana Bulan: Matahari, Bumi, Bulan">
      <defs>
        <radialGradient id="sunG2"><stop offset="0%" stop-color="#FFF2C2"/><stop offset="100%" stop-color="#D9A64E"/></radialGradient>
      </defs>
      <polygon points="90,42 315,61 315,109 90,128" fill="rgba(241,220,168,0.12)" />
      <polygon points="315,61 482,73 482,97 315,109" fill="rgba(100,31,56,0.52)" />
      <circle cx="88" cy="85" r="44" fill="url(#sunG2)" />
      <circle cx="315" cy="85" r="24" fill="#55A9A4" stroke="#F5EAD7" stroke-width="1.5" />
      <circle cx="468" cy="85" r="14" fill="#C9645A" stroke="#F1DCA8" stroke-width="1.5" />
      <text x="88" y="152" text-anchor="middle" fill="#F1DCA8" font-size="13">Matahari</text>
      <text x="315" y="152" text-anchor="middle" fill="#88D9D3" font-size="13">Bumi</text>
      <text x="468" y="152" text-anchor="middle" fill="#E77C83" font-size="13">Bulan (Purnama · Umbra)</text>
    </svg>
  `;
}

export function mountPlanetariumExperience(hostEl) {
  let activeTopicId = PLANETARIUM_TOPICS[0].id;
  let activePlanetId = 'earth';
  let activeMoonIdx = 4;
  let activeEclipseId = 'solar';

  function render() {
    const topic = PLANETARIUM_TOPICS.find((t) => t.id === activeTopicId) || PLANETARIUM_TOPICS[0];

    let interactiveHtml = '';
    if (topic.type === 'solar-system') {
      const planet = topic.planets.find((p) => p.id === activePlanetId) || topic.planets[2];
      interactiveHtml = `
        <div class="mc-stack">
          <div class="solar-strip" role="listbox" aria-label="Pilih planet Tata Surya">
            ${topic.planets
              .map(
                (p) => `
                  <button type="button" class="solar-planet-btn ${p.id === planet.id ? 'is-active' : ''}" data-planet-id="${p.id}">
                    <span class="solar-planet-orb ${p.ring ? 'has-ring' : ''}" style="width:${p.sizePx}px; height:${p.sizePx}px; background:${p.color};"></span>
                    <span class="solar-planet-name">${escapeHtml(p.name)}</span>
                  </button>
                `
              )
              .join('')}
          </div>

          <div class="science-detail-box">
            <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:baseline; gap:0.5rem;">
              <h3 class="font-display text-butter" style="font-size:var(--text-xl);">${escapeHtml(planet.name)}</h3>
              <span style="font-family:var(--font-serif); font-style:italic; font-size:var(--text-sm); color:#9EE8E3;">${escapeHtml(planet.kind)}</span>
            </div>
            <div class="science-stats-row">
              <div><span>Jarak dari Matahari</span><strong>${escapeHtml(planet.distanceAu)}</strong></div>
              <div><span>Periode Orbit</span><strong>${escapeHtml(planet.orbitPeriod)}</strong></div>
              <div><span>Satelit Alami</span><strong>${escapeHtml(planet.moons)}</strong></div>
            </div>
            <p class="mc-prose" style="color:var(--color-ivory);">${escapeHtml(planet.fact)}</p>
          </div>
        </div>
      `;
    } else if (topic.type === 'moon-phases') {
      const phase = topic.phases[activeMoonIdx] || topic.phases[0];
      interactiveHtml = `
        <div class="moon-lab">
          <div class="moon-lab__visual">
            ${renderMoonPhaseSvg(activeMoonIdx)}
            <div class="font-mono" style="font-size:var(--text-xs); color:var(--color-turquoise);">
              ${escapeHtml(phase.day)} · Iluminasi ${escapeHtml(phase.lit)}
            </div>
          </div>
          <div class="mc-stack" style="flex:1;">
            <h3 class="font-display text-butter" style="font-size:var(--text-xl);">${escapeHtml(phase.name)}</h3>
            <p class="mc-prose" style="color:var(--color-ivory);">${escapeHtml(phase.desc)}</p>
            <label class="mc-stack" style="gap:0.4rem;">
              <span style="font-size:var(--text-xs); color:var(--color-ink-light-muted);">Geser siklus 29,53 hari Bulan:</span>
              <input type="range" min="0" max="7" step="1" value="${activeMoonIdx}" id="moonPhaseSlider" style="accent-color:var(--color-turquoise); max-width:340px;">
            </label>
            <div class="alley-filter-rail">
              ${topic.phases
                .map(
                  (ph, idx) => `
                    <button type="button" class="alley-filter-tab ${idx === activeMoonIdx ? 'is-active' : ''}" data-moon-idx="${idx}">
                      ${escapeHtml(ph.name.split(' (')[0])}
                    </button>
                  `
                )
                .join('')}
            </div>
          </div>
        </div>
      `;
    } else if (topic.type === 'eclipses') {
      const mode = topic.modes.find((m) => m.id === activeEclipseId) || topic.modes[0];
      interactiveHtml = `
        <div class="mc-stack">
          <div class="alley-filter-rail">
            ${topic.modes
              .map(
                (m) => `
                  <button type="button" class="alley-filter-tab ${m.id === mode.id ? 'is-active' : ''}" data-eclipse-id="${m.id}">
                    ${escapeHtml(m.title.split(' (')[0])}
                  </button>
                `
              )
              .join('')}
          </div>
          <div class="science-detail-box mc-stack">
            ${renderEclipseSvg(mode.id)}
            <h3 class="font-display text-butter" style="font-size:var(--text-lg);">${escapeHtml(mode.title)}</h3>
            <p class="mc-prose" style="color:var(--color-ivory);">${escapeHtml(mode.summary)}</p>
            <p style="font-size:var(--text-sm); color:var(--color-champagne-bright);"><strong>Jenis:</strong> ${escapeHtml(mode.types)}</p>
            <p class="science-safety-note">${escapeHtml(mode.safety)}</p>
          </div>
        </div>
      `;
    } else {
      interactiveHtml = `
        <div class="science-articles-grid">
          ${topic.items
            .map(
              (item) => `
                <article class="science-article-block">
                  <h3 class="font-serif text-butter" style="font-size:var(--text-lg);">${escapeHtml(item.heading)}</h3>
                  <div class="font-mono" style="font-size:0.72rem; color:var(--color-turquoise); margin-top:0.2rem;">${escapeHtml(item.meta)}</div>
                  <p style="font-size:var(--text-sm); color:var(--color-ivory); line-height:1.62; margin-top:0.45rem;">${escapeHtml(item.body)}</p>
                </article>
              `
            )
            .join('')}
        </div>
      `;
    }

    hostEl.innerHTML = `
      <div class="mc-stack mc-stack--lg">
        <div class="planetarium-science-banner">
          <div>
            <h1 class="district-lead-title">Planetarium</h1>
            <p class="district-voice-quote" style="margin-top:0.25rem;">
              Ruang ini membahas fakta astronomi nyata, terpisah dari cerita fiksi 365 bintang koleksi dan 8 rasi karnaval.
            </p>
          </div>
        </div>

        <div class="alley-filter-rail" role="tablist" aria-label="Topik astronomi nyata">
          ${PLANETARIUM_TOPICS.map(
            (t) => `
              <button type="button" class="alley-filter-tab ${t.id === topic.id ? 'is-active' : ''}" data-pt-topic="${t.id}">
                ${escapeHtml(t.title)}
              </button>
            `
          ).join('')}
        </div>

        <section class="planetarium-panel mc-stack">
          <div>
            <h2 class="font-display text-butter" style="font-size:var(--text-2xl);">${escapeHtml(topic.title)}</h2>
            <p style="font-family:var(--font-serif); font-style:italic; color:var(--color-champagne-bright); margin-top:0.2rem;">${escapeHtml(topic.subtitle)}</p>
            <p class="mc-prose" style="color:var(--color-ivory); margin-top:0.5rem;">${escapeHtml(topic.intro)}</p>
          </div>

          ${interactiveHtml}
        </section>
      </div>
    `;

    hostEl.querySelectorAll('[data-pt-topic]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeTopicId = btn.dataset.ptTopic;
        audioManager.playSfx('ui-click');
        render();
      });
    });

    hostEl.querySelectorAll('[data-planet-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activePlanetId = btn.dataset.planetId;
        audioManager.playSfx('ui-click');
        render();
      });
    });

    hostEl.querySelector('#moonPhaseSlider')?.addEventListener('input', (e) => {
      activeMoonIdx = Number(e.target.value);
      audioManager.playSfx('ui-hover', { minIntervalMs: 60 });
      render();
    });

    hostEl.querySelectorAll('[data-moon-idx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeMoonIdx = Number(btn.dataset.moonIdx);
        audioManager.playSfx('ui-click');
        render();
      });
    });

    hostEl.querySelectorAll('[data-eclipse-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeEclipseId = btn.dataset.eclipseId;
        audioManager.playSfx('ui-toggle');
        render();
      });
    });
  }

  render();
}
