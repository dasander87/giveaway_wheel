// Renders the app icon source PNGs into assets/ for `npx capacitor-assets generate`.
// Run: node tools/make-icons.mjs
import sharp from 'sharp';
import { mkdirSync, readdirSync, existsSync, readFileSync, writeFileSync } from 'node:fs';

const S = 1024;
const C = S / 2;
const SEGMENTS = ['#ff007f', '#00e5ff', '#7c3aed', '#10b981', '#f59e0b', '#3b82f6', '#f97316', '#ec4899'];

const background = `
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#1e1b4b"/>
      <stop offset="55%" stop-color="#0f172a"/>
      <stop offset="100%" stop-color="#020617"/>
    </linearGradient>
    <radialGradient id="glow" cx="50%" cy="52%" r="50%">
      <stop offset="0%" stop-color="#f59e0b" stop-opacity="0.45"/>
      <stop offset="60%" stop-color="#ec4899" stop-opacity="0.18"/>
      <stop offset="100%" stop-color="#ec4899" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="${S}" height="${S}" fill="url(#bg)"/>
  <rect width="${S}" height="${S}" fill="url(#glow)"/>`;

// Wheel sized to stay inside the adaptive-icon safe zone (inner 66% circle).
function wheel(r) {
  const cy = C + r * 0.06;
  const n = SEGMENTS.length;
  const slices = SEGMENTS.map((col, i) => {
    const a0 = (i / n) * 2 * Math.PI - Math.PI / 2 - Math.PI / n;
    const a1 = a0 + (2 * Math.PI) / n;
    const p = (a) => `${(C + r * Math.cos(a)).toFixed(2)} ${(cy + r * Math.sin(a)).toFixed(2)}`;
    return `<path d="M ${C} ${cy} L ${p(a0)} A ${r} ${r} 0 0 1 ${p(a1)} Z" fill="${col}"/>`;
  }).join('');
  const pegs = SEGMENTS.map((_, i) => {
    const a = (i / n) * 2 * Math.PI - Math.PI / 2 - Math.PI / n;
    const pr = r + r * 0.055;
    return `<circle cx="${(C + pr * Math.cos(a)).toFixed(2)}" cy="${(cy + pr * Math.sin(a)).toFixed(2)}" r="${r * 0.028}" fill="#fff7d6"/>`;
  }).join('');
  const pw = r * 0.2;
  const top = cy - r - r * 0.2;
  return `
    <defs>
      <radialGradient id="hub" cx="35%" cy="30%" r="75%">
        <stop offset="0%" stop-color="#334155"/><stop offset="80%" stop-color="#090d16"/>
      </radialGradient>
      <linearGradient id="gold" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#fde68a"/><stop offset="100%" stop-color="#f59e0b"/>
      </linearGradient>
      <radialGradient id="shine" cx="40%" cy="30%" r="70%">
        <stop offset="0%" stop-color="#ffffff" stop-opacity="0.28"/><stop offset="60%" stop-color="#ffffff" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <circle cx="${C}" cy="${cy + r * 0.05}" r="${r * 1.12}" fill="#000" opacity="0.35"/>
    <circle cx="${C}" cy="${cy}" r="${r * 1.11}" fill="url(#gold)"/>
    <circle cx="${C}" cy="${cy}" r="${r * 1.02}" fill="#0b1020"/>
    ${slices}
    <circle cx="${C}" cy="${cy}" r="${r}" fill="url(#shine)"/>
    ${pegs}
    <circle cx="${C}" cy="${cy}" r="${r * 0.24}" fill="url(#hub)" stroke="url(#gold)" stroke-width="${r * 0.06}"/>
    <path d="M ${C - pw} ${top} L ${C + pw} ${top} L ${C} ${top + pw * 1.9} Z" fill="url(#gold)" stroke="#090d16" stroke-width="${r * 0.025}" stroke-linejoin="round"/>`;
}

const svg = (body) => `<svg xmlns="http://www.w3.org/2000/svg" width="${S}" height="${S}" viewBox="0 0 ${S} ${S}">${body}</svg>`;

mkdirSync('assets', { recursive: true });
const out = [
  ['assets/icon-only.png', svg(background + wheel(330))],     // legacy square/round icon: wheel fills more
  ['assets/icon-foreground.png', svg(wheel(320))],            // adaptive foreground (capacitor-assets insets it 16.7%)
  ['assets/icon-background.png', svg(background)],            // adaptive background
  ['assets/splash.png', svg(background + wheel(200))],
  ['assets/splash-dark.png', svg(background + wheel(200))],
];
for (const [file, s] of out) {
  const big = file.includes('splash');
  await sharp(Buffer.from(s), { density: big ? 72 * 2732 / S : 72 }).png().toFile(file);
  console.log('wrote', file);
}

// Write the Android launcher icons directly, at the sizes already in res/
// (capacitor-assets hits a Windows file-lock bug and can leave them stale).
const res = 'android/app/src/main/res';
const circle = (n) => Buffer.from(`<svg width="${n}" height="${n}"><circle cx="${n / 2}" cy="${n / 2}" r="${n / 2}"/></svg>`);
const sources = {
  'ic_launcher.png': 'assets/icon-only.png',
  'ic_launcher_round.png': 'assets/icon-only.png',
  'ic_launcher_foreground.png': 'assets/icon-foreground.png',
  'ic_launcher_background.png': 'assets/icon-background.png',
};
let count = 0;
for (const dir of readdirSync(res).filter((d) => d.startsWith('mipmap-') && !d.includes('anydpi'))) {
  for (const [name, src] of Object.entries(sources)) {
    const target = `${res}/${dir}/${name}`;
    if (!existsSync(target)) continue;
    const { width } = await sharp(readFileSync(target)).metadata();
    let buf = await sharp(src).resize(width, width).png().toBuffer();
    if (name === 'ic_launcher_round.png') {
      buf = await sharp(buf).composite([{ input: circle(width), blend: 'dest-in' }]).png().toBuffer();
    }
    writeFileSync(target, buf);
    count++;
  }
}
console.log(`updated ${count} launcher icons`);


