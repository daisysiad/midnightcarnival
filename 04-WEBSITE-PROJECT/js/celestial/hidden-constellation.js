/**
 * MIDNIGHT CARNIVAL - Experience #5: Hidden Constellation (#/celestial/hidden-constellation)
 * Interactive HTML Canvas night-sky tracing across all 8 Carnival Constellations.
 * Connects twinkling star nodes into luminous constellation lines, unveiling the
 * supplied Sheet 31 illustration upon completion and unlocking a star discovery.
 */

import { CARNIVAL_CONSTELLATIONS } from '../../data/stars/constellations.js';
import { getStarByNumber } from '../../data/stars/stars-365.js';
import { assetLoader } from '../core/asset-loader.js';
import { audioManager } from '../core/audio-manager.js';
import { notificationManager } from '../core/notification-manager.js';
import { visitorState } from '../core/state.js';
import { escapeHtml, loadImage } from '../core/utils.js';
import { openStarDiscoveryModal } from './star-card-modal.js';

export function mountHiddenConstellationExperience(hostEl, onProgressChange = null) {
  let activeIdx = 0;
  let selectedNodeId = null;
  let completedEdges = new Set();
  let showHint = false;
  let rafId = null;
  let revealAlpha = 0;
  let artImg = null;
  let destroyed = false;

  const edgeKey = (a, b) => (a < b ? `${a}-${b}` : `${b}-${a}`);

  // Stable ambient background stars
  const bgStars = Array.from({ length: 92 }, (_, i) => ({
    x: ((i * 73 + 19) % 100) / 100,
    y: ((i * 41 + 11) % 100) / 100,
    r: 0.7 + (i % 3) * 0.55,
    phase: i * 0.65,
  }));

  function loadCurrentArt(constellation) {
    artImg = null;
    const url = assetLoader.getUrl(constellation.assetId);
    if (!url) return;
    loadImage(url)
      .then((img) => {
        if (!destroyed) artImg = img;
      })
      .catch(() => {});
  }

  function resetPuzzle(idx) {
    activeIdx = idx;
    const c = CARNIVAL_CONSTELLATIONS[activeIdx];
    const alreadyFound = visitorState.getState().celestial.discoveredConstellations.includes(c.id);
    selectedNodeId = null;
    completedEdges = new Set(alreadyFound ? c.edges.map(([a, b]) => edgeKey(a, b)) : []);
    revealAlpha = alreadyFound ? 1 : 0;
    showHint = false;
    loadCurrentArt(c);
    render();
  }

  function render() {
    if (rafId !== null) {
      window.cancelAnimationFrame(rafId);
      rafId = null;
    }

    const c = CARNIVAL_CONSTELLATIONS[activeIdx];
    const foundList = visitorState.getState().celestial.discoveredConstellations;
    const isComplete = completedEdges.size >= c.edges.length;
    const bonusStarNum = c.starRange[0];

    hostEl.innerHTML = `
      <div class="mc-stack mc-stack--lg">
        <div class="celestial-wing-head">
          <div>
            <h1 class="district-lead-title">Hidden Constellation</h1>
            <p class="district-voice-quote" style="margin-top:0.35rem;">
              Ketuk dua bintang yang berpasangan di langit malam untuk menyambungkan garis rasi tersembunyi.
              Setiap rasi yang terpetakan membuka ilustrasi aslinya beserta satu bintang dari sektor tersebut.
            </p>
          </div>
          <div class="font-mono text-gold" style="font-size:var(--text-sm);">
            ${foundList.length} / ${CARNIVAL_CONSTELLATIONS.length} RASI TERPETAKAN
          </div>
        </div>

        <div class="alley-filter-rail" role="tablist" aria-label="Pilih rasi tersembunyi">
          ${CARNIVAL_CONSTELLATIONS.map((item, i) => {
            const done = foundList.includes(item.id);
            return `
              <button type="button" class="alley-filter-tab ${i === activeIdx ? 'is-active' : ''}" data-hc-idx="${i}">
                ${done ? '✦ ' : ''}${escapeHtml(item.code)}. ${escapeHtml(item.title)}
              </button>
            `;
          }).join('')}
        </div>

        <div class="hc-stage-grid">
          <div class="hc-canvas-frame">
            <canvas id="hcSkyCanvas" class="hc-canvas" width="680" height="460" aria-label="Kanvas langit malam untuk menelusuri ${escapeHtml(c.title)}"></canvas>
          </div>

          <aside class="hc-sidebar mc-stack">
            <div>
              <span class="font-mono text-gold" style="font-size:var(--text-xs);">Rasi ${escapeHtml(c.code)}</span>
              <h2 class="font-display text-butter" style="font-size:var(--text-xl); margin-top:0.2rem;">
                ${isComplete ? escapeHtml(c.title) : 'Rasi Tersembunyi'}
              </h2>
              <p style="font-family:var(--font-serif); font-style:italic; color:var(--color-champagne-bright); font-size:var(--text-sm);">
                ${isComplete ? escapeHtml(c.seasonMood) : 'Tersamar di balik bintang malam'}
              </p>
            </div>

            <div class="hc-progress-row">
              <span>Garis Tersambung</span>
              <strong class="font-mono text-butter">${completedEdges.size} / ${c.edges.length}</strong>
            </div>

            <p style="font-size:var(--text-sm); color:var(--color-ivory); line-height:1.6;">
              ${isComplete ? escapeHtml(c.lore) : escapeHtml(c.hiddenClue)}
            </p>

            <div class="mc-cluster">
              ${
                !isComplete
                  ? `
                    <button type="button" class="mc-btn mc-btn--ghost" id="btnHcHint">
                      ${showHint ? 'Tutup Petunjuk' : 'Lihat Petunjuk'}
                    </button>
                    <button type="button" class="mc-btn mc-btn--turquoise" id="btnHcNextLine">Sambung 1 Garis</button>
                  `
                  : `
                    <button type="button" class="mc-btn mc-btn--gold" id="btnHcInspectStar">
                      Buka Bintang #${String(bonusStarNum).padStart(3, '0')}
                    </button>
                    <button type="button" class="mc-btn mc-btn--ghost" id="btnHcReplay">Telusuri Ulang</button>
                  `
              }
            </div>
          </aside>
        </div>
      </div>
    `;

    hostEl.querySelectorAll('[data-hc-idx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        audioManager.playSfx('ui-click');
        resetPuzzle(Number(btn.dataset.hcIdx));
      });
    });

    hostEl.querySelector('#btnHcHint')?.addEventListener('click', () => {
      showHint = !showHint;
      audioManager.playSfx('ui-toggle');
      render();
    });

    hostEl.querySelector('#btnHcNextLine')?.addEventListener('click', () => {
      const remaining = c.edges.find(([a, b]) => !completedEdges.has(edgeKey(a, b)));
      if (!remaining) return;
      connectEdge(remaining[0], remaining[1]);
    });

    hostEl.querySelector('#btnHcReplay')?.addEventListener('click', () => {
      completedEdges = new Set();
      selectedNodeId = null;
      revealAlpha = 0;
      audioManager.playSfx('ui-click');
      render();
    });

    hostEl.querySelector('#btnHcInspectStar')?.addEventListener('click', () => {
      const star = getStarByNumber(bonusStarNum);
      if (star) openStarDiscoveryModal(star);
    });

    const canvas = hostEl.querySelector('#hcSkyCanvas');
    const ctx = canvas.getContext('2d');

    function connectEdge(a, b) {
      const k = edgeKey(a, b);
      const valid = c.edges.some(([u, v]) => edgeKey(u, v) === k);
      if (!valid || completedEdges.has(k)) return false;

      completedEdges.add(k);
      selectedNodeId = b;

      if (completedEdges.size >= c.edges.length) {
        audioManager.playSfx('celestial-constellation', { duck: true });
        const { isNew } = visitorState.discoverConstellation(c.id);
        visitorState.discoverStar(String(bonusStarNum).padStart(3, '0'));
        if (typeof onProgressChange === 'function') onProgressChange();
        if (isNew) {
          notificationManager.show({
            icon: '✦',
            title: `Rasi ${c.title} Terpetakan!`,
            message: `${c.titleId} kini tercatat di Constellation Room.`,
            sfx: null,
          });
        }
        render();
      } else {
        audioManager.playSfx('celestial-star', { minIntervalMs: 70 });
        const progEl = hostEl.querySelector('.hc-progress-row strong');
        if (progEl) progEl.textContent = `${completedEdges.size} / ${c.edges.length}`;
      }
      return true;
    }

    canvas.addEventListener('pointerdown', (ev) => {
      if (completedEdges.size >= c.edges.length) return;
      const rect = canvas.getBoundingClientRect();
      const px = ((ev.clientX - rect.left) / rect.width) * canvas.width;
      const py = ((ev.clientY - rect.top) / rect.height) * canvas.height;

      // Generous touch radius (34px) so mobile/desktop tracing is effortless
      let hit = null;
      let bestD = 36;
      c.nodes.forEach((node) => {
        const nx = node.x * canvas.width;
        const ny = node.y * canvas.height;
        const d = Math.hypot(px - nx, py - ny);
        if (d < bestD) {
          bestD = d;
          hit = node;
        }
      });

      if (!hit) {
        selectedNodeId = null;
        return;
      }

      if (selectedNodeId === null || selectedNodeId === hit.id) {
        selectedNodeId = hit.id;
        audioManager.playSfx('ui-hover', { minIntervalMs: 60 });
        return;
      }

      const ok = connectEdge(selectedNodeId, hit.id);
      if (!ok) {
        // Select the newly clicked star cleanly rather than punishing the visitor
        selectedNodeId = hit.id;
        audioManager.playSfx('ui-hover', { minIntervalMs: 60 });
      }
    });

    const startTime = performance.now();
    function frame(now) {
      if (destroyed) return;
      const t = (now - startTime) * 0.001;
      const W = canvas.width;
      const H = canvas.height;

      // Deep midnight dome sky
      const grad = ctx.createRadialGradient(W * 0.5, H * 0.42, 30, W * 0.5, H * 0.5, W * 0.65);
      grad.addColorStop(0, '#232F5E');
      grad.addColorStop(0.65, '#151C3A');
      grad.addColorStop(1, '#0E1328');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);

      // Ambient twinkling stars
      bgStars.forEach((s) => {
        const tw = 0.35 + 0.55 * (0.5 + 0.5 * Math.sin(t * 1.9 + s.phase));
        ctx.fillStyle = `rgba(245, 234, 215, ${tw.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(s.x * W, s.y * H, s.r, 0, Math.PI * 2);
        ctx.fill();
      });

      // Subtle brass observatory coordinate rings
      ctx.strokeStyle = 'rgba(217, 166, 78, 0.1)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(W / 2, H / 2, Math.min(W, H) * 0.42, 0, Math.PI * 2);
      ctx.stroke();

      // Faint dotted hint lines when requested
      if (showHint && completedEdges.size < c.edges.length) {
        ctx.save();
        ctx.setLineDash([6, 8]);
        ctx.strokeStyle = 'rgba(241, 220, 168, 0.34)';
        ctx.lineWidth = 1.5;
        c.edges.forEach(([a, b]) => {
          if (completedEdges.has(edgeKey(a, b))) return;
          const na = c.nodes[a];
          const nb = c.nodes[b];
          ctx.beginPath();
          ctx.moveTo(na.x * W, na.y * H);
          ctx.lineTo(nb.x * W, nb.y * H);
          ctx.stroke();
        });
        ctx.restore();
      }

      // Unveiled constellation illustration fades in smoothly on completion
      if (completedEdges.size >= c.edges.length && artImg) {
        revealAlpha = Math.min(1, revealAlpha + 0.035);
        ctx.save();
        ctx.globalAlpha = revealAlpha * 0.92;
        const maxSz = Math.min(W * 0.62, H * 0.78);
        const sc = Math.min(maxSz / artImg.naturalWidth, maxSz / artImg.naturalHeight);
        const iw = artImg.naturalWidth * sc;
        const ih = artImg.naturalHeight * sc;
        ctx.drawImage(artImg, (W - iw) / 2, (H - ih) / 2, iw, ih);
        ctx.restore();
      }

      // Drawn golden constellation edges
      ctx.strokeStyle = c.accent || '#F1DCA8';
      ctx.lineWidth = 2.6;
      ctx.shadowColor = c.accent || '#D9A64E';
      ctx.shadowBlur = 10;
      c.edges.forEach(([a, b]) => {
        if (!completedEdges.has(edgeKey(a, b))) return;
        const na = c.nodes[a];
        const nb = c.nodes[b];
        ctx.beginPath();
        ctx.moveTo(na.x * W, na.y * H);
        ctx.lineTo(nb.x * W, nb.y * H);
        ctx.stroke();
      });
      ctx.shadowBlur = 0;

      // Constellation star nodes
      c.nodes.forEach((node) => {
        const nx = node.x * W;
        const ny = node.y * H;
        const isSel = selectedNodeId === node.id;
        const pulse = 1 + 0.16 * Math.sin(t * 3.2 + node.id);

        // Soft halo
        ctx.fillStyle = isSel ? 'rgba(85, 169, 164, 0.35)' : 'rgba(241, 220, 168, 0.22)';
        ctx.beginPath();
        ctx.arc(nx, ny, (isSel ? 18 : 12) * pulse, 0, Math.PI * 2);
        ctx.fill();

        // Core star dot
        ctx.fillStyle = isSel ? '#55A9A4' : '#FAF2E3';
        ctx.beginPath();
        ctx.arc(nx, ny, isSel ? 7.5 : 5.5, 0, Math.PI * 2);
        ctx.fill();

        if (isSel) {
          ctx.strokeStyle = '#F1DCA8';
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.arc(nx, ny, 14, 0, Math.PI * 2);
          ctx.stroke();
        }
      });

      rafId = window.requestAnimationFrame(frame);
    }

    rafId = window.requestAnimationFrame(frame);
  }

  resetPuzzle(0);

  return () => {
    destroyed = true;
    if (rafId !== null) window.cancelAnimationFrame(rafId);
  };
}
