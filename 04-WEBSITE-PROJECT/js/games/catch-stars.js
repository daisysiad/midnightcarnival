/**
 * Game 01 - Catch the Falling Stars
 * Move the carnival basket (mouse, touch, or arrow keys) to catch falling stars and avoid dark clouds.
 */

import { registerGame } from './game-engine.js';
import { clamp, drawNightBackdrop, loadSprites, randRange, setupArcadeCanvas } from './game-utils.js';

registerGame('catch-stars', async ({ stage, session, hud, audio }) => {
  const { canvas, ctx, width, height, getPointerPos } = setupArcadeCanvas(stage, 700, 430);
  const sprites = await loadSprites([
    '27_booth_accessories_06',
    '26_collectible_stars_02',
    '26_collectible_stars_03',
    '26_collectible_stars_04',
    '26_collectible_stars_10',
    '03_clouds_01',
  ]);
  if (session.destroyed) return;

  const basket = { x: width / 2, y: height - 48, w: 96, h: 64 };
  const items = [];
  const pops = [];
  const keys = { left: false, right: false };
  let score = 0;
  let caught = 0;
  let timeLeft = 25;
  let spawnTimer = 0;

  hud.show('Skor', '0', 'Tertangkap', '0', 'Waktu', '25 dtk');

  const moveBasket = (ev) => {
    const pos = getPointerPos(ev);
    basket.x = clamp(pos.x, basket.w / 2, width - basket.w / 2);
  };
  session.listen(canvas, 'pointermove', moveBasket);
  session.listen(canvas, 'pointerdown', moveBasket);
  session.listen(window, 'keydown', (e) => {
    if (e.key === 'ArrowLeft' || e.key === 'a') keys.left = true;
    if (e.key === 'ArrowRight' || e.key === 'd') keys.right = true;
  });
  session.listen(window, 'keyup', (e) => {
    if (e.key === 'ArrowLeft' || e.key === 'a') keys.left = false;
    if (e.key === 'ArrowRight' || e.key === 'd') keys.right = false;
  });

  session.setInterval(() => {
    timeLeft -= 1;
    hud.setRight(`${Math.max(0, timeLeft)} dtk`);
    if (timeLeft <= 0) {
      session.finish({
        score,
        scoreLabel: `${score} poin`,
        headline: score >= 120 ? 'Penampung Bintang Ulung!' : 'Keranjang Penuh Cahaya!',
        summary: `Kamu menangkap ${caught} bintang jatuh selama 25 detik.`,
        win: score >= 60,
      });
    }
  }, 1000);

  const starIds = ['26_collectible_stars_02', '26_collectible_stars_03', '26_collectible_stars_04'];

  session.rafLoop((dt) => {
    if (keys.left) basket.x = clamp(basket.x - 420 * dt, basket.w / 2, width - basket.w / 2);
    if (keys.right) basket.x = clamp(basket.x + 420 * dt, basket.w / 2, width - basket.w / 2);

    spawnTimer -= dt;
    if (spawnTimer <= 0) {
      spawnTimer = randRange(0.36, 0.68);
      const roll = Math.random();
      const type = roll < 0.17 ? 'cloud' : roll < 0.34 ? 'gold' : 'star';
      items.push({
        type,
        spriteId: type === 'cloud' ? '03_clouds_01' : type === 'gold' ? '26_collectible_stars_10' : starIds[Math.floor(Math.random() * starIds.length)],
        x: randRange(36, width - 36),
        y: -28,
        vy: type === 'gold' ? randRange(235, 300) : randRange(155, 240),
        size: type === 'cloud' ? 60 : type === 'gold' ? 50 : 44,
        rot: randRange(-0.25, 0.25),
      });
    }

    drawNightBackdrop(ctx, width, height);

    // Subtle ground rail
    ctx.fillStyle = 'rgba(100, 31, 56, 0.5)';
    ctx.fillRect(0, height - 18, width, 18);

    for (let i = items.length - 1; i >= 0; i -= 1) {
      const it = items[i];
      it.y += it.vy * dt;

      const hitX = Math.abs(it.x - basket.x) < (basket.w * 0.5 + it.size * 0.28);
      const hitY = Math.abs(it.y - basket.y) < (basket.h * 0.44 + it.size * 0.28);

      if (hitX && hitY) {
        if (it.type === 'cloud') {
          score = Math.max(0, score - 15);
          audio.playSfx('game-fail');
          pops.push({ x: it.x, y: it.y, text: '-15', color: '#E77C83', life: 0.7 });
        } else {
          const pts = it.type === 'gold' ? 25 : 10;
          score += pts;
          caught += 1;
          audio.playSfx('game-coin');
          pops.push({ x: it.x, y: it.y, text: `+${pts}`, color: '#F1DCA8', life: 0.7 });
        }
        hud.setLeft(String(score));
        hud.setMid(String(caught));
        items.splice(i, 1);
        continue;
      }

      if (it.y > height + 40) {
        items.splice(i, 1);
        continue;
      }

      const img = sprites.get(it.spriteId);
      ctx.save();
      ctx.translate(it.x, it.y);
      ctx.rotate(it.rot);
      if (it.type === 'cloud') ctx.filter = 'brightness(0.65) saturate(0.8)';
      if (img) {
        ctx.drawImage(img, -it.size / 2, -it.size / 2, it.size, it.size);
      } else {
        ctx.fillStyle = it.type === 'cloud' ? '#6B728E' : '#F1DCA8';
        ctx.beginPath();
        ctx.arc(0, 0, it.size / 2.6, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // Draw basket
    const basketImg = sprites.get('27_booth_accessories_06');
    if (basketImg) {
      ctx.drawImage(basketImg, basket.x - basket.w / 2, basket.y - basket.h / 2, basket.w, basket.h);
    } else {
      ctx.fillStyle = '#D9A64E';
      ctx.fillRect(basket.x - basket.w / 2, basket.y - 20, basket.w, 40);
    }

    // Floating score pops
    for (let i = pops.length - 1; i >= 0; i -= 1) {
      const p = pops[i];
      p.y -= 48 * dt;
      p.life -= dt;
      if (p.life <= 0) {
        pops.splice(i, 1);
        continue;
      }
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life / 0.7);
      ctx.fillStyle = p.color;
      ctx.font = '700 18px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(p.text, p.x, p.y);
      ctx.restore();
    }
  });
});
