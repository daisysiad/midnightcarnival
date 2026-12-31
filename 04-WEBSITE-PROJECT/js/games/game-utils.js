/**
 * MIDNIGHT CARNIVAL - Shared Arcade Game Utilities
 */

import { assetLoader } from '../core/asset-loader.js';

export function shuffle(list) {
  const arr = [...list];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function pickRandom(list) {
  return list[Math.floor(Math.random() * list.length)];
}

export function clamp(val, min, max) {
  return Math.min(max, Math.max(min, val));
}

export function randRange(min, max) {
  return min + Math.random() * (max - min);
}

export function spriteUrl(assetId) {
  return assetLoader.getUrl(assetId) || '';
}

export function loadSprites(ids = []) {
  const map = new Map();
  const tasks = ids.map(
    (id) =>
      new Promise((resolve) => {
        const url = spriteUrl(id);
        if (!url) {
          resolve();
          return;
        }
        const img = new Image();
        img.onload = () => {
          map.set(id, img);
          resolve();
        };
        img.onerror = () => resolve();
        img.src = url;
      })
  );
  return Promise.all(tasks).then(() => map);
}

/**
 * Sets up a crisp responsive canvas with logical coordinates (w x h)
 * and returns helper to map mouse/touch pointer events accurately.
 */
export function setupArcadeCanvas(container, logicalW = 720, logicalH = 440) {
  const canvas = document.createElement('canvas');
  canvas.className = 'arcade-canvas';
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = logicalW * dpr;
  canvas.height = logicalH * dpr;
  canvas.style.aspectRatio = `${logicalW} / ${logicalH}`;

  const ctx = canvas.getContext('2d');
  ctx.scale(dpr, dpr);

  container.innerHTML = '';
  container.appendChild(canvas);

  const getPointerPos = (ev) => {
    const rect = canvas.getBoundingClientRect();
    const clientX = ev.touches ? ev.touches[0].clientX : ev.clientX;
    const clientY = ev.touches ? ev.touches[0].clientY : ev.clientY;
    return {
      x: ((clientX - rect.left) / rect.width) * logicalW,
      y: ((clientY - rect.top) / rect.height) * logicalH,
    };
  };

  return { canvas, ctx, width: logicalW, height: logicalH, getPointerPos };
}

export function drawNightBackdrop(ctx, w, h) {
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, '#141A36');
  grad.addColorStop(0.65, '#202A50');
  grad.addColorStop(1, '#32192E');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Subtle decorative stars
  ctx.fillStyle = 'rgba(241, 220, 168, 0.45)';
  for (let i = 0; i < 24; i += 1) {
    const sx = ((i * 137.5) % w);
    const sy = ((i * 71.3) % (h * 0.72));
    const sr = (i % 3) * 0.7 + 0.9;
    ctx.beginPath();
    ctx.arc(sx, sy, sr, 0, Math.PI * 2);
    ctx.fill();
  }
}
