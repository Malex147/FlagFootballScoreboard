// Runs after `expo export -p web`. Prepares dist/ for GitHub Pages:
//  - adds the PWA manifest, theme color and Apple icon to index.html
//  - copies index.html to 404.html so deep links (e.g. /acta/abc) load the app
//  - writes the file list and a version into the service worker
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

// Run from the project root (npm run build:web does this).
const dist = path.resolve('dist');
const base = (process.env.EXPO_BASE_URL || '').replace(/\/$/, '');

const indexPath = path.join(dist, 'index.html');
let html = fs.readFileSync(indexPath, 'utf8');

const head = [
  `<link rel="manifest" href="${base}/manifest.json">`,
  '<meta name="theme-color" content="#0B0F14">',
  '<meta name="mobile-web-app-capable" content="yes">',
  '<meta name="apple-mobile-web-app-capable" content="yes">',
  '<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">',
  `<link rel="apple-touch-icon" href="${base}/icons/icon-192.png">`,
].join('');

html = html
  .replace(/<html lang="[^"]*"/, '<html lang="es"')
  .replace(/<title>[^<]*<\/title>/, '<title>FlagScore</title>')
  .replace('</head>', `${head}</head>`);
fs.writeFileSync(indexPath, html);
fs.writeFileSync(path.join(dist, '404.html'), html);

// Every file except the worker itself and 404.html, as paths relative to the worker.
const files = [];
(function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full);
    else files.push(path.relative(dist, full).split(path.sep).join('/'));
  }
})(dist);
// The bundle ships every @expo/vector-icons font; the app draws its own icons and uses none.
const unusedFont = (f) => f.includes('/Fonts/');
const precache = files.filter((f) => f !== 'sw.js' && f !== '404.html' && !f.endsWith('.map') && !unusedFont(f));

const hash = crypto.createHash('sha256');
for (const f of [...precache].sort((a, b) => a.localeCompare(b))) hash.update(f).update(fs.readFileSync(path.join(dist, f)));
const version = hash.digest('hex').slice(0, 10);

const swPath = path.join(dist, 'sw.js');
const sw = fs
  .readFileSync(swPath, 'utf8')
  .replace('__VERSION__', version)
  .replace('/* __PRECACHE__ */', precache.map((f) => JSON.stringify(`./${f}`)).join(', '));
fs.writeFileSync(swPath, sw);

// GitHub Pages runs Jekyll by default, which hides folders starting with "_".
fs.writeFileSync(path.join(dist, '.nojekyll'), '');

console.log(`Web build ready: ${precache.length} files cached offline (version ${version}), base "${base || '/'}".`);
