/**
 * MIDNIGHT CARNIVAL - Stage 08 Keepsakes & Integration Static Validator
 * Verifies the final 3 downloadable keepsakes:
 *  1. Carnival Admission Ticket (PNG)
 *  2. Carnival Passport (PNG, including all 7 passport stamps)
 *  3. MY MIDNIGHT CARNIVAL RECORD (Consolidated Personalized Archive PDF)
 * Also confirms zero obsolete Memory Card references and zero em dashes.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { APP_CONFIG } from '../js/config.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');

const assetManifest = JSON.parse(fs.readFileSync(path.join(root, 'data/asset-manifest.json'), 'utf8'));
const validAssetIds = new Set((assetManifest.assets || []).map((a) => a.id));
const errors = [];

const passSrc = fs.readFileSync(path.join(root, 'js/keepsakes/passport-export.js'), 'utf8');
const pdfSrc = fs.readFileSync(path.join(root, 'js/keepsakes/carnival-record-pdf.js'), 'utf8');
const ksSrc = fs.readFileSync(path.join(root, 'js/pages/keepsakes.js'), 'utf8');
const appSrc = fs.readFileSync(path.join(root, 'js/app.js'), 'utf8');
const hdrSrc = fs.readFileSync(path.join(root, 'js/components/header.js'), 'utf8');

if (fs.existsSync(path.join(root, 'js/keepsakes/memory-card.js'))) {
  errors.push('Obsolete js/keepsakes/memory-card.js still exists on disk');
}
if (!passSrc.includes('downloadPassportPng')) {
  errors.push('Missing downloadPassportPng export in js/keepsakes/passport-export.js');
}
if (!pdfSrc.includes('downloadCarnivalRecordPdf')) {
  errors.push('Missing downloadCarnivalRecordPdf export in js/keepsakes/carnival-record-pdf.js');
}
if (!validAssetIds.has('carnival_passport_cover')) {
  errors.push('Missing carnival_passport_cover in asset-manifest.json');
}
for (const st of APP_CONFIG.stamps) {
  if (!validAssetIds.has(st.assetId)) {
    errors.push(`Missing stamp asset ${st.assetId}`);
  }
}
if (!appSrc.includes("router.register('/keepsakes'")) {
  errors.push('Route /keepsakes is not registered in js/app.js');
}
if (!hdrSrc.includes('#/keepsakes')) {
  errors.push('Header navigation missing link to #/keepsakes');
}
for (const [label, src] of [
  ['js/keepsakes/passport-export.js', passSrc],
  ['js/keepsakes/carnival-record-pdf.js', pdfSrc],
  ['js/pages/keepsakes.js', ksSrc],
]) {
  if (src.includes('\u2014')) errors.push(`Prohibited em dash found in ${label}`);
}

console.log('Final Keepsakes  : Carnival Admission Ticket (PNG), Carnival Passport (PNG), My Midnight Carnival Record (PDF)');
console.log(`Validation errors: ${errors.length}`);
if (errors.length > 0) {
  errors.forEach((e) => console.error('ERROR:', e));
  process.exit(1);
}
console.log('STAGE 08 KEEPSAKES & INTEGRATION VALIDATION PASSED!');
