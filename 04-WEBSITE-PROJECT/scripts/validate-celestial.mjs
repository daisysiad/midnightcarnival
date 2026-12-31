#!/usr/bin/env node
/**
 * MIDNIGHT CARNIVAL — Stage 05 Celestial Hill Static & Data Validator
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { CARNIVAL_CONSTELLATIONS } from '../data/stars/constellations.js';
import { PLANETARIUM_TOPICS } from '../data/stars/planetarium-topics.js';
import { getStarById, getStarByNumber, STARS_365 } from '../data/stars/stars-365.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/asset-manifest.json'), 'utf-8'));
const manifestIds = new Set(manifest.assets.map((a) => a.id));

const errors = [];

// 1. Validate 365 Stars
if (STARS_365.length !== 365) errors.push(`Expected 365 stars, found ${STARS_365.length}`);
const idSet = new Set();
const nameSet = new Set();
const constMap = new Map(CARNIVAL_CONSTELLATIONS.map((c) => [c.id, c]));

STARS_365.forEach((s, i) => {
  const expId = String(i + 1).padStart(3, '0');
  if (s.id !== expId || s.number !== i + 1) errors.push(`Star index ${i} mismatch: id=${s.id}, number=${s.number}`);
  if (idSet.has(s.id)) errors.push(`Duplicate star ID: ${s.id}`);
  idSet.add(s.id);
  if (nameSet.has(s.name)) errors.push(`Duplicate star name: ${s.name}`);
  nameSet.add(s.name);
  if (!constMap.has(s.constellationId)) errors.push(`Star ${s.id} unknown constellationId: ${s.constellationId}`);
  if (!manifestIds.has(s.illustrationId)) errors.push(`Star ${s.id} missing illustrationId in manifest: ${s.illustrationId}`);
  if (!s.message || !s.funFact || !s.discoveryPrompt) errors.push(`Star ${s.id} missing copy field`);
});

if (!getStarById('001') || !getStarByNumber(365)) errors.push('Lookup helpers failed for 001 / 365');

// 2. Validate 8 Constellations cover 1..365 with zero gaps/overlaps
if (CARNIVAL_CONSTELLATIONS.length !== 8) errors.push(`Expected 8 constellations, found ${CARNIVAL_CONSTELLATIONS.length}`);
const covered = new Set();
CARNIVAL_CONSTELLATIONS.forEach((c) => {
  if (!manifestIds.has(c.assetId)) errors.push(`Constellation ${c.id} missing assetId: ${c.assetId}`);
  if (!Array.isArray(c.nodes) || c.nodes.length < 5) errors.push(`Constellation ${c.id} invalid nodes`);
  if (!Array.isArray(c.edges) || c.edges.length < 4) errors.push(`Constellation ${c.id} invalid edges`);
  for (let n = c.starRange[0]; n <= c.starRange[1]; n += 1) {
    if (covered.has(n)) errors.push(`Overlapping constellation range at star ${n}`);
    covered.add(n);
  }
});
if (covered.size !== 365) errors.push(`Constellations cover ${covered.size}/365 stars`);

// 3. Validate 6 Real Astronomy Planetarium Topics
if (PLANETARIUM_TOPICS.length !== 6) errors.push(`Expected 6 Planetarium topics, found ${PLANETARIUM_TOPICS.length}`);
const solar = PLANETARIUM_TOPICS.find((t) => t.id === 'solar-system');
if (!solar || solar.planets.length !== 8) errors.push('Solar system topic must have 8 real planets');
const moon = PLANETARIUM_TOPICS.find((t) => t.id === 'moon-phases');
if (!moon || moon.phases.length !== 8) errors.push('Moon phases topic must have 8 phases');

// 4. Required Stage 05 manifest assets
for (const aid of ['scene_15_celestial_hill_building', 'scene_16_celestial_observatory_interior', 'star_365th_master', 'frame_vintage_certificate', 'orn_brass_telescope', 'orn_mini_constellation']) {
  if (!manifestIds.has(aid)) errors.push(`Missing required Celestial Hill asset in manifest: ${aid}`);
}

console.log(`365 Stars       : ${STARS_365.length} entries (${idSet.size} unique IDs, ${nameSet.size} unique names)`);
console.log(`Constellations  : ${CARNIVAL_CONSTELLATIONS.length} carnival constellations covering ${covered.size}/365 stars`);
console.log(`Planetarium     : ${PLANETARIUM_TOPICS.length} real astronomy science modules`);
console.log(`Validation errors: ${errors.length}`);
if (errors.length > 0) {
  errors.slice(0, 20).forEach((e) => console.error('  ERROR:', e));
  process.exit(1);
}
console.log('STAGE 05 DATA VALIDATION PASSED!');
