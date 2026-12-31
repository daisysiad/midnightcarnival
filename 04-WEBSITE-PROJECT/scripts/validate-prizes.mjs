#!/usr/bin/env node
/**
 * MIDNIGHT CARNIVAL - Stage 06 Wonder Arcade: Prize Corner Static Validator
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { MYSTERY_TICKET_SHOWCASE, PRIZE_CATALOG, VISITOR_TITLES } from '../data/collectibles/prize-catalog.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/asset-manifest.json'), 'utf-8'));
const manifestIds = new Set(manifest.assets.map((a) => a.id));

const errors = [];
const idSet = new Set();

PRIZE_CATALOG.forEach((item) => {
  if (idSet.has(item.id)) errors.push(`Duplicate prize ID: ${item.id}`);
  idSet.add(item.id);
  if (!manifestIds.has(item.assetId)) errors.push(`Missing manifest assetId for ${item.id}: ${item.assetId}`);
  if (!item.title || !item.description || !item.requirement) errors.push(`Incomplete copy on ${item.id}`);
  if (String(item.description + item.requirement + item.title).includes('\u2014')) {
    errors.push(`Em dash found in prize item ${item.id}`);
  }
});

MYSTERY_TICKET_SHOWCASE.forEach((mt) => {
  if (!manifestIds.has(mt.assetId)) errors.push(`Missing Mystery Ticket assetId: ${mt.assetId}`);
});

for (const aid of ['scene_13_prize_corner_building', 'scene_14_prize_corner_interior', 'frame_portrait_tall', 'frame_landscape_souvenir', 'frame_vintage_certificate', 'frame_square_souvenir']) {
  if (!manifestIds.has(aid)) errors.push(`Missing required Prize Corner asset: ${aid}`);
}

const byShelf = {
  collectibles: PRIZE_CATALOG.filter((x) => x.shelf === 'collectibles').length,
  souvenirs: PRIZE_CATALOG.filter((x) => x.shelf === 'souvenirs').length,
  mystery: PRIZE_CATALOG.filter((x) => x.shelf === 'mystery').length,
};

console.log(`Prize Catalog   : ${PRIZE_CATALOG.length} items (Collectibles: ${byShelf.collectibles}, Souvenirs: ${byShelf.souvenirs}, Mystery: ${byShelf.mystery})`);
console.log(`Visitor Titles  : ${VISITOR_TITLES.length} | Mystery Tickets Showcase: ${MYSTERY_TICKET_SHOWCASE.length}`);
console.log(`Validation errors: ${errors.length}`);
if (errors.length > 0) {
  errors.forEach((e) => console.error('  ERROR:', e));
  process.exit(1);
}
console.log('STAGE 06 DATA VALIDATION PASSED!');
