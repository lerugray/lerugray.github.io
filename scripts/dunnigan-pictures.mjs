// Cleans pictures for the Jim Dunnigan pages and adds them to the catalog: turned upright, long
// side at most 1600, WebP, and nothing in the file but the picture (no place, no phone, no date).
//
//   node scripts/dunnigan-pictures.mjs 12 front.jpg back.jpg
//   node scripts/dunnigan-pictures.mjs 12 front.jpg --alt "Front cover, corner bent"
//   node scripts/dunnigan-pictures.mjs section shelf.jpg --alt "..." --caption "..."
//   --name men-at-arms-cover   what the picture shows, for the file name; else the item's title
//   --replace   puts the new pictures in place of the old ones
//   --crop left,top,width,height   cuts the picture first, in pixels of the upright original
//
// Run scripts/dunnigan-previews.mjs afterwards.
import { mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseArgs } from 'node:util';
import sharp from 'sharp';
import {
  CatalogError,
  hiddenData,
  loadCatalog,
  pictureDir,
  plainTitle,
} from '../src/lib/dunnigan-catalog.mjs';
import { runCommand, saveCatalog } from './dunnigan-write.mjs';

const LONG_SIDE = 1600;

const slug = (text) =>
  text
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .slice(0, 60)
    .replace(/^-|-$/g, '');

/** Returns the clean picture, or throws. Nothing is written until the bytes have been checked. */
export async function cleanPicture(file, crop) {
  let data;
  let info;
  try {
    let upright = sharp(file).autoOrient();
    if (crop) {
      const [left, top, width, height] = crop;
      upright = upright.extract({ left, top, width, height });
    }
    ({ data, info } = await upright
      .resize({ width: LONG_SIDE, height: LONG_SIDE, fit: 'inside', withoutEnlargement: true })
      .webp({ quality: 86 })
      .toBuffer({ resolveWithObject: true }));
  } catch (error) {
    throw new CatalogError(
      `The picture ${file} could not be read, so it was refused (${String(error.message).split('\n')[0]}). Save it as jpg or png and try again.`
    );
  }
  const found = hiddenData(data);
  if (found.length > 0) {
    throw new CatalogError(
      `The picture ${file} could not be cleaned, so it was refused: ${found.join(', ')} is still in it.`
    );
  }
  return { data, width: info.width, height: info.height };
}

if (import.meta.main ?? process.argv[1]?.endsWith('dunnigan-pictures.mjs')) {
  await runCommand(async () => {
    const { values, positionals } = parseArgs({
      allowPositionals: true,
      options: {
        alt: { type: 'string' },
        caption: { type: 'string' },
        crop: { type: 'string' },
        name: { type: 'string' },
        replace: { type: 'boolean', default: false },
      },
    });
    const [target, ...files] = positionals;
    if (files.length === 0) {
      throw new CatalogError(
        'Use: node scripts/dunnigan-pictures.mjs NUMBER|section FILE... [--name WORDS] [--alt TEXT] [--caption TEXT] [--crop left,top,width,height] [--replace]'
      );
    }
    const catalog = loadCatalog();
    const item = catalog.items.find((entry) => String(entry.number) === target);
    if (!item && target !== 'section') {
      throw new CatalogError(`There is no item ${target} in the catalog.`);
    }
    if (!item && !values.alt) {
      throw new CatalogError('A picture for the section needs --alt with what it shows.');
    }
    const crop = values.crop?.split(',').map(Number);
    if (crop && (crop.length !== 4 || !crop.every(Number.isInteger))) {
      throw new CatalogError(`The crop "${values.crop}" is not left,top,width,height.`);
    }

    mkdirSync(pictureDir(), { recursive: true });
    // All pictures are cleaned before one is written: a refused picture leaves no half set.
    const cleaned = [];
    for (const file of files) cleaned.push(await cleanPicture(file, crop));

    const old = item ? item.pictures : catalog.photos;
    const kept = values.replace ? [] : old;
    // The name says what the picture shows; a camera's own file name holds a date and a place.
    const words = slug(values.name ?? (item ? plainTitle(item) : 'jim-dunnigan'));
    const stem = item ? `${item.number}-${words}` : words;
    // A changed picture gets a new name, so no browser or website shows the old one from memory.
    const names = new Set(readdirSync(pictureDir()));
    const freeName = () => {
      let place = 1;
      while (names.has(`${stem}${place > 1 ? `-${place}` : ''}.webp`)) place += 1;
      const file = `${stem}${place > 1 ? `-${place}` : ''}.webp`;
      names.add(file);
      return file;
    };
    const added = cleaned.map(({ data, width, height }, index) => {
      const file = freeName();
      writeFileSync(join(pictureDir(), file), data);
      const place = kept.length + index + 1;
      return {
        file,
        alt: values.alt ?? `${item.title}, picture ${place}`,
        ...(values.caption ? { caption: values.caption } : {}),
        width,
        height,
      };
    });
    if (item) item.pictures = [...kept, ...added];
    else catalog.photos = [...kept, ...added];
    saveCatalog(catalog);
    if (values.replace) {
      for (const { file } of old) rmSync(join(pictureDir(), file), { force: true });
    }
    for (const { file, width, height } of added) console.log(`${file}, ${width}x${height}, clean`);
    console.log('Now run: node scripts/dunnigan-previews.mjs');
  });
}
