// Draws the 1200x630 link previews for the Jim Dunnigan pages: one for the section from the first
// section photograph, one for every item that has a picture. Finished ones are kept, stale ones
// removed.
//
//   node scripts/dunnigan-previews.mjs
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { inflateSync } from 'node:zlib';
import { Resvg } from '@resvg/resvg-js';
import sharp from 'sharp';
import {
  hiddenData,
  itemCard,
  loadCatalog,
  pictureDir,
  previewName,
  sectionCard,
} from '../src/lib/dunnigan-catalog.mjs';
import { runCommand } from './dunnigan-write.mjs';

const WIDTH = 1200;
const HEIGHT = 630;
// SPI Light, from src/styles/tokens.css.
const COLOR = {
  stock: '#f4f4f0',
  panel: '#fefefe',
  ink: '#262326',
  teal: '#066a7a',
  chart: '#c9d277',
  muted: '#535353',
};

/** The site ships its type as woff, resvg reads only ttf: the same tables, unpacked. */
function woffToTtf(woff) {
  const count = woff.readUInt16BE(12);
  const head = Buffer.alloc(12 + count * 16);
  head.writeUInt32BE(woff.readUInt32BE(4), 0);
  head.writeUInt16BE(count, 4);
  const power = Math.floor(Math.log2(count));
  head.writeUInt16BE(2 ** power * 16, 6);
  head.writeUInt16BE(power, 8);
  head.writeUInt16BE((count - 2 ** power) * 16, 10);
  const parts = [head];
  let offset = head.length;
  for (let index = 0; index < count; index += 1) {
    const entry = 44 + index * 20;
    const [at, packed, length] = [4, 8, 12].map((field) => woff.readUInt32BE(entry + field));
    const raw = woff.subarray(at, at + packed);
    const table = packed < length ? inflateSync(raw) : raw;
    const row = 12 + index * 16;
    woff.copy(head, row, entry, entry + 4);
    woff.copy(head, row + 4, entry + 16, entry + 20);
    head.writeUInt32BE(offset, row + 8);
    head.writeUInt32BE(length, row + 12);
    const padded = Buffer.concat([table, Buffer.alloc((4 - (length % 4)) % 4)]);
    parts.push(padded);
    offset += padded.length;
  }
  return Buffer.concat(parts);
}

function unpackFonts(dir) {
  const files = [
    'ibm-plex-sans/files/ibm-plex-sans-latin-700-normal',
    'ibm-plex-sans/files/ibm-plex-sans-latin-ext-700-normal',
    'newsreader/files/newsreader-latin-500-normal',
    'newsreader/files/newsreader-latin-ext-500-normal',
  ];
  return files.map((file) => {
    const path = join(dir, `${file.split('/').at(-1)}.ttf`);
    writeFileSync(
      path,
      woffToTtf(readFileSync(resolve('node_modules/@fontsource', `${file}.woff`)))
    );
    return path;
  });
}

const escape = (text) =>
  text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const SANS = `font-family="IBM Plex Sans" font-weight="700"`;
// The family name as this font file itself gives it.
const SERIF = `font-family="Newsreader Medium" font-weight="500"`;

function makeType(fontFiles) {
  const font = { fontFiles, loadSystemFonts: false, defaultFontFamily: 'IBM Plex Sans' };
  const svg = (body) =>
    `<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}">${body}</svg>`;
  const width = (text, face, size) =>
    new Resvg(svg(`<text x="0" y="200" ${face} font-size="${size}">${escape(text)}</text>`), {
      font,
    }).getBBox()?.width ?? 0;
  /** Breaks the text into lines; null when it needs more than `most` or one word is too wide. */
  const wrap = (text, face, size, room, most) => {
    const lines = [''];
    for (const word of text.split(' ')) {
      const longer = `${lines.at(-1)} ${word}`.trim();
      if (width(longer, face, size) <= room) lines[lines.length - 1] = longer;
      else if (width(word, face, size) > room) return null;
      else lines.push(word);
    }
    // No word stands alone on the last line when the line above can spare one.
    const above = lines.at(-2)?.split(' ') ?? [];
    if (above.length > 1 && !lines.at(-1).includes(' ')) {
      const longer = `${above.at(-1)} ${lines.at(-1)}`;
      if (width(longer, face, size) <= room)
        lines.splice(-2, 2, above.slice(0, -1).join(' '), longer);
    }
    return lines.length <= most ? lines : null;
  };
  /** The largest size that fits, else the smallest size cut at a word with three dots. */
  const fit = (text, face, sizes, room) => {
    for (const [size, most] of sizes) {
      const lines = wrap(text, face, size, room, most);
      if (lines) return { size, lines };
    }
    const [size, most] = sizes.at(-1);
    let words = text.split(' ').map((word) => (word.length > 18 ? `${word.slice(0, 17)}…` : word));
    let lines = null;
    while (!lines && words.length > 1) {
      words = words.slice(0, -1);
      lines = wrap(`${words.join(' ').replace(/[,;:.]$/, '')}…`, face, size, room, most);
    }
    return { size, lines: lines ?? [words[0]] };
  };
  const draw = (body) => new Resvg(svg(body), { font }).render().asPng();
  return { fit, draw };
}

