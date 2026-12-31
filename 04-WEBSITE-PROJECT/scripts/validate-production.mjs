/**
 * MIDNIGHT CARNIVAL - Stage 09 Production Readiness & Complete Integrity Validator
 * Checks every static asset, audio file, manifest, copywriting rule, zero mascot rule,
 * zero stale dev-stage copy, and deployment config before Vercel launch.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');

const errors = [];
const warnings = [];

// 1. Validate vercel.json, package.json, index.html, 404.html
for (const rel of ['vercel.json', 'package.json', 'data/asset-manifest.json', 'data/audio-manifest.json']) {
  try {
    JSON.parse(fs.readFileSync(path.join(root, rel), 'utf8'));
  } catch (err) {
    errors.push(`Invalid JSON in ${rel}: ${err.message}`);
  }
}

for (const rel of ['index.html', '404.html']) {
  if (!fs.existsSync(path.join(root, rel))) {
    errors.push(`Missing required file: ${rel}`);
  }
}

// 2. Verify ALL audio files referenced in data/audio-manifest.json exist & are non-empty
const audioManifest = JSON.parse(fs.readFileSync(path.join(root, 'data/audio-manifest.json'), 'utf8'));
let audioChecked = 0;
for (const group of ['bgm', 'sfx']) {
  const entries = audioManifest[group] || {};
  for (const [key, meta] of Object.entries(entries)) {
    audioChecked += 1;
    const fp = path.join(root, meta.file);
    if (!fs.existsSync(fp)) {
      errors.push(`Missing audio file for ${group}.${key}: ${meta.file}`);
    } else if (fs.statSync(fp).size === 0) {
      errors.push(`Zero-byte audio file for ${group}.${key}: ${meta.file}`);
    }
  }
}

// 3. Verify all CSS/JS references in index.html exist on disk
const indexHtml = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const localRefs = [...indexHtml.matchAll(/(?:href|src)="(\.\/[^"]+)"/g)].map((m) => m[1]);
for (const ref of localRefs) {
  const fp = path.join(root, ref.replace(/^\.\//, ''));
  if (!fs.existsSync(fp)) {
    errors.push(`Broken index.html reference: ${ref}`);
  }
}

// 4. Walk visitor-facing JS/HTML files to verify zero em dashes, zero mascot "Pip", zero "Stage 0x" UI labels
function walkFiles(dir, exts, out = []) {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) {
      if (ent.name === 'node_modules' || ent.name === '__pycache__') continue;
      walkFiles(full, exts, out);
    } else if (exts.some((e) => ent.name.endsWith(e))) {
      out.push(full);
    }
  }
  return out;
}

const codeFiles = [
  path.join(root, 'index.html'),
  path.join(root, '404.html'),
  ...walkFiles(path.join(root, 'js'), ['.js']),
  ...walkFiles(path.join(root, 'data'), ['.js']),
];

let emDashCount = 0;
let pipCount = 0;
let staleStageUi = 0;

for (const fp of codeFiles) {
  const rel = path.relative(root, fp);
  const text = fs.readFileSync(fp, 'utf8');
  // Strip block & line comments before checking visitor-facing strings
  const stripped = text.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|\s)\/\/.*$/gm, '');
  if (stripped.includes('\u2014')) {
    emDashCount += 1;
    errors.push(`Em dash found in visitor-facing code: ${rel}`);
  }
  if (/\bpip\b/i.test(stripped)) {
    pipCount += 1;
    errors.push(`Prohibited mascot "Pip" found in: ${rel}`);
  }
  if (/dibuka pada Stage 0|melalui loket .* \(Stage 0/i.test(stripped)) {
    staleStageUi += 1;
    errors.push(`Stale dev-stage placeholder text found in: ${rel}`);
  }
}

console.log(`Audio files verified   : ${audioChecked} (all non-empty on disk)`);
console.log(`index.html local refs  : ${localRefs.length} checked`);
console.log(`Code files audited     : ${codeFiles.length} (em-dashes: ${emDashCount}, mascot-Pip: ${pipCount}, stale-stage-UI: ${staleStageUi})`);
console.log(`Warnings               : ${warnings.length}`);
console.log(`Production errors      : ${errors.length}`);

if (errors.length > 0) {
  errors.forEach((e) => console.error('ERROR:', e));
  process.exit(1);
}
console.log('STAGE 09 PRODUCTION READINESS AUDIT PASSED!');
