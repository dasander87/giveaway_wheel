// Play Console listing images: 512x512 app icon and 1024x500 feature graphic.
// Run: node tools/make-store-assets.mjs  (after tools/make-icons.mjs)
import sharp from 'sharp';
import { mkdirSync } from 'node:fs';

mkdirSync('store', { recursive: true });

await sharp('assets/icon-only.png').resize(512, 512).png().toFile('store/play-icon-512.png');

const W = 1024, H = 500;
const bg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#1e1b4b"/><stop offset="55%" stop-color="#0f172a"/><stop offset="100%" stop-color="#020617"/>
    </linearGradient>
    <radialGradient id="glow" cx="78%" cy="50%" r="45%">
      <stop offset="0%" stop-color="#f59e0b" stop-opacity="0.45"/><stop offset="100%" stop-color="#ec4899" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="txt" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#fbbf24"/><stop offset="50%" stop-color="#f97316"/><stop offset="100%" stop-color="#ec4899"/>
    </linearGradient>
  </defs>
  <rect width="${W}" height="${H}" fill="url(#bg)"/>
  <rect width="${W}" height="${H}" fill="url(#glow)"/>
  <text x="64" y="215" font-family="Segoe UI, Arial, sans-serif" font-size="78" font-weight="900" fill="#ffffff">Giveaway</text>
  <text x="64" y="300" font-family="Segoe UI, Arial, sans-serif" font-size="78" font-weight="900" fill="url(#txt)">Wheel</text>
  <text x="66" y="352" font-family="Segoe UI, Arial, sans-serif" font-size="27" font-weight="600" fill="#cbd5e1">Spin. Pick a winner. Last Man Standing.</text>
</svg>`;

// Wheel art from the transparent icon foreground, placed on the right.
const wheel = await sharp('assets/icon-foreground.png').resize(460, 460).png().toBuffer();
await sharp(Buffer.from(bg))
  .composite([{ input: wheel, left: W - 460 - 40, top: 20 }])
  .png()
  .toFile('store/play-feature-1024x500.png');

console.log('wrote store/play-icon-512.png, store/play-feature-1024x500.png');
