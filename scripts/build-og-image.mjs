import { Resvg } from '@resvg/resvg-js';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const projectRoot = resolve(__dirname, '..');
const out = resolve(projectRoot, 'public/og-image.png');
const seed = JSON.parse(readFileSync(resolve(projectRoot, 'src/data/itch-updates-seed.json'), 'utf8'));
const counterSvgRaw = readFileSync(resolve(projectRoot, 'public/counter-rw.svg'), 'utf8');
const counterInner = counterSvgRaw
  .replace(/^[\s\S]*?<svg[^>]*>/, '')
  .replace(/<\/svg>\s*$/, '');

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <!-- Archival cool-light SPI stock ground -->
  <rect width="1200" height="630" fill="#f4f4f0"/>

  <!-- Simonsen top dateline strip -->
  <rect x="0" y="0" width="1200" height="46" fill="#262326"/>
  <rect x="0" y="46" width="1200" height="5" fill="#066a7a"/>
  <text x="64" y="29" font-family="Liberation Sans, Helvetica Neue, Arial, sans-serif" font-size="14" font-weight="700" letter-spacing="1.8" fill="#f4f4f0">THE TIME IS: DEC 2026  |  CONFLICT SIMULATIONS LLC  |  BROOKLYN, NY</text>
  <text x="1136" y="29" text-anchor="end" font-family="Liberation Mono, Menlo, Consolas, monospace" font-size="14" font-weight="700" letter-spacing="1.2" fill="#c9d277">UNIT RW-26</text>

  <!-- Crisp pure-white inner sheet with 2px ink border -->
  <rect x="64" y="84" width="1072" height="474" fill="#fefefe" stroke="#262326" stroke-width="2"/>
  <rect x="64" y="84" width="1072" height="42" fill="#066a7a"/>
  <text x="88" y="111" font-family="Liberation Sans, Helvetica Neue, Arial, sans-serif" font-size="15" font-weight="700" letter-spacing="1.6" fill="#fefefe">[0.0] DESIGNER DOSSIER &amp; LIVE STUDIO DISPATCH</text>
  <text x="1112" y="111" text-anchor="end" font-family="Liberation Mono, Menlo, Consolas, monospace" font-size="14" font-weight="700" fill="#c9d277">40°41'N</text>

  <!-- Deluxe Die-Cut SPI Teal & Archival Counter Mark -->
  <g transform="translate(96, 168) scale(2.28)">
    ${counterInner}
  </g>

  <!-- Masthead Typography -->
  <text x="360" y="264" font-family="Liberation Sans, Helvetica Neue, Arial, sans-serif" font-size="94" font-weight="700" letter-spacing="-1.5" fill="#262326">RAY WEISS</text>
  <text x="364" y="318" font-family="Liberation Serif, Georgia, serif" font-size="30" font-weight="400" fill="#262326">Brooklyn wargame designer, running four businesses.</text>

  <!-- Ruled 3-column metrics strip -->
  <line x1="360" y1="358" x2="1104" y2="358" stroke="#777777" stroke-width="1.5"/>

  <g transform="translate(360, 380)">
    <rect x="0" y="0" width="232" height="76" fill="#f4f4f0" stroke="#262326" stroke-width="1.2"/>
    <rect x="0" y="0" width="8" height="76" fill="#066a7a"/>
    <text x="20" y="33" font-family="Liberation Mono, Menlo, Consolas, monospace" font-size="21" font-weight="700" fill="#262326">${seed.gameCount} TITLES</text>
    <text x="20" y="58" font-family="Liberation Sans, Helvetica Neue, Arial, sans-serif" font-size="13" font-weight="700" letter-spacing="0.8" fill="#535353">LIVE ON ITCH.IO</text>

    <rect x="252" y="0" width="240" height="76" fill="#f4f4f0" stroke="#262326" stroke-width="1.2"/>
    <rect x="252" y="0" width="8" height="76" fill="#c9d277"/>
    <text x="272" y="33" font-family="Liberation Mono, Menlo, Consolas, monospace" font-size="21" font-weight="700" fill="#262326">GAME UPDATES</text>
    <text x="272" y="58" font-family="Liberation Sans, Helvetica Neue, Arial, sans-serif" font-size="13" font-weight="700" letter-spacing="0.8" fill="#535353">AUTOMATED DEVLOG FEED</text>

    <rect x="512" y="0" width="232" height="76" fill="#f4f4f0" stroke="#262326" stroke-width="1.2"/>
    <rect x="512" y="0" width="8" height="76" fill="#262326"/>
    <text x="532" y="33" font-family="Liberation Mono, Menlo, Consolas, monospace" font-size="21" font-weight="700" fill="#262326">COMMISSIONS</text>
    <text x="532" y="58" font-family="Liberation Sans, Helvetica Neue, Arial, sans-serif" font-size="13" font-weight="700" letter-spacing="0.8" fill="#535353">WARGAME MODULES &amp; AI</text>
  </g>

  <!-- Bottom rule + colophon -->
  <line x1="64" y1="504" x2="1136" y2="504" stroke="#262326" stroke-width="1.5"/>
  <rect x="88" y="519" width="176" height="24" fill="#c9d277"/>
  <text x="176" y="536" text-anchor="middle" font-family="Liberation Mono, Menlo, Consolas, monospace" font-size="13" font-weight="700" fill="#262326">WARGAMES &amp; TOOLS</text>
  <text x="1112" y="537" text-anchor="end" font-family="Liberation Mono, Menlo, Consolas, monospace" font-size="19" font-weight="700" fill="#262326">lerugray.github.io</text>
</svg>`;

const resvg = new Resvg(svg, {
  fitTo: { mode: 'width', value: 1200 },
  font: {
    loadSystemFonts: true,
  },
});

const png = resvg.render().asPng();
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, png);
console.log(`Wrote ${out} (${png.length} bytes)`);
