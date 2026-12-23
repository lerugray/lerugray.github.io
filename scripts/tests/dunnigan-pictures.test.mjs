import assert from 'node:assert/strict';
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';
import sharp from 'sharp';
import { hiddenData } from '../../src/lib/dunnigan-catalog.mjs';
import { catalog, item, workshop } from './dunnigan-helpers.mjs';

/** A phone photograph: lying on its side, with a maker and a place in it. */
const phonePhoto = () =>
  sharp({ create: { width: 2400, height: 1200, channels: 3, background: '#336699' } })
    .withExif({
      IFD0: { Make: 'TestPhone', Copyright: 'Somebody' },
      IFD3: { GPSLatitudeRef: 'N', GPSLatitude: '40/1 40/1 0/1' },
    })
    .withMetadata({ orientation: 6 })
    .jpeg()
    .toBuffer();

test('a phone photograph comes out upright, 1600 long and without hidden data', async (t) => {
  const shop = workshop(t, catalog(item(5)));
  const source = join(shop.dir, 'IMG_20260101.jpg');
  const photo = await phonePhoto();
  assert.ok((await sharp(photo).metadata()).exif, 'the test photograph must carry data');
  writeFileSync(source, photo);
  const result = shop.run('pictures', '5', source);
  assert.equal(result.code, 0, result.err);
  const [added] = shop.read().items[0].pictures;
  assert.deepEqual([added.file, added.width, added.height], ['5-made-up-book-5.webp', 800, 1600]);
  const bytes = readFileSync(join(shop.dir, added.file));
  assert.deepEqual(hiddenData(bytes), []);
  const meta = await sharp(bytes).metadata();
  assert.deepEqual(
    [meta.exif, meta.xmp, meta.iptc, meta.icc],
    [undefined, undefined, undefined, undefined]
  );
  assert.equal(bytes.includes('TestPhone'), false);
});

test('a file that is no picture is refused, and nothing is written', async (t) => {
  const shop = workshop(t, catalog(item(5)));
  const good = join(shop.dir, 'good.jpg');
  const bad = join(shop.dir, 'bad.jpg');
  writeFileSync(good, await phonePhoto());
  writeFileSync(bad, 'not a picture');
  const result = shop.run('pictures', '5', good, bad);
  assert.equal(result.code, 1);
  assert.match(result.err, /bad\.jpg could not be read, so it was refused/);
  assert.deepEqual(
    readdirSync(shop.dir).filter((file) => file.endsWith('.webp')),
    []
  );
});

test('hidden data in a WebP or a JPEG is found', async () => {
  const flat = sharp({ create: { width: 8, height: 8, channels: 3, background: '#fff' } });
  const exif = { IFD0: { Make: 'TestPhone' } };
  assert.deepEqual(hiddenData(await flat.clone().webp().toBuffer()), []);
  assert.deepEqual(hiddenData(await flat.clone().withExif(exif).webp().toBuffer()), ['EXIF']);
  assert.notDeepEqual(hiddenData(await flat.clone().withExif(exif).jpeg().toBuffer()), []);
  const tail = Buffer.concat([await flat.clone().webp().toBuffer(), Buffer.from('40.67 N')]);
  assert.deepEqual(hiddenData(tail), ['data after the picture']);
});
