/**
 * MIDNIGHT CARNIVAL - Stage 07 Special Attractions Static Validator
 * Verifies:
 *  - All 5 Mystery Tickets (golden, silver, star, midnight, unmarked) & valid asset IDs
 *  - All 4 Wishing Fountain Categories
 *  - All 6 Hidden Secrets with 6 distinct mechanics, valid Sheet 37 asset IDs, and ZERO mascot/Pip references
 *  - All Stage 07 SFX/BGM keys exist in audio-manifest.json
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { HIDDEN_SECRETS, MYSTERY_TICKETS, WISH_CATEGORIES } from '../data/special/special-attractions.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');

const assetManifest = JSON.parse(fs.readFileSync(path.join(root, 'data/asset-manifest.json'), 'utf8'));
const audioManifest = JSON.parse(fs.readFileSync(path.join(root, 'data/audio-manifest.json'), 'utf8'));
const validAssetIds = new Set((assetManifest.assets || []).map((a) => a.id));
const validSfx = new Set(Object.keys(audioManifest.sfx || {}));
const validBgm = new Set(Object.keys(audioManifest.bgm || {}));

const errors = [];

// 1. Mystery Tickets
const expectedTickets = ['golden', 'silver', 'star', 'midnight', 'unmarked'];
if (MYSTERY_TICKETS.length !== 5) {
  errors.push(`Expected 5 mystery tickets, found ${MYSTERY_TICKETS.length}`);
}
for (const tid of expectedTickets) {
  const t = MYSTERY_TICKETS.find((x) => x.id === tid);
  if (!t) {
    errors.push(`Missing mystery ticket type: ${tid}`);
  } else if (!validAssetIds.has(t.assetId)) {
    errors.push(`Missing assetId ${t.assetId} for mystery ticket ${tid}`);
  }
}

// 2. Wish Categories
if (WISH_CATEGORIES.length !== 4) {
  errors.push(`Expected 4 wish categories, found ${WISH_CATEGORIES.length}`);
}

// 3. Hidden Secrets
const expectedSecrets = [
  'forgotten-ticket',
  'clockmakers-room',
  'starless-observatory',
  'empty-carousel',
  'hidden-stash',
  'last-midnight-letter',
];
if (HIDDEN_SECRETS.length !== 6) {
  errors.push(`Expected 6 hidden secrets, found ${HIDDEN_SECRETS.length}`);
}
const mechanics = new Set();
for (const sid of expectedSecrets) {
  const s = HIDDEN_SECRETS.find((x) => x.id === sid);
  if (!s) {
    errors.push(`Missing hidden secret: ${sid}`);
    continue;
  }
  mechanics.add(s.mechanic);
  if (!validAssetIds.has(s.iconAssetId)) {
    errors.push(`Missing iconAssetId ${s.iconAssetId} for secret ${sid}`);
  }
  for (const [k, aid] of Object.entries(s.props || {})) {
    if (!validAssetIds.has(aid)) {
      errors.push(`Missing prop asset ${aid} (${k}) for secret ${sid}`);
    }
  }
}
if (mechanics.size !== 6) {
  errors.push(`Hidden secrets must have 6 distinct mechanics, found ${mechanics.size}`);
}

// 4. Mascot / Pip prohibition check across Stage 07 files
const stage07Files = [
  'data/special/special-attractions.js',
  'js/pages/mystery-ticket.js',
  'js/pages/wishing-fountain.js',
  'js/pages/hidden-secrets.js',
  'js/pages/grand-countdown.js',
];
for (const rel of stage07Files) {
  const text = fs.readFileSync(path.join(root, rel), 'utf8');
  if (/\bpip\b/i.test(text)) {
    errors.push(`Prohibited mascot name "Pip" found in ${rel}`);
  }
  if (text.includes('\u2014')) {
    errors.push(`Prohibited em dash found in ${rel}`);
  }
}

// 5. Required Stage 07 audio keys
for (const k of ['carnival-ambience', 'countdown-celebration']) {
  if (!validBgm.has(k)) errors.push(`Missing BGM key: ${k}`);
}
for (const k of [
  'fountain-wish',
  'fountain-bubble',
  'secret-unlock',
  'mystery-ticket',
  'ticket-tear',
  'countdown-tick',
  'countdown-firework-1',
  'countdown-firework-2',
  'countdown-celebrate',
]) {
  if (!validSfx.has(k)) errors.push(`Missing SFX key: ${k}`);
}

// 6. Required scenes
for (const aid of ['scene_36_wishing_fountain_illustration', 'scene_17_grand_countdown_plaza', 'scene_38_midnight_fireworks_celebration']) {
  if (!validAssetIds.has(aid)) errors.push(`Missing scene asset: ${aid}`);
}

console.log(`Mystery Tickets : ${MYSTERY_TICKETS.length} types (${MYSTERY_TICKETS.map((t) => t.id).join(', ')})`);
console.log(`Wish Categories : ${WISH_CATEGORIES.length} categories`);
console.log(`Hidden Secrets  : ${HIDDEN_SECRETS.length} secrets (${mechanics.size} distinct mechanics, 0 mascots)`);
console.log(`Validation errors: ${errors.length}`);
if (errors.length > 0) {
  errors.forEach((e) => console.error('ERROR:', e));
  process.exit(1);
}
console.log('STAGE 07 DATA VALIDATION PASSED!');
