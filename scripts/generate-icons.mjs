import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const __dirname = dirname(fileURLToPath(import.meta.url));
const outDir = resolve(__dirname, '..', 'public', 'icons');
mkdirSync(outDir, { recursive: true });

function createIconSvg(paddingScale = 1) {
  const size = 512;
  const center = size / 2;
  const offset = ((1 - paddingScale) * size) / 2;

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#0B0C10"/>
      <stop offset="100%" stop-color="#141824"/>
    </linearGradient>
    <linearGradient id="coral" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#FF4D6D"/>
      <stop offset="100%" stop-color="#E11D48"/>
    </linearGradient>
    <linearGradient id="cyan" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#38BDF8"/>
      <stop offset="100%" stop-color="#2563EB"/>
    </linearGradient>
  </defs>

  <!-- Opaque base required for iOS apple-touch-icon -->
  <rect width="512" height="512" fill="url(#bg)"/>

  <g transform="translate(${offset}, ${offset}) scale(${paddingScale})">
    <!-- Top option card (Coral) -->
    <rect x="64" y="64" width="384" height="176" rx="44" fill="url(#coral)"/>
    <!-- Stylized A/Choice bar lines (EN/RU stack hint) -->
    <rect x="116" y="114" width="210" height="22" rx="11" fill="#FFF1F2" opacity="0.96"/>
    <rect x="116" y="152" width="150" height="16" rx="8" fill="#FFE4E6" opacity="0.72"/>
    <circle cx="384" cy="144" r="24" fill="#0B0C10" fill-opacity="0.22"/>
    <path d="M374 144l7 7 15-15" stroke="#FFFFFF" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" fill="none"/>

    <!-- Bottom option card (Cyan) -->
    <rect x="64" y="272" width="384" height="176" rx="44" fill="url(#cyan)"/>
    <rect x="116" y="328" width="232" height="22" rx="11" fill="#F0F9FF" opacity="0.96"/>
    <rect x="116" y="366" width="168" height="16" rx="8" fill="#E0F2FE" opacity="0.72"/>
    <circle cx="384" cy="358" r="24" fill="#0B0C10" fill-opacity="0.22"/>

    <!-- Center VS divider ring -->
    <circle cx="${center}" cy="${center}" r="48" fill="#0B0C10" stroke="#1E293B" stroke-width="6"/>
    <!-- Geometric VS glyph inside badge -->
    <path d="M227 244l13 26 13-26" stroke="#FF4D6D" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
    <path d="M284 247c-3-5-18-5-18 2 0 7 19 8 19 15 0 8-16 8-21 3" stroke="#38BDF8" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
  </g>
</svg>`;
}

const standardSvg = createIconSvg(1);
const maskableSvg = createIconSvg(0.76);

writeFileSync(resolve(outDir, 'favicon.svg'), standardSvg, 'utf8');

const targets = [
  { file: 'apple-touch-icon-180.png', size: 180, svg: standardSvg },
  { file: 'pwa-192.png', size: 192, svg: standardSvg },
  { file: 'pwa-512.png', size: 512, svg: standardSvg },
  { file: 'pwa-maskable-512.png', size: 512, svg: maskableSvg },
];

await Promise.all(
  targets.map(({ file, size, svg }) =>
    sharp(Buffer.from(svg))
      .resize(size, size)
      .flatten({ background: '#0B0C10' })
      .png({ compressionLevel: 9 })
      .toFile(resolve(outDir, file))
  )
);

console.log(`Generated ${targets.length} opaque PNG icons + favicon.svg in ${outDir}`);
