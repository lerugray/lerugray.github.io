import assert from 'node:assert/strict';
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';
import { importList, readTable, splitLine } from '../dunnigan-import.mjs';
import { parseCatalog } from '../../src/lib/dunnigan-catalog.mjs';
import { catalog, item, workshop } from './dunnigan-helpers.mjs';

const byNumber = (result, number) => result.catalog.items.find((entry) => entry.number === number);

test('a table with columns becomes catalog lines', () => {
  const result = importList(
    catalog(),
    'No.,Title,Author,Publisher,Year,Type,Price,Status\n7,"Book, the first",A. Writer,Test Press,1977,hardcover,"$1,200",\n8,Game B,,,,board game,500,sold\n'
  );
  const first = byNumber(result, 7);
  assert.equal(first.title, 'Book, the first');
  assert.equal(first.by, 'A. Writer');
  assert.equal(first.publisher, 'Test Press');
  assert.equal(first.year, 1977);
  assert.equal(first.kind, 'book');
  assert.equal(first.price, 1200);
  const second = byNumber(result, 8);
  assert.deepEqual([second.state, second.copiesSold, second.price], ['sold', 1, null]);
  assert.deepEqual(result.lost, []);
  parseCatalog(result.catalog);
});

test('whole lines are split, praise is dropped, the line itself is kept', () => {
  const text =
    'number,line,copies,copies sold,state,price USD each\n1,"Test Quarterly #12 — A Made-up Battle (No map; signed by Jim, Copy 2, collector\'s item)",1,0,available,500\n2,"Test Box (Incomplete; signed by Jim)",5,1,available,500\n';
  const result = importList(catalog(), text);
  const first = byNumber(result, 1);
  assert.equal(first.title, 'A Made-up Battle');
  assert.equal(first.copy, 2);
  assert.equal(first.note, null);
  assert.match(first.listLine, /collector's item/);
  const second = byNumber(result, 2);
  assert.deepEqual([second.contents, second.copies, second.copiesSold], ['incomplete', 5, 1]);
  assert.equal(result.notes.filter((note) => note.startsWith('READ item')).length, 2);
  parseCatalog(result.catalog);
});

test('a magazine line gives series and issue', () => {
  const fields = splitLine(
    'Strategy & Tactics #999 — Nowhere (Complete with map and counters; signed by Jim)'
  );
  assert.deepEqual(
    [fields.series, fields.issue, fields.title, fields.kind, fields.contents, fields.contentsNote],
    ['Strategy & Tactics', '999', 'Nowhere', 'magazine', 'complete', 'with map and counters']
  );
  assert.equal(splitLine('Test Box Game (signed by Jim)').contents, 'not-specified');
});

test('numbers, states, copies, prices and pictures that exist are kept, differences are told', () => {
  const old = catalog(
    item(3, { title: 'Book C', state: 'hold', price: 90, by: 'First' }),
    item(4, { title: 'Box D', copies: 5, copiesSold: 2 }),
    item(9, { title: 'Not on the list' })
  );
  const result = importList(
    old,
    'number,title,by,state,price,copies,copies sold\n3,Book C,Second,available,500,1,0\n4,Something else,,,,5,0\n'
  );
  const kept = byNumber(result, 3);
  assert.deepEqual([kept.state, kept.price, kept.by], ['hold', 90, 'Second']);
  assert.deepEqual([byNumber(result, 4).title, byNumber(result, 4).copiesSold], ['Box D', 2]);
  assert.ok(byNumber(result, 9));
  const notes = result.notes.join('\n');
  assert.match(notes, /says Available for item 3, the catalog keeps On hold/);
  assert.match(notes, /says \$500 for item 3, the catalog keeps \$90/);
  assert.match(notes, /0 of 5 copies sold for item 4, the catalog keeps 2 of 5/);
  assert.match(notes, /CHECK line 3: number 4 is "Box D"/);
  assert.match(notes, /Item 9 .* is not on this list; it stays/);
});

test('a line without a number gets the next free one, once', () => {
  const list = 'Title;Year\nBook X;1980\nBook Y;1981\n';
  const once = importList(catalog(item(41)), list);
  assert.equal(byNumber(once, 42).title, 'Book X');
  assert.equal(byNumber(once, 43).title, 'Book Y');
  const twice = importList(once.catalog, list);
  assert.equal(twice.added.length, 0);
  assert.equal(twice.catalog.items.length, 3);
});

test('what cannot be read is said, never guessed', () => {
  const result = importList(
    catalog(),
    'number|title|year|price|kind\n1|Book A|c. 1980|ask|spaceship\nx7|Book B|||\n1|Book A again|||\n5||1990||\n'
  );
  const lost = result.lost.join('\n');
  for (const part of [
    /year "c. 1980"/,
    /price "ask"/,
    /kind "spaceship"/,
    /number "x7" could not be read/,
    /number 1 already stands/,
    /Line 5: no title/,
  ]) {
    assert.match(lost, part);
  }
  assert.equal(result.catalog.items.length, 1);
  assert.equal(byNumber(result, 1).year, null);
});

test('tables with tabs, pipes, quotes and line breaks in a cell are read', () => {
  assert.deepEqual(
    readTable('a\tb\n1\t2').map((row) => row.cells),
    [
      ['a', 'b'],
      ['1', '2'],
    ]
  );
  assert.deepEqual(
    readTable('| a | b |\n|---|---|\n| 1 | 2 |').map((row) => row.cells),
    [
      ['a', 'b'],
      ['1', '2'],
    ]
  );
  assert.deepEqual(readTable('a,b\n"say ""hi""","two\nlines"')[1].cells, ['say "hi"', 'two lines']);
  assert.throws(() => readTable('a,b\n"open,2'), /never closes/);
});

test('the command takes samples out, writes the file, and a dry run does not', (t) => {
  const shop = workshop(t, catalog(item(1, { sample: true })));
  const list = join(shop.dir, 'list.csv');
  writeFileSync(list, 'number,title\n1,Book A\n');
  assert.equal(shop.run('import', list, '--dry-run').code, 0);
  assert.equal(shop.read().items[0].sample, true);
  assert.equal(shop.run('import', list).code, 0);
  assert.deepEqual(
    shop.read().items.map((entry) => [entry.title, entry.sample]),
    [['Book A', undefined]]
  );
  const missing = shop.run('import', join(shop.dir, 'nothing.csv'));
  assert.equal(missing.code, 1);
  assert.match(missing.err, /could not be opened\.$/);
});
