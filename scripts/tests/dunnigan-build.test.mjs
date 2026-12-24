import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import {
  TERMS,
  fullTitle,
  loadCatalog,
  mailLink,
  parseCatalog,
  plainTitle,
  previewPath,
} from '../../src/lib/dunnigan-catalog.mjs';
import { catalog, item } from './dunnigan-helpers.mjs';

const refuses = (data, sentence) =>
  assert.throws(
    () => parseCatalog(data),
    (error) => {
      assert.match(error.message, sentence);
      assert.equal(error.message.split('\n').length, 1);
      return true;
    }
  );

test('a broken line stops the build with one sentence that names the item', () => {
  const without = item(4, { title: 'Book D' });
  delete without.number;
  refuses(catalog(without), /^Line 1 of the catalog \("Book D"\) has no number\.$/);
  refuses(
    catalog(item(4, { title: 'A' }), item(4, { title: 'B' })),
    /^The number 4 is used twice, by "A" and by "B"\.$/
  );
  refuses(catalog(item(4, { state: 'gone' })), /^Item 4 .*state "gone" must be one of/);
  refuses(catalog(item(4, { price: '500' })), /^Item 4 .*price "500" is not a number\.$/);
  refuses(catalog(item(4, { state: 'sold' })), /^Item 4 .*not every copy is sold/);
  refuses(catalog(item(4, { buyer: 'x' })), /^Item 4 .*a field nobody knows: buyer\.$/);
  refuses(catalog(item(4, { state: 'auction' })), /^Item 4 .*has no auction link\.$/);
});

test('the real catalog holds the rules of the sale', () => {
  const { items, price } = loadCatalog();
  assert.deepEqual(
    items.map((entry) => entry.number),
    Array.from({ length: 157 }, (_, index) => index + 1)
  );
  assert.equal(price, 500);
  for (const entry of items) {
    assert.equal(entry.sample, undefined);
    const shownFirst = [plainTitle(entry), fullTitle(entry), decodeURIComponent(mailLink(entry))];
    assert.doesNotMatch(shownFirst.join(' '), /fuck|\$/i, `item ${entry.number}`);
    assert.match(mailLink(entry), new RegExp(`subject=No\\.%20${entry.number}%3A%20\\S`));
  }
});

/** The build as the deploy runs it, with another data file and into a folder of its own. */
function build(t, data, ...flags) {
  const dir = mkdtempSync(join(tmpdir(), 'dunnigan-build-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const path = join(dir, 'catalog.json');
  const site = join(dir, 'site');
  writeFileSync(path, JSON.stringify(data));
  const result = spawnSync('npm', ['run', 'build', '--', '--outDir', site, ...flags], {
    encoding: 'utf8',
    env: { ...process.env, DUNNIGAN_DATA: path },
  });
  const page = (name) =>
    readFileSync(join(site, 'jim-dunnigan', name, 'index.html'), 'utf8').replace(/\s+/g, ' ');
  return { code: result.status, err: result.stderr, site, page };
}

test('a build for publishing refuses a sample', (t) => {
  const real = loadCatalog();
  const sample = item(158, { title: 'Sample book A', sample: true });
  const result = build(t, { ...real, items: [...real.items, sample] });
  assert.equal(result.code, 1);
  assert.match(result.err, /Build stopped\. Item 158 \("Sample book A"\) is a sample/);
  assert.equal(existsSync(join(result.site, 'jim-dunnigan')), false);
});

test('built pages: 400 items, shipping, donations, every state, nothing private', (t) => {
  const real = loadCatalog();
  const extra = Array.from({ length: 243 }, (_, index) =>
    item(158 + index, { title: `Sample book ${158 + index}`, sample: true })
  );
  Object.assign(extra[0], { state: 'hold', price: 45 });
  Object.assign(extra[1], {
    state: 'auction',
    auctionLink: 'https://example.com/post',
    auctionEnds: '2027-01-31',
  });
  const shipping = 'Shipping is made up for this test.';
  const { code, err, page, site } = build(
    t,
    {
      ...real,
      shipping,
      donationLink: 'https://example.com/give',
      items: [...real.items, ...extra],
    },
    '--samples'
  );
  assert.equal(code, 0, err);
  const section = page('.');
  assert.equal(section.match(/data-number=/g).length, 400);
  const left = [...real.items, ...extra].filter((each) => each.state === 'available').length;
  assert.ok(section.includes(`${left} of 400 still available`), `count line should say ${left} of 400`);
  assert.match(section, /https:\/\/example\.com\/give/);
  assert.match(section, /Bid until January 31, 2027/);

  const pages = readdirSync(join(site, 'jim-dunnigan')).filter((name) => /^\d+$/.test(name));
  assert.equal(pages.length, 400);
  const everything = [section, ...pages.map(page)];
  for (const html of everything) {
    assert.ok(html.includes(TERMS), 'the terms stand on every page');
    assert.ok(html.indexOf(shipping) > html.indexOf(TERMS), 'shipping stands under the terms');
  }
  const text = everything.join('\n');
  for (const { listLine, number } of real.items) {
    // The name of an unsplit line can equal the title; a longer line must never show whole.
    if (listLine?.includes('(')) assert.ok(!text.includes(listLine), `line of item ${number}`);
  }

  const game58 = real.items.find((each) => each.number === 58);
  assert.match(page('58'), /\$500 each/);
  assert.match(page('58'), new RegExp(`${game58.copies - game58.copiesSold} copies`));
  assert.match(page('135'), /about 24 copies/);
  assert.match(page('158'), /\$45/);
  assert.match(page('76'), /This item is not complete/);
  assert.match(page('36'), /does not say whether this item is complete/);
  const sold = page('28');
  assert.doesNotMatch(sold, /mailto:[^"]*subject|\$500/);
  const preview = (html) => html.match(/property="og:image" content="([^"]+)"/)[1];
  assert.ok(preview(page('68')).endsWith(previewPath(real, real.items[67])));
  assert.match(preview(page('68')), /previews\/68-/);
  assert.match(preview(page('1')), /previews\/section-/);
});

test('without a donation link or a shipping sentence the page is silent about both', (t) => {
  const { code, page } = build(t, { ...loadCatalog(), shipping: '', donationLink: null });
  assert.equal(code, 0);
  // Item 132 is a paper about SPI's own shipping; its title is not a word about this sale.
  const own = page('.')
    .replace(TERMS, '')
    .replace(/SPI(?: |%20)shipping(?: |%20)and/g, '');
  assert.doesNotMatch(own.slice(own.indexOf('<main')), /donat|shipping/i);
});