async function drawCard(card, type) {
  const section = card.number === 'section';
  const picture = join(pictureDir(), card.picture);
  // The section photograph fills its side at full height and nobody in it is cut. An item picture
  // is shown whole, whatever its shape. No letter ever lies on a photograph.
  const shape = await sharp(picture).metadata();
  const photoWidth = section
    ? Math.min(690, Math.round((HEIGHT * shape.width) / shape.height))
    : 600;
  const photo = section
    ? await sharp(picture).resize({ width: photoWidth, height: HEIGHT, fit: 'cover' }).toBuffer()
    : await sharp(picture)
        .resize({ width: photoWidth - 48, height: HEIGHT - 48, fit: 'inside' })
        .toBuffer();
  const { width, height } = await sharp(photo).metadata();

  const left = photoWidth + 36;
  const room = WIDTH - left - 32;
  const title = type.fit(
    section ? card.title.toUpperCase() : card.title,
    SANS,
    section
      ? [[68, 4]]
      : [
          [68, 3],
          [58, 4],
          [48, 5],
          [42, 6],
        ],
    room
  );
  const line = type.fit(
    card.line,
    SERIF,
    section
      ? [[40, 3]]
      : [
          [36, 2],
          [32, 3],
        ],
    room
  );
  const titleStep = title.size * 1.06;
  const lineStep = line.size * 1.2;
  const block = title.lines.length * titleStep + 34 + line.lines.length * lineStep;
  const top = 74 + (HEIGHT - 74 - block) / 2;
  const rows = (lines, step, start) =>
    lines
      .map(
        (text, index) => `<tspan x="${left}" y="${start + index * step}">${escape(text)}</tspan>`
      )
      .join('');
  const ruleAt = top + title.lines.length * titleStep + 10;
  const label = section ? 'JIM DUNNIGAN, SPI' : `NO. ${card.number}, FROM JIM DUNNIGAN`;

  const sheet = type.draw(`
    <rect width="${WIDTH}" height="${HEIGHT}" fill="${COLOR.panel}"/>
    <rect width="${photoWidth}" height="${HEIGHT}" fill="${COLOR.stock}"/>
    <rect x="${photoWidth}" width="${WIDTH - photoWidth}" height="74" fill="${COLOR.ink}"/>
    <text x="${left}" y="48" ${SANS} font-size="${section ? 30 : 27}" letter-spacing="1" fill="${COLOR.chart}">${label}</text>
    <text ${SANS} font-size="${title.size}" letter-spacing="-0.5" fill="${COLOR.ink}">${rows(title.lines, titleStep, top + title.size * 0.8)}</text>
    <rect x="${left}" y="${ruleAt}" width="${room}" height="4" fill="${COLOR.teal}"/>
    <text ${SERIF} font-size="${line.size}" fill="${COLOR.ink}">${rows(line.lines, lineStep, ruleAt + 24 + line.size * 0.8)}</text>
    <rect x="${photoWidth}" width="4" height="${HEIGHT}" fill="${COLOR.ink}"/>`);
  return sharp(sheet)
    .composite([
      {
        input: photo,
        left: section ? 0 : Math.round((photoWidth - width) / 2),
        top: section ? 0 : Math.round((HEIGHT - height) / 2),
      },
    ])
    .jpeg({ quality: 88, chromaSubsampling: '4:4:4' })
    .toBuffer();
}

await runCommand(async () => {
  const catalog = loadCatalog();
  const dir = join(pictureDir(), 'previews');
  mkdirSync(dir, { recursive: true });
  const cards = [sectionCard(catalog), ...catalog.items.map(itemCard).filter(Boolean)];
  const fontDir = mkdtempSync(join(tmpdir(), 'dunnigan-type-'));
  let made = 0;
  try {
    const type = makeType(unpackFonts(fontDir));
    for (const card of cards) {
      const name = previewName(card);
      if (existsSync(join(dir, name))) continue;
      const image = await drawCard(card, type);
      if (hiddenData(image).length > 0) throw new Error(`${name} carries hidden data`);
      writeFileSync(join(dir, name), image);
      made += 1;
      console.log(name);
    }
  } finally {
    rmSync(fontDir, { recursive: true, force: true });
  }
  const wanted = new Set(cards.map((card) => previewName(card)));
  const stale = readdirSync(dir).filter((name) => !wanted.has(name));
  for (const name of stale) rmSync(join(dir, name));
  console.log(`${made} drawn, ${cards.length - made} kept, ${stale.length} removed.`);
});
