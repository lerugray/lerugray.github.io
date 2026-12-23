import assert from 'node:assert/strict';
import test from 'node:test';
import { catalog, item, workshop } from './dunnigan-helpers.mjs';

const start = (t) =>
  workshop(t, catalog(item(1), item(2, { copies: 3 }), item(3, { copies: 24, copiesAbout: true })));
const line = (shop, number) => shop.read().items.find((entry) => entry.number === number);

test('sold marks a single item sold, and it can come back', (t) => {
  const shop = start(t);
  assert.equal(shop.run('state', '1', 'sold').code, 0);
  assert.deepEqual([line(shop, 1).state, line(shop, 1).copiesSold], ['sold', 1]);
  assert.match(shop.run('state', '1', 'sold').err, /is sold already/);
  assert.equal(shop.run('state', '1', 'available').code, 0);
  assert.deepEqual([line(shop, 1).state, line(shop, 1).copiesSold], ['available', 0]);
});

test('sold counts copies off and marks the line when none is left', (t) => {
  const shop = start(t);
  assert.match(shop.run('state', '2', 'sold').out, /2 copies left/);
  assert.deepEqual([line(shop, 2).state, line(shop, 2).copiesSold], ['available', 1]);
  assert.match(shop.run('state', '2', 'sold', '--copies', '3').err, /only 2 copies left, not 3/);
  shop.run('state', '2', 'sold', '--copies', '2');
  assert.equal(line(shop, 2).state, 'sold');
  assert.match(shop.run('state', '3', 'sold').out, /about 23 copies left/);
});

test('a line can carry its own price and give it back', (t) => {
  const shop = start(t);
  shop.run('state', '1', 'available', '--price', '45');
  assert.equal(line(shop, 1).price, 45);
  shop.run('state', '1', 'hold');
  assert.deepEqual([line(shop, 1).state, line(shop, 1).price], ['hold', 45]);
  shop.run('state', '1', 'available', '--price', 'list');
  assert.equal(line(shop, 1).price, null);
});

test('what a buyer paid is refused', (t) => {
  const shop = start(t);
  assert.match(shop.run('state', '1', 'sold', '--price', '45').err, /is not written down/);
  assert.equal(line(shop, 1).state, 'available');
});

test('an auction needs its link and its end, and leaves nothing behind', (t) => {
  const shop = start(t);
  assert.match(shop.run('state', '1', 'auction').err, /auction link/);
  const link = 'https://example.com/post';
  assert.match(
    shop.run('state', '1', 'auction', '--link', link, '--ends', '2026-02-30').err,
    /date/
  );
  assert.equal(shop.run('state', '1', 'auction', '--link', link, '--ends', '2027-01-31').code, 0);
  assert.deepEqual(
    [line(shop, 1).state, line(shop, 1).auctionLink, line(shop, 1).auctionEnds],
    ['auction', link, '2027-01-31']
  );
  shop.run('state', '1', 'available');
  assert.equal(line(shop, 1).auctionLink, undefined);
});

test('a wrong number, state or price changes nothing and says one sentence', (t) => {
  const shop = start(t);
  const before = shop.read();
  for (const args of [
    ['99', 'sold'],
    ['1', 'lost'],
    ['1', 'available', '--price', 'cheap'],
    ['2', 'sold', '--copies', '0'],
    ['1'],
  ]) {
    const result = shop.run('state', ...args);
    assert.equal(result.code, 1, args.join(' '));
    assert.equal(result.err.split('\n').length, 1, result.err);
  }
  assert.deepEqual(shop.read(), before);
});
