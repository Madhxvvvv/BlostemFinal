import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CLIENT = path.join(__dirname, '../../client/src');

let passed = 0, failed = 0;

function test(name, fn) {
  try { fn(); console.log(`  ✓ ${name}`); passed++; }
  catch (e) { console.error(`  ✗ ${name}: ${e.message}`); failed++; }
}

function fileExists(relPath) {
  return fs.existsSync(path.join(__dirname, relPath));
}

function fileContains(relPath, str) {
  const content = fs.readFileSync(path.join(__dirname, relPath), 'utf8');
  return content.includes(str);
}

console.log('\n── M5 File Existence Tests ──');

const files = [
  '../../client/vite.config.js',
  '../../client/index.html',
  '../../client/src/main.jsx',
  '../../client/src/App.jsx',
  '../../client/src/index.css',
  '../../client/src/api/generate.js',
  '../../client/src/components/SearchBar.jsx',
  '../../client/src/components/Timer.jsx',
  '../../client/src/components/StatusBar.jsx',
  '../../client/src/components/BattlecardView.jsx',
  '../../client/src/components/DownloadButton.jsx',
];

files.forEach((f) => {
  test(`exists: ${f.replace('../../', '')}`, () => {
    if (!fileExists(f)) throw new Error(`Missing: ${f}`);
  });
});

console.log('\n── M5 Content Tests ──');

test('vite.config.js has proxy to :5000', () =>
  { if (!fileContains('../../client/vite.config.js', '5000')) throw new Error('No proxy to 5000'); });

test('App.jsx has all state values', () => {
  ['idle', 'loading', 'done', 'error'].forEach((s) => {
    if (!fileContains('../../client/src/App.jsx', s)) throw new Error(`Missing state: ${s}`);
  });
});

test('generate.js exports generateBattlecard', () =>
  { if (!fileContains('../../client/src/api/generate.js', 'generateBattlecard')) throw new Error(); });

test('generate.js exports getPdfUrl', () =>
  { if (!fileContains('../../client/src/api/generate.js', 'getPdfUrl')) throw new Error(); });

test('generate.js exports getStreamUrl', () =>
  { if (!fileContains('../../client/src/api/generate.js', 'getStreamUrl')) throw new Error(); });

test('SearchBar.jsx has input and button', () => {
  const c = fs.readFileSync(path.join(CLIENT, 'components/SearchBar.jsx'), 'utf8');
  if (!c.includes('<input') || !c.includes('<button')) throw new Error('Missing input or button');
});

test('Timer.jsx uses setInterval', () =>
  { if (!fileContains('../../client/src/components/Timer.jsx', 'setInterval')) throw new Error(); });

test('StatusBar.jsx uses EventSource', () =>
  { if (!fileContains('../../client/src/components/StatusBar.jsx', 'EventSource')) throw new Error(); });

test('BattlecardView.jsx renders overview section', () =>
  { if (!fileContains('../../client/src/components/BattlecardView.jsx', 'Overview')) throw new Error(); });

test('DownloadButton.jsx uses getPdfUrl', () =>
  { if (!fileContains('../../client/src/components/DownloadButton.jsx', 'getPdfUrl')) throw new Error(); });

test('index.css has fadeUp animation', () =>
  { if (!fileContains('../../client/src/index.css', 'fadeUp')) throw new Error(); });

console.log(`\nM5 Results: ${passed} passed, ${failed} failed`);