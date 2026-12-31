import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { TAROT_DECK } from '../data/tarot/tarot-deck.js';
import { TAROT_SPREADS } from '../data/tarot/tarot-spreads.js';
import { ORACLE_CATEGORIES, ORACLE_MESSAGES } from '../data/oracle/oracle-messages.js';
import { FORTUNE_MACHINES } from '../data/fortunes/fortune-machines.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/asset-manifest.json'), 'utf-8'));
const validAssets = new Set(manifest.assets.map((a) => a.id));

const errors = [];

// 1. Tarot validation
const majors = TAROT_DECK.filter((c) => c.arcana === 'Major Arcana');
const minors = TAROT_DECK.filter((c) => c.arcana === 'Minor Arcana');
const cardIds = new Set(TAROT_DECK.map((c) => c.id));
if (TAROT_DECK.length !== 78) errors.push(`Expected 78 tarot cards, got ${TAROT_DECK.length}`);
if (majors.length !== 22) errors.push(`Expected 22 Major Arcana, got ${majors.length}`);
if (minors.length !== 56) errors.push(`Expected 56 Minor Arcana, got ${minors.length}`);
if (cardIds.size !== 78) errors.push(`Duplicate tarot card IDs found`);
for (const c of TAROT_DECK) {
  if (!c.upright || !c.reversed || c.upright.length < 25 || c.reversed.length < 25) {
    errors.push(`Short/missing meaning on ${c.id}`);
  }
}
if (TAROT_SPREADS.length !== 4) errors.push(`Expected 4 tarot spreads, got ${TAROT_SPREADS.length}`);

// 2. Oracle validation
if (ORACLE_MESSAGES.length < 40) errors.push(`Expected >=40 oracle messages, got ${ORACLE_MESSAGES.length}`);
for (const cat of ORACLE_CATEGORIES) {
  if (!validAssets.has(cat.ornament)) errors.push(`Missing oracle ornament asset: ${cat.ornament}`);
}

// 3. Fortune Machines validation
if (FORTUNE_MACHINES.length !== 14) errors.push(`Expected 14 fortune machines, got ${FORTUNE_MACHINES.length}`);
const interactions = new Set(FORTUNE_MACHINES.map((m) => m.interaction));
if (interactions.size !== 14) errors.push(`Expected 14 distinct interaction types, got ${interactions.size}`);
for (const m of FORTUNE_MACHINES) {
  if (!validAssets.has(m.iconAssetId)) errors.push(`Missing machine icon asset: ${m.iconAssetId}`);
  if (!m.results || m.results.length < 4) errors.push(`Machine ${m.id} has too few results`);
}

// 4. Verify zero "Karina" in visitor-facing Fortune Square JS/data files
const fortuneFiles = [
  'js/pages/fortune-square.js',
  'js/fortune/tarot-engine.js',
  'js/fortune/tarot-renderer.js',
  'js/fortune/oracle-engine.js',
  'js/fortune/oracle-renderer.js',
  'js/fortune/fortune-machine-engine.js',
  'data/tarot/tarot-deck.js',
  'data/tarot/tarot-spreads.js',
  'data/oracle/oracle-messages.js',
  'data/fortunes/fortune-machines.js',
];
for (const rel of fortuneFiles) {
  const txt = fs.readFileSync(path.join(ROOT, rel), 'utf-8');
  if (/karina/i.test(txt)) errors.push(`Forbidden string "Karina" found in ${rel}`);
}

console.log(`Tarot Deck       : ${TAROT_DECK.length} cards (${majors.length} Major + ${minors.length} Minor) | ${TAROT_SPREADS.length} spreads`);
console.log(`Oracle Corner    : ${ORACLE_MESSAGES.length} messages across ${ORACLE_CATEGORIES.length} categories`);
console.log(`Fortune Machines : ${FORTUNE_MACHINES.length} machines (${interactions.size} unique interactions)`);
console.log(`Validation errors: ${errors.length}`);
if (errors.length > 0) {
  console.error(errors);
  process.exit(1);
}
console.log('STAGE 04 DATA VALIDATION PASSED!');
