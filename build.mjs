/* build: one name in brand.config.js, everything else follows.
   node build.mjs
   writes app.js, manifest.json, the title/apple title in index.html, and every icon size. */
import fs from 'fs';
import path from 'path';
import { execFileSync } from 'child_process';
import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const B = require('./brand.config.js');
const HERE = path.dirname(new URL(import.meta.url).pathname);
process.chdir(HERE);

const DED = B.dedication.join(' ');
const NOTE = `${B.name}: مصحفك وأذكارك ومواقيت صلاتك في مكان واحد. الصور توضيحية وليست لأماكن أو كتب بعينها. النصوص من مصادر مفتوحة (quran.com بيانات alquran.cloud، hisnmuslim.com، fawazahmed0/hadith-api). التفسير والتلاوة يحتاجان إنترنت.`;

/* ---------- 1 · app.js from the tokenised source ---------- */
let app = fs.readFileSync('app.src.js', 'utf8');
const tokens = {
  '{{NAME}}': B.name,
  '{{LATIN}}': B.latin,
  '{{DED}}': DED,
  '{{SPLASH_SUB}}': B.dedication[0],
  '{{NOTE}}': NOTE,
  '{{ICS_FILE}}': `${B.slug}-prayer-times.ics`,
  '{{SETTINGS_KEY}}': `${B.slug}.settings.v1`
};
for (const [k, v] of Object.entries(tokens)) app = app.split(k).join(v);
if (/\{\{[A-Z_]+\}\}/.test(app)) throw new Error('unreplaced token left in app.js');
fs.writeFileSync('app.js', app);

/* ---------- 2 · manifest ---------- */
const manifest = {
  id: './',
  name: B.name,
  short_name: B.name,
  description: B.description,
  lang: 'ar',
  dir: 'rtl',
  start_url: './index.html',
  scope: './',
  display: 'standalone',
  orientation: 'any',
  background_color: B.backgroundColor,
  theme_color: B.themeColor,
  icons: [
    { src: 'icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
    { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
    { src: 'icon-maskable-192.png', sizes: '192x192', type: 'image/png', purpose: 'maskable' },
    { src: 'icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }
  ]
};
fs.writeFileSync('manifest.json', JSON.stringify(manifest));

/* ---------- 3 · index.html head ---------- */
let html = fs.readFileSync('index.html', 'utf8');
html = html.replace(/<title>.*?<\/title>/, `<title>${B.name}</title>`);
html = html.replace(/(<meta name="apple-mobile-web-app-title" content=")[^"]*(")/, `$1${B.name}$2`);
html = html.replace(/(<meta name="theme-color" content=")[^"]*(")/, `$1${B.themeColor}$2`);
fs.writeFileSync('index.html', html);

/* ---------- 4 · icons: gold name on black, one file per size ---------- */
const font = fs.readFileSync('fonts/aref-700.woff2').toString('base64');
function iconHTML(size, scale) {
  const fs2 = Math.round(size * scale);
  return `<!doctype html><meta charset="utf-8"><style>
@font-face{font-family:AR;src:url(data:font/woff2;base64,${font}) format('woff2');font-weight:700}
html,body{margin:0;padding:0;height:100%;background:${B.icon.field};overflow:hidden}
.c{width:100vw;height:100vh;display:flex;align-items:center;justify-content:center}
.t{font-family:AR;font-weight:700;color:${B.icon.gold};font-size:${fs2}px;line-height:1;position:relative;top:-4vh}
</style><div class="c"><div class="t">${B.name}</div></div>`;
}
const CHROME = '/usr/bin/google-chrome';
function render(file, size, out) {
  fs.writeFileSync(file, iconHTML(size, arguments[3]));
  execFileSync(CHROME, [
    '--headless=new', '--disable-gpu', '--no-sandbox', '--hide-scrollbars',
    '--force-device-scale-factor=1', '--window-size=' + size + ',' + size,
    '--virtual-time-budget=1200', '--screenshot=' + path.resolve(out),
    'file://' + path.resolve(file)
  ], { stdio: 'ignore' });
}
const tmp = '/tmp/siraj-icon.html';
render(tmp, 512, 'icon-512.png', B.icon.scale);
render(tmp, 192, 'icon-192.png', B.icon.scale);
render(tmp, 180, 'icon-180.png', B.icon.scale);
render(tmp, 512, 'icon-maskable-512.png', B.icon.scale * B.icon.maskableScale);
render(tmp, 192, 'icon-maskable-192.png', B.icon.scale * B.icon.maskableScale);

/* ---------- 5 · service worker version ---------- */
let sw = fs.readFileSync('sw.js', 'utf8');
sw = sw.replace(/const CORE = \[([^\]]*)\];/, (m, inner) => {
  const items = inner.split(',').map((s) => s.trim()).filter(Boolean);
  const seen = new Set(); const out = [];
  for (const it of items) { const k = it.replace(/^['"]|['"]$/g, ''); if (seen.has(k)) continue; seen.add(k); out.push(it); }
  return `const CORE = [${out.join(', ')}];`;
});
sw = sw.replace(/const V = '[^']*';/, (m) => (/const V = '([^']*)'/.exec(m)[1].indexOf(B.slug + '-app-v') === 0 ? m : `const V = '${B.slug}-app-v1'`));
fs.writeFileSync('sw.js', sw);

console.log('built', B.name, '| icons ok | manifest ok | title ok | sw', /const V = '([^']*)'/.exec(sw)[1]);
